import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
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
const RUNS = Number(process.env.RUNS || 5);
const DURATION_MS = Number(process.env.DURATION_MS || 20000);
const REDUCED = process.env.REDUCED === "1" ? "reduce" : "no-preference";

function decodePngRgba(buf) {
  let off = 8;
  let width = 0,
    height = 0,
    bitDepth = 0,
    colorType = 0;
  const idatChunks = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") {
      idatChunks.push(data);
    } else if (type === "IEND") {
      break;
    }
    off += 12 + len;
  }
  if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
    throw new Error(
      `Unsupported PNG format: bitDepth=${bitDepth} colorType=${colorType}`
    );
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const stride = width * bpp;
  const out = new Uint8Array(width * height * bpp);

  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };

  for (let y = 0; y < height; y++) {
    const rowIn = y * (stride + 1);
    const filter = raw[rowIn];
    const rowOut = y * stride;
    const prevOut = (y - 1) * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[rowIn + 1 + x];
      const a = x >= bpp ? out[rowOut + x - bpp] : 0;
      const b = y > 0 ? out[prevOut + x] : 0;
      const c = y > 0 && x >= bpp ? out[prevOut + x - bpp] : 0;
      let recon = val;
      if (filter === 1) recon = (val + a) & 0xff;
      else if (filter === 2) recon = (val + b) & 0xff;
      else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paeth(a, b, c)) & 0xff;
      out[rowOut + x] = recon;
    }
  }
  return { width, height, bpp, data: out };
}

function diffFrames(prev, curr) {
  const { width, height, bpp, data: p } = prev;
  const c = curr.data;
  let sumAbs = 0;
  let sumWx = 0;
  let sumWy = 0;
  let sumW = 0;
  const totalPixels = width * height;
  for (let y = 0; y < height; y++) {
    const row = y * width * bpp;
    for (let x = 0; x < width; x++) {
      const i = row + x * bpp;
      const d =
        Math.abs(c[i] - p[i]) +
        Math.abs(c[i + 1] - p[i + 1]) +
        Math.abs(c[i + 2] - p[i + 2]);
      if (d > 0) {
        sumAbs += d;
        sumW += d;
        sumWx += d * x;
        sumWy += d * y;
      }
    }
  }
  const meanAbs = sumAbs / (totalPixels * 3);
  const cx = sumW > 0 ? sumWx / sumW : width / 2;
  const cy = sumW > 0 ? sumWy / sumW : height / 2;
  return { meanAbs, cx, cy, hasDiff: sumW > 0 };
}

function dominantPeriodSec(series, dtSec) {
  const n = series.length;
  if (n < 10) return null;
  let mean = 0;
  for (let i = 0; i < n; i++) mean += series[i];
  mean /= n;
  const x = new Float64Array(n);
  let var0 = 0;
  for (let i = 0; i < n; i++) {
    x[i] = series[i] - mean;
    var0 += x[i] * x[i];
  }
  if (var0 <= 1e-12) return null;

  const maxLag = Math.floor(n * 0.75);
  const ac = new Float64Array(maxLag + 1);
  for (let lag = 0; lag <= maxLag; lag++) {
    let s = 0;
    for (let i = 0; i < n - lag; i++) s += x[i] * x[i + lag];
    ac[lag] = s / var0;
  }

  let startLag = 1;
  while (startLag < maxLag && ac[startLag] > 0) startLag++;
  if (startLag >= maxLag - 2) {
    startLag = 2;
    while (startLag < maxLag - 1 && ac[startLag] >= ac[startLag + 1])
      startLag++;
  }
  let bestLag = -1;
  let bestVal = -Infinity;
  for (let lag = Math.max(2, startLag); lag < maxLag; lag++) {
    if (ac[lag] > bestVal) {
      bestVal = ac[lag];
      bestLag = lag;
    }
  }
  return bestLag > 0 ? bestLag * dtSec : null;
}

async function runOne(browser, url, tier, isRebuild) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: REDUCED,
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("#gl", { timeout: 20000 });

  if (isRebuild) {
    const hasHook = await page.evaluate(() =>
      Object.keys(window).some((k) => k.startsWith("__CONCEPFUL"))
    );
    if (hasHook) {
      throw new Error(
        "Production build check failed: __CONCEPFUL* hook found on window!"
      );
    }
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

  const cdp = await context.newCDPSession(page);
  const rawFrames = [];
  cdp.on("Page.screencastFrame", async (ev) => {
    rawFrames.push({
      buf: Buffer.from(ev.data, "base64"),
      ts: ev.metadata.timestamp || performance.now() / 1000,
    });
    await cdp
      .send("Page.screencastFrameAck", { sessionId: ev.sessionId })
      .catch(() => {});
  });

  const tStart = performance.now();
  await cdp.send("Page.startScreencast", {
    format: "png",
    everyNthFrame: 1,
    maxWidth: 1280,
    maxHeight: 800,
  });
  await page.waitForTimeout(DURATION_MS);
  await cdp.send("Page.stopScreencast");
  const elapsedMs = performance.now() - tStart;

  const energies = [];
  const centroidShifts = [];
  let prevImg = null;
  let prevCentroid = null;

  for (const f of rawFrames) {
    const img = decodePngRgba(f.buf);
    if (prevImg) {
      const { meanAbs, cx, cy, hasDiff } = diffFrames(prevImg, img);
      energies.push(meanAbs);
      if (hasDiff && prevCentroid) {
        centroidShifts.push(
          Math.hypot(cx - prevCentroid.x, cy - prevCentroid.y)
        );
      } else {
        centroidShifts.push(0);
      }
      if (hasDiff) prevCentroid = { x: cx, y: cy };
    }
    prevImg = img;
  }

  const dtSec =
    rawFrames.length > 1
      ? (rawFrames[rawFrames.length - 1].ts - rawFrames[0].ts) /
        (rawFrames.length - 1)
      : DURATION_MS / 1000;

  const meanEnergy =
    energies.length > 0
      ? energies.reduce((a, b) => a + b, 0) / energies.length
      : 0;
  const meanCentroidShift =
    centroidShifts.length > 0
      ? centroidShifts.reduce((a, b) => a + b, 0) / centroidShifts.length
      : 0;
  const periodSec = dominantPeriodSec(energies, dtSec);

  await context.close();
  return {
    samples: rawFrames.length,
    elapsedMs: Number(elapsedMs.toFixed(1)),
    effectiveFps: Number((rawFrames.length / (elapsedMs / 1000)).toFixed(2)),
    meanEnergy: Number(meanEnergy.toFixed(6)),
    meanCentroidShift: Number(meanCentroidShift.toFixed(4)),
    periodSec: periodSec !== null ? Number(periodSec.toFixed(3)) : null,
  };
}

function summarize(arr, key) {
  const vals = arr
    .map((r) => r[key])
    .filter((v) => v !== null && Number.isFinite(v));
  if (!vals.length) return { mean: null, min: null, max: null };
  const sum = vals.reduce((a, b) => a + b, 0);
  return {
    mean: Number((sum / vals.length).toFixed(6)),
    min: Number(Math.min(...vals).toFixed(6)),
    max: Number(Math.max(...vals).toFixed(6)),
  };
}

async function main() {
  const mode = process.env.MODE || "both";
  const browser = await chromium.launch({ headless: true });

  const results = {
    meta: {
      reducedMotion: REDUCED,
      runs: RUNS,
      durationMs: DURATION_MS,
      timestamp: new Date().toISOString(),
    },
    pages: {},
  };

  const targets = [];
  if (mode === "ref" || mode === "both")
    targets.push({ name: "reference", url: REF_URL, isRebuild: false });
  if (mode === "reb" || mode === "both")
    targets.push({ name: "rebuild", url: REB_URL, isRebuild: true });

  for (const t of targets) {
    results.pages[t.name] = {};
    for (const tier of TIERS) {
      const runs = [];
      for (let r = 0; r < RUNS; r++) {
        const res = await runOne(browser, t.url, tier, t.isRebuild);
        runs.push(res);
        console.error(
          `[${t.name}][${tier}][run ${r + 1}/${RUNS}] energy=${res.meanEnergy} shift=${res.meanCentroidShift} period=${res.periodSec}s fps=${res.effectiveFps} samples=${res.samples}`
        );
      }
      results.pages[t.name][tier] = {
        runs,
        summary: {
          energy: summarize(runs, "meanEnergy"),
          centroidShift: summarize(runs, "meanCentroidShift"),
          periodSec: summarize(runs, "periodSec"),
        },
      };
    }
  }

  if (results.pages.reference && results.pages.rebuild) {
    results.status = {};
    for (const tier of TIERS) {
      const refRuns = results.pages.reference[tier].runs;
      const rebRuns = results.pages.rebuild[tier].runs;
      const refMin = Math.min(...refRuns.map((r) => r.meanEnergy));
      const refMax = Math.max(...refRuns.map((r) => r.meanEnergy));
      const lo = refMin * 0.9;
      const hi = refMax * 1.1;
      const allIn = rebRuns.every(
        (r) => r.meanEnergy >= lo && r.meanEnergy <= hi
      );
      results.status[tier] = {
        refMin,
        refMax,
        extendedLo: Number(lo.toFixed(6)),
        extendedHi: Number(hi.toFixed(6)),
        rebMean: results.pages.rebuild[tier].summary.energy.mean,
        rebMin: results.pages.rebuild[tier].summary.energy.min,
        rebMax: results.pages.rebuild[tier].summary.energy.max,
        energyStatus: allIn ? "PASS" : "FAIL",
      };
    }
  }

  await browser.close();
  const outPath = path.join(OUT_DIR, `motion_energy_${REDUCED}.json`);
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`WROTE ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
