import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const LANE_ROOT =
  process.env.LANE_ROOT || "D:\\Projects\\Pete\\lanes\\motion-parity";
const require = createRequire(path.join(LANE_ROOT, "package.json"));
const { chromium } = require("playwright");

const LANE_PORT = Number(process.env.LANE_PORT || 3130);
const REB_URL = process.env.REB_URL || `http://127.0.0.1:${LANE_PORT}`;
const REF_URL =
  process.env.REF_URL ||
  "file:///D:/Projects/Pete/lanes/motion-parity/reference/Concepful_Mech_Builder.html";
const OUT_DIR =
  process.env.OUT_DIR ||
  "C:\\Users\\steve\\concepful_scratch\\lane_motion-parity";

const TIERS = ["solo", "squad", "combine"];
const DURATION_MS = Number(process.env.DURATION_MS || 20000);

// Fit y(t) = c0 + a*cos(w*t) + b*sin(w*t) over period T in [5s, 60s]
function fitSway(tSec, y) {
  const n = tSec.length;
  if (n < 20) return { amp: 0, periodSec: null, r2: 0 };

  let meanY = 0;
  for (let i = 0; i < n; i++) meanY += y[i];
  meanY /= n;
  let ssTot = 0;
  for (let i = 0; i < n; i++) ssTot += (y[i] - meanY) ** 2;

  function solve3x3(A, b) {
    const M = A.map((row, i) => [...row, b[i]]);
    for (let col = 0; col < 3; col++) {
      let piv = col;
      for (let r = col + 1; r < 3; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      }
      [M[col], M[piv]] = [M[piv], M[col]];
      const div = M[col][col];
      if (Math.abs(div) < 1e-12) return null;
      for (let j = col; j < 4; j++) M[col][j] /= div;
      for (let r = 0; r < 3; r++) {
        if (r === col) continue;
        const f = M[r][col];
        for (let j = col; j < 4; j++) M[r][j] -= f * M[col][j];
      }
    }
    return M.map((row) => row[3]);
  }

  let best = { sse: Infinity, T: null, coef: null };
  for (let T = 5.0; T <= 60.0; T += 0.25) {
    const w = (2 * Math.PI) / T;
    const A = Array.from({ length: 3 }, () => [0, 0, 0]);
    const b = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const t = tSec[i];
      const phi = [1, Math.cos(w * t), Math.sin(w * t)];
      for (let r = 0; r < 3; r++) {
        b[r] += phi[r] * y[i];
        for (let c = 0; c < 3; c++) A[r][c] += phi[r] * phi[c];
      }
    }
    const coef = solve3x3(A, b);
    if (!coef) continue;
    let sse = 0;
    for (let i = 0; i < n; i++) {
      const t = tSec[i];
      const pred =
        coef[0] + coef[1] * Math.cos(w * t) + coef[2] * Math.sin(w * t);
      sse += (y[i] - pred) ** 2;
    }
    if (sse < best.sse) {
      best = { sse, T, coef };
    }
  }

  if (!best.coef) return { amp: 0, periodSec: null, r2: 0 };
  const amp = Math.hypot(best.coef[1], best.coef[2]);
  const r2 = ssTot > 1e-12 ? 1 - best.sse / ssTot : 1;
  return {
    amp: Number(amp.toFixed(5)),
    periodSec: Number(best.T.toFixed(2)),
    r2: Number(r2.toFixed(4)),
  };
}

async function recordCamera(page, durationMs, isRebuild, zeroAuto) {
  return page.evaluate(
    ({ durationMs, isReb, zeroAuto }) => {
      return new Promise((resolve) => {
        const pts = [];
        const t0 = performance.now();
        function zero() {
          const auto = isReb
            ? window.__CONCEPFUL_ENGINE__.orbitController.auto
            : AUTO;
          auto.yaw = 0;
          auto.pitch = 0;
          auto.ty = 0;
          auto.tp = 0;
          auto.t0 = performance.now() + 1e9;
        }
        if (zeroAuto) zero();
        function step() {
          if (zeroAuto) zero();
          const now = performance.now();
          const cam = isReb ? window.__CONCEPFUL_ENGINE__.camera : CAM;
          pts.push({
            t: (now - t0) / 1000,
            x: cam.position.x,
            y: cam.position.y,
            z: cam.position.z,
          });
          if (now - t0 >= durationMs) {
            resolve(pts);
          } else {
            requestAnimationFrame(step);
          }
        }
        requestAnimationFrame(step);
      });
    },
    { durationMs, isReb: isRebuild, zeroAuto }
  );
}

function calcSpeeds(samples) {
  const theta = samples.map((s) => Math.atan2(s.x, s.z));
  let distSum = 0;
  let angSum = 0;
  let dtSum = 0;
  for (let i = 1; i < samples.length; i++) {
    const dt = samples[i].t - samples[i - 1].t;
    if (dt <= 0) continue;
    distSum += Math.hypot(
      samples[i].x - samples[i - 1].x,
      samples[i].y - samples[i - 1].y,
      samples[i].z - samples[i - 1].z
    );
    angSum += Math.abs(theta[i] - theta[i - 1]);
    dtSum += dt;
  }
  return {
    speed3d: Number((dtSum > 0 ? distSum / dtSum : 0).toFixed(5)),
    speedAng: Number((dtSum > 0 ? angSum / dtSum : 0).toFixed(5)),
  };
}

async function measurePage(browser, name, url, isRebuild) {
  const out = {};
  for (const tier of TIERS) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForSelector("#gl", { timeout: 20000 });

    if (isRebuild) {
      await page.waitForFunction(() => !!window.__CONCEPFUL_ENGINE__?.camera, {
        timeout: 15000,
      });
    }

    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await page.waitForSelector(`#tiers button[data-tier="${tier}"]`, {
      state: "visible",
      timeout: 15000,
    });
    await page.click(`#tiers button[data-tier="${tier}"]`);
    await page.waitForTimeout(1000);

    // 1) AUTO active: measure drift speed
    const autoSamples = await recordCamera(page, DURATION_MS, isRebuild, false);
    const speeds = calcSpeeds(autoSamples);

    // 2) AUTO zeroed: wait 1s to settle, then measure pure sway amplitude & period
    await page.evaluate((isReb) => {
      const auto = isReb
        ? window.__CONCEPFUL_ENGINE__.orbitController.auto
        : AUTO;
      auto.yaw = 0;
      auto.pitch = 0;
      auto.ty = 0;
      auto.tp = 0;
      auto.t0 = performance.now() + 1e9;
    }, isRebuild);
    await page.waitForTimeout(1000);

    const swaySamples = await recordCamera(page, DURATION_MS, isRebuild, true);
    const tSec = swaySamples.map((s) => s.t);
    const theta = swaySamples.map((s) => Math.atan2(s.x, s.z));
    const sway = fitSway(tSec, theta);

    out[tier] = {
      autoSamples: autoSamples.length,
      autoDriftSpeed3d: speeds.speed3d,
      autoDriftSpeedAng: speeds.speedAng,
      swaySamples: swaySamples.length,
      swayAmpRad: sway.amp,
      swayPeriodSec: sway.periodSec,
      swayFitR2: sway.r2,
    };
    console.error(
      `[${name}][${tier}] swayAmp=${sway.amp}rad swayT=${sway.periodSec}s R2=${sway.r2} autoSpeed3d=${speeds.speed3d}u/s`
    );
    await context.close();
  }
  return out;
}

async function main() {
  const mode = process.env.MODE || "both"; // ref | reb | both | merge
  if (mode === "merge") {
    const ref = JSON.parse(
      fs.readFileSync(path.join(OUT_DIR, "camera_motion_ref.json"), "utf8")
    );
    const reb = JSON.parse(
      fs.readFileSync(path.join(OUT_DIR, "camera_motion_reb.json"), "utf8")
    );
    const status = {};
    for (const tier of TIERS) {
      const r1 = ref.reference_run1[tier];
      const r2 = ref.reference_run2[tier];
      const rb = reb.rebuild[tier];
      const refAmpMean = (r1.swayAmpRad + r2.swayAmpRad) / 2;
      const refPerMean = (r1.swayPeriodSec + r2.swayPeriodSec) / 2;
      const ampDiffPct =
        (Math.abs(rb.swayAmpRad - refAmpMean) / refAmpMean) * 100;
      const perDiffPct =
        (Math.abs(rb.swayPeriodSec - refPerMean) / refPerMean) * 100;
      status[tier] = {
        refAmp: [r1.swayAmpRad, r2.swayAmpRad],
        rebAmp: rb.swayAmpRad,
        ampDiffPct: Number(ampDiffPct.toFixed(2)),
        refPeriodSec: [r1.swayPeriodSec, r2.swayPeriodSec],
        rebPeriodSec: rb.swayPeriodSec,
        periodDiffPct: Number(perDiffPct.toFixed(2)),
        refAutoSpeed3d: [r1.autoDriftSpeed3d, r2.autoDriftSpeed3d],
        rebAutoSpeed3d: rb.autoDriftSpeed3d,
        cameraStatus: ampDiffPct <= 10 && perDiffPct <= 10 ? "PASS" : "FAIL",
      };
    }
    const merged = { ...ref, ...reb, status };
    const outPath = path.join(OUT_DIR, "camera_motion_merged.json");
    fs.writeFileSync(outPath, JSON.stringify(merged, null, 2));
    console.log(`WROTE ${outPath}`);
    return;
  }

  const browser = await chromium.launch({ headless: true });
  const result = {
    meta: { durationMs: DURATION_MS, timestamp: new Date().toISOString() },
  };
  if (mode === "ref" || mode === "both") {
    result.reference_run1 = await measurePage(browser, "ref1", REF_URL, false);
    result.reference_run2 = await measurePage(browser, "ref2", REF_URL, false);
  }
  if (mode === "reb" || mode === "both") {
    result.rebuild = await measurePage(browser, "reb", REB_URL, true);
  }
  await browser.close();

  const outPath = path.join(OUT_DIR, `camera_motion_${mode}.json`);
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2));
  console.log(`WROTE ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
