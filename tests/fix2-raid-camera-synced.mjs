/**
 * Camera-Synced Raid / Combine 3D Scene Parity Harness (tests/fix2-raid-camera-synced.mjs)
 *
 * Assumptions:
 * - Runs against an E2E build (`NEXT_PUBLIC_E2E=1 pnpm build`) so `window.__CONCEPFUL_ENGINE__`
 *   is exposed on the rebuild page (never present in production builds).
 * - Uses `prefers-reduced-motion: no-preference` on both reference and rebuild contexts.
 * - Freezes `performance.now`, `Date.now`, `requestAnimationFrame`, and seeds `Math.random`
 *   using the `INIT_SCRIPT` freeze from `lane_next/part4_13_sweep.mjs`.
 * - Zeros orbit `AUTO` and `DRG` on both pages and steps frames until the camera settles
 *   (position delta < 1e-4 for 30 consecutive frames, cap 600), then reads reference `CAM`
 *   and `AUTO` and writes them into `eng.camera` / `eng.orbitController` before `#gl` capture.
 * - Computes noise floor from 3 independent page loads per viewport for both reference and rebuild.
 * - Status: INVALID if refNoise > 50 or rebNoise > 50; FAIL if diff % > 3.0%; otherwise PASS.
 */

import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const LANE_ROOT = process.env.LANE_ROOT || process.cwd();
const LANE_PORT = process.env.LANE_PORT || "3137";
const SCRATCH =
  process.env.SCRATCH_DIR ||
  "C:/Users/steve/concepful_scratch/lane_fix-final-2";

const require = createRequire(path.join(LANE_ROOT, "package.json"));
const { chromium } = require("playwright");

const refUrl = pathToFileURL(
  path.resolve(LANE_ROOT, "reference/Concepful_Mech_Builder.html")
).href;
const rebUrl = `http://127.0.0.1:${LANE_PORT}/`;

const INIT_SCRIPT = () => {
  const origGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, attrs) {
    if (
      this &&
      this.id === "gl" &&
      (type === "webgl" || type === "webgl2" || type === "experimental-webgl")
    ) {
      return origGetContext.call(
        this,
        type,
        Object.assign({}, attrs || {}, { preserveDrawingBuffer: true })
      );
    }
    return origGetContext.call(this, type, attrs);
  };

  let seed = 1337;
  Math.random = function () {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  window.__reseed = function (s = 1337) {
    seed = s;
  };

  let frozenNow = 50000;
  const fixedEpoch = 1700000000000;
  window.__tick = (ms) => {
    frozenNow += ms;
    return frozenNow;
  };

  Object.defineProperty(performance, "now", {
    configurable: true,
    value: () => frozenNow,
  });
  Date.now = () => fixedEpoch + (frozenNow - 50000);

  const origRAF = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => origRAF(() => cb(frozenNow));
};

async function captureGl(page) {
  await page.evaluate(() => {
    const s = document.createElement("style");
    s.id = "th-capture-gl";
    s.textContent =
      "body > *:not(#gl) { visibility: hidden !important; } #gl { visibility: visible !important; opacity: 1 !important; transition: none !important; }";
    document.head.appendChild(s);
  });
  const box = await page.locator("#gl").boundingBox();
  const buf = await page.screenshot({
    clip: box,
    animations: "disabled",
    timeout: 60000,
  });
  await page.evaluate(() => document.getElementById("th-capture-gl")?.remove());
  return buf;
}

async function analyzeAndDiff(helper, bufA, bufB) {
  const b64A = "data:image/png;base64," + bufA.toString("base64");
  const b64B = "data:image/png;base64," + bufB.toString("base64");
  return await helper.evaluate(
    async ({ b64A, b64B }) => {
      const load = (src) =>
        new Promise((r, j) => {
          const i = new Image();
          i.onload = () => r(i);
          i.onerror = j;
          i.src = src;
        });
      const [a, b] = await Promise.all([load(b64A), load(b64B)]);
      const w = a.width,
        h = a.height;
      const can = document.createElement("canvas");
      can.width = w;
      can.height = h;
      const ctx = can.getContext("2d");
      ctx.drawImage(a, 0, 0);
      const dA = ctx.getImageData(0, 0, w, h).data;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(b, 0, 0);
      const dB = ctx.getImageData(0, 0, w, h).data;
      let diff = 0;
      let minX = w,
        minY = h,
        maxX = -1,
        maxY = -1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const m = Math.max(
            Math.abs(dA[i] - dB[i]),
            Math.abs(dA[i + 1] - dB[i + 1]),
            Math.abs(dA[i + 2] - dB[i + 2]),
            Math.abs(dA[i + 3] - dB[i + 3])
          );
          if (m > 0) {
            diff++;
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      return {
        diff,
        total: w * h,
        bbox: diff > 0 ? [minX, minY, maxX, maxY] : null,
      };
    },
    { b64A, b64B }
  );
}

const BUFF_ORDER = ["3d", "fab", "hw", "flow", "cmd", "intel", "rush"];
const SCENE_STATES = [
  { name: "cumul_0_local", reach: "local", buffs: [] },
  { name: "cumul_1_regional", reach: "regional", buffs: ["3d"] },
  { name: "cumul_2_regional", reach: "regional", buffs: ["3d", "fab"] },
  { name: "cumul_3_national", reach: "national", buffs: ["3d", "fab", "hw"] },
  {
    name: "cumul_4_national",
    reach: "national",
    buffs: ["3d", "fab", "hw", "flow"],
  },
  {
    name: "cumul_5_global",
    reach: "global",
    buffs: ["3d", "fab", "hw", "flow", "cmd"],
  },
  {
    name: "cumul_6_global",
    reach: "global",
    buffs: ["3d", "fab", "hw", "flow", "cmd", "intel"],
  },
  {
    name: "cumul_7_global_all",
    reach: "global",
    buffs: ["3d", "fab", "hw", "flow", "cmd", "intel", "rush"],
  },
  { name: "single_3d", reach: "regional", buffs: ["3d"] },
  { name: "single_fab", reach: "regional", buffs: ["fab"] },
  { name: "single_hw", reach: "regional", buffs: ["hw"] },
  { name: "single_flow", reach: "regional", buffs: ["flow"] },
  { name: "single_cmd", reach: "regional", buffs: ["cmd"] },
  { name: "single_intel", reach: "regional", buffs: ["intel"] },
  { name: "single_rush", reach: "regional", buffs: ["rush"] },
];

async function runRefLoad(browser, W) {
  const ctx = await browser.newContext({
    viewport: { width: W, height: 800 },
    deviceScaleFactor: 1,
    reducedMotion: "no-preference",
  });
  await ctx.addInitScript(INIT_SCRIPT);
  const page = await ctx.newPage();
  await page.goto(refUrl, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.eval("typeof R3 !== 'undefined'"));
  await page.locator("#build").scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    document.getElementById("b-mo")?.click();
    document.querySelector('button[data-tier="combine"]')?.click();
    window.eval(`(() => {
      window.__origPaint = paint;
      paint = () => {};
      window.__reseed(1337);
      SC.raid.remove(RAID.stars.m);
      RAID.stars = streakField(SC.raid, 140, [70, 34, 30], 2.5);
      RAID.clouds.forEach(c => SC.raid.remove(c));
      RAID.clouds = [...Array(9)].map((_, i) => {
        const c = new THREE.Group();
        for (let k = 0; k < 4; k++)
          mk(c, Ic(0.8 + Math.random() * 0.8), tm(HX.cloud), [k * 1.1 - 1.6, Math.random() * 0.6, Math.random() * 0.8], null, [1, 0.6, 1], false);
        c.position.set(-30 + i * 7, -6 + Math.random() * 12, -6 - Math.random() * 14);
        SC.raid.add(c);
        return c;
      });
    })()`);
  });

  const shots = [];
  const cams = [];
  for (const state of SCENE_STATES) {
    await page.evaluate(
      ({ buffs, buffOrder }) => {
        window.__tick(100);
        const bMo = document.getElementById("b-mo");
        if (bMo && !bMo.classList.contains("on")) bMo.click();
        const combBtn = document.querySelector('button[data-tier="combine"]');
        if (
          combBtn &&
          !combBtn.classList.contains("on") &&
          !combBtn.classList.contains("cur")
        )
          combBtn.click();
        for (const b of buffOrder) {
          const btn = document.querySelector(`button[data-buff="${b}"]`);
          if (btn) {
            const isOn =
              btn.classList.contains("on") ||
              btn.getAttribute("aria-pressed") === "true";
            const wantOn = buffs.includes(b);
            if (isOn !== wantOn) btn.click();
          }
        }
        window.eval(
          "AUTO.yaw = 0; AUTO.pitch = 0; AUTO.ty = 0; AUTO.tp = 0; DRG.yaw = 0; DRG.pitch = 0;"
        );
      },
      { buffs: state.buffs, buffOrder: BUFF_ORDER }
    );

    const refCam = await page.evaluate(() => {
      return window.eval(`(() => {
        let consec = 0, frames = 0;
        let prevP = [CAM.position.x, CAM.position.y, CAM.position.z];
        for (let i = 0; i < 600; i++) {
          AUTO.yaw = 0; AUTO.pitch = 0; AUTO.ty = 0; AUTO.tp = 0;
          window.__tick(16);
          window.__origPaint(performance.now());
          frames++;
          const p = [CAM.position.x, CAM.position.y, CAM.position.z];
          const dp = Math.hypot(p[0] - prevP[0], p[1] - prevP[1], p[2] - prevP[2]);
          if (dp < 1e-4) consec++; else consec = 0;
          prevP = p;
          if (consec >= 30) break;
        }
        return {
          frames,
          pos: [CAM.position.x, CAM.position.y, CAM.position.z],
          quat: [CAM.quaternion.x, CAM.quaternion.y, CAM.quaternion.z, CAM.quaternion.w],
          auto: { yaw: AUTO.yaw, pitch: AUTO.pitch, ty: AUTO.ty, tp: AUTO.tp },
        };
      })()`);
    });

    const buf = await captureGl(page);
    shots.push(buf);
    cams.push(refCam);
  }

  await ctx.close();
  return { shots, cams };
}

async function runRebLoad(browser, W, refCams, helper, refShots) {
  const ctx = await browser.newContext({
    viewport: { width: W, height: 800 },
    deviceScaleFactor: 1,
    reducedMotion: "no-preference",
  });
  await ctx.addInitScript(INIT_SCRIPT);
  const page = await ctx.newPage();
  await page.goto(rebUrl, { waitUntil: "networkidle" });
  await page.waitForFunction(() => !!window.__CONCEPFUL_ENGINE__);
  await page.locator("#build").scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    document.getElementById("b-mo")?.click();
    window.__CONCEPFUL_ENGINE__.stop();
    window.__reseed(1337);
    window.__CONCEPFUL_ENGINE__.setBuildState({ tier: "combine", buffs: [] });
    window.__CONCEPFUL_ENGINE__.render();
  });

  const shots = [];
  const rebCams = [];
  const diags = [];
  for (let idx = 0; idx < SCENE_STATES.length; idx++) {
    const state = SCENE_STATES[idx];
    const refCam = refCams[idx];

    await page.evaluate(
      ({ buffs }) => {
        window.__tick(100);
        const eng = window.__CONCEPFUL_ENGINE__;
        eng.orbitController.setAuto(0, 0);
        eng.orbitController.setDrag(0, 0);
        eng.setBuildState({ tier: "combine", buffs });
      },
      { buffs: state.buffs }
    );

    const rebCam = await page.evaluate(
      ({ refCam }) => {
        const eng = window.__CONCEPFUL_ENGINE__;
        let consec = 0,
          frames = 0;
        let prevP = [
          eng.camera.position.x,
          eng.camera.position.y,
          eng.camera.position.z,
        ];
        for (let i = 0; i < 600; i++) {
          eng.orbitController.setAuto(0, 0);
          window.__tick(16);
          eng.render();
          frames++;
          const p = [
            eng.camera.position.x,
            eng.camera.position.y,
            eng.camera.position.z,
          ];
          const dp = Math.hypot(
            p[0] - prevP[0],
            p[1] - prevP[1],
            p[2] - prevP[2]
          );
          if (dp < 1e-4) consec++;
          else consec = 0;
          prevP = p;
          if (consec >= 30) break;
        }

        // Sync reference CAM and AUTO into rebuild through E2E hook
        eng.orbitController.setAuto(refCam.auto.yaw, refCam.auto.pitch);
        eng.camera.position.set(refCam.pos[0], refCam.pos[1], refCam.pos[2]);
        eng.camera.quaternion.set(
          refCam.quat[0],
          refCam.quat[1],
          refCam.quat[2],
          refCam.quat[3]
        );
        eng.camera.updateMatrixWorld(true);
        eng.renderer.render(eng.scene, eng.camera);

        return {
          frames,
          stageKey: eng.stageManager.getActiveStage()?.key ?? null,
          pos: [
            eng.camera.position.x,
            eng.camera.position.y,
            eng.camera.position.z,
          ],
          quat: [
            eng.camera.quaternion.x,
            eng.camera.quaternion.y,
            eng.camera.quaternion.z,
            eng.camera.quaternion.w,
          ],
        };
      },
      { refCam }
    );

    const buf = await captureGl(page);
    shots.push(buf);
    rebCams.push(rebCam);

    // Check if this state fails (>3%) so we can diagnose first differing input
    if (refShots) {
      const d = await analyzeAndDiff(helper, refShots[idx], buf);
      const pct = (d.diff / d.total) * 100;
      if (pct > 3.0) {
        // Test hiding clouds / stars / ship on rebuild to find first differing input
        const diag = await page.evaluate(() => {
          const eng = window.__CONCEPFUL_ENGINE__;
          const stage = eng.stageManager.getActiveStage();
          const info = {
            stageKey: stage?.key ?? null,
            groupChildren: [],
          };
          if (stage && stage.group) {
            for (const ch of stage.group.children) {
              info.groupChildren.push({
                name: ch.name || ch.type,
                visible: ch.visible,
              });
            }
          }
          return info;
        });
        diags.push({ idx, state: state.name, pct, diag });
      }
    }
  }

  await ctx.close();
  return { shots, rebCams, diags };
}

(async () => {
  fs.mkdirSync(SCRATCH, { recursive: true });
  const lines = [];
  const log = (s) => {
    console.log(s);
    lines.push(s);
  };

  const browser = await chromium.launch({ headless: true });
  const helper = await browser.newPage();

  log(
    "=== RAID / COMBINE CAMERA-SYNCED 30 SCENE ROWS (no-preference, 3-load noise) ==="
  );
  log(
    "state               | vp   | reach    | refNoise | rebNoise | diff px | total px | diff %   | bbox                | refFrames | rebFrames | status"
  );
  log(
    "--------------------+------+----------+----------+----------+---------+----------+----------+---------------------+-----------+-----------+-------"
  );

  const jsonRows = [];

  for (const W of [1280, 390]) {
    const refLoads = [];
    for (let l = 0; l < 3; l++) {
      console.error(`[raid] vp=${W} ref load ${l + 1}/3...`);
      refLoads.push(await runRefLoad(browser, W));
    }

    const rebLoads = [];
    for (let l = 0; l < 3; l++) {
      console.error(`[raid] vp=${W} reb load ${l + 1}/3...`);
      rebLoads.push(
        await runRebLoad(
          browser,
          W,
          refLoads[0].cams,
          helper,
          l === 0 ? refLoads[0].shots : null
        )
      );
    }

    for (let idx = 0; idx < SCENE_STATES.length; idx++) {
      const state = SCENE_STATES[idx];
      const r12 = await analyzeAndDiff(
        helper,
        refLoads[0].shots[idx],
        refLoads[1].shots[idx]
      );
      const r13 = await analyzeAndDiff(
        helper,
        refLoads[0].shots[idx],
        refLoads[2].shots[idx]
      );
      const r23 = await analyzeAndDiff(
        helper,
        refLoads[1].shots[idx],
        refLoads[2].shots[idx]
      );
      const refNoise = Math.max(r12.diff, r13.diff, r23.diff);

      const b12 = await analyzeAndDiff(
        helper,
        rebLoads[0].shots[idx],
        rebLoads[1].shots[idx]
      );
      const b13 = await analyzeAndDiff(
        helper,
        rebLoads[0].shots[idx],
        rebLoads[2].shots[idx]
      );
      const b23 = await analyzeAndDiff(
        helper,
        rebLoads[1].shots[idx],
        rebLoads[2].shots[idx]
      );
      const rebNoise = Math.max(b12.diff, b13.diff, b23.diff);

      const diffRes = await analyzeAndDiff(
        helper,
        refLoads[0].shots[idx],
        rebLoads[0].shots[idx]
      );
      const pct = (diffRes.diff / diffRes.total) * 100;
      const status =
        refNoise > 50 || rebNoise > 50
          ? "INVALID"
          : pct > 3.0
            ? "FAIL"
            : "PASS";
      const bboxStr = diffRes.bbox ? `[${diffRes.bbox.join(",")}]` : "none";
      const rf = refLoads[0].cams[idx].frames;
      const bf = rebLoads[0].rebCams[idx].frames;

      log(
        `${state.name.padEnd(19)} | ${String(W).padStart(4)} | ${state.reach.padEnd(8)} | ${String(refNoise).padStart(8)} | ${String(rebNoise).padStart(8)} | ${String(diffRes.diff).padStart(7)} | ${String(diffRes.total).padStart(8)} | ${(pct.toFixed(4) + "%").padStart(8)} | ${bboxStr.padEnd(19)} | ${String(rf).padStart(9)} | ${String(bf).padStart(9)} | ${status}`
      );

      jsonRows.push({
        state: state.name,
        viewport: W,
        reach: state.reach,
        refNoise,
        rebNoise,
        diffPx: diffRes.diff,
        totalPx: diffRes.total,
        diffPct: Number(pct.toFixed(4)),
        bbox: diffRes.bbox,
        refFrames: rf,
        rebFrames: bf,
        status,
      });
    }

    if (rebLoads[0].diags.length > 0) {
      log(`\nDiagnostics for viewport ${W} failures:`);
      for (const d of rebLoads[0].diags) {
        log(
          `  ${d.state}: pct=${d.pct.toFixed(4)}% diag=${JSON.stringify(d.diag)}`
        );
      }
    }
  }

  await browser.close();

  const txtPath = path.join(SCRATCH, "raid_camera_synced_results.txt");
  const jsonPath = path.join(SCRATCH, "raid_camera_synced_results.json");
  fs.writeFileSync(txtPath, lines.join("\n") + "\n", "utf8");
  fs.writeFileSync(jsonPath, JSON.stringify(jsonRows, null, 2), "utf8");
  console.log(`\nSaved results to ${txtPath} and ${jsonPath}`);
})();
