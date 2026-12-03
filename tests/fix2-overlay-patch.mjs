/**
 * Overlay #patch & #patch2 Parity Harness (tests/fix2-overlay-patch.mjs)
 *
 * Assumptions:
 * - Runs against an E2E build (`NEXT_PUBLIC_E2E=1 pnpm build`) so `window.__CONCEPFUL_ENGINE__`
 *   is exposed on the rebuild page (never present in production builds).
 * - Uses `prefers-reduced-motion: no-preference` on both reference and rebuild contexts.
 * - Freezes `performance.now`, `Date.now`, `requestAnimationFrame`, and seeds `Math.random`
 *   using the `INIT_SCRIPT` freeze from `lane_next/part4_13_sweep.mjs`.
 * - Computes noise floor from 3 independent page loads for both reference and rebuild.
 * - Status: INVALID if refNoise > 50 or rebNoise > 50; FAIL if diffPixels > 50; otherwise PASS.
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const LANE_ROOT = process.env.LANE_ROOT || process.cwd();
const LANE_PORT = process.env.LANE_PORT || "3137";
const LANE_URL = `http://127.0.0.1:${LANE_PORT}/`;
const SCRATCH =
  process.env.SCRATCH_DIR ||
  "C:/Users/steve/concepful_scratch/lane_fix-final-2";

const refPath = path.resolve(
  LANE_ROOT,
  "reference/Concepful_Mech_Builder.html"
);
const refUrl = pathToFileURL(refPath).href;

const require = createRequire(path.join(LANE_ROOT, "package.json"));
const { chromium } = require("playwright");

const FROZEN_INIT_SCRIPT = () => {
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

  let rafQueue = [];
  let nextRafId = 1;
  window.requestAnimationFrame = (cb) => {
    const id = nextRafId++;
    rafQueue.push({ id, cb });
    return id;
  };
  window.cancelAnimationFrame = (id) => {
    rafQueue = rafQueue.filter((item) => item.id !== id);
  };

  window.__step = (ms = 16.666666666666668) => {
    frozenNow += ms;
    const current = rafQueue;
    rafQueue = [];
    for (const item of current) {
      try {
        item.cb(frozenNow);
      } catch (e) {
        console.error(e);
      }
    }
    return { frozenNow, remainingQueue: rafQueue.length };
  };
};

async function diffCanvasDetailed(helper, b64A, b64B) {
  return await helper.evaluate(
    ({ b64A, b64B }) => {
      return new Promise((resolve) => {
        const toBlob = (b64) => {
          const bin = atob(b64);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          return new Blob([arr], { type: "image/png" });
        };
        Promise.all([
          createImageBitmap(toBlob(b64A)),
          createImageBitmap(toBlob(b64B)),
        ]).then(([imgA, imgB]) => {
          if (imgA.width !== imgB.width || imgA.height !== imgB.height) {
            resolve({
              error: "DIMENSION_MISMATCH",
              sizeA: `${imgA.width}x${imgA.height}`,
              sizeB: `${imgB.width}x${imgB.height}`,
              diffPixels: -1,
              totalPixels: 0,
            });
            return;
          }
          const w = imgA.width;
          const h = imgA.height;
          const cvsA = document.createElement("canvas");
          cvsA.width = w;
          cvsA.height = h;
          const ctxA = cvsA.getContext("2d", { willReadFrequently: true });
          ctxA.drawImage(imgA, 0, 0);
          const dataA = ctxA.getImageData(0, 0, w, h).data;
          const cvsB = document.createElement("canvas");
          cvsB.width = w;
          cvsB.height = h;
          const ctxB = cvsB.getContext("2d", { willReadFrequently: true });
          ctxB.drawImage(imgB, 0, 0);
          const dataB = ctxB.getImageData(0, 0, w, h).data;

          let diffPixels = 0;
          for (let i = 0; i < dataA.length; i += 4) {
            if (
              dataA[i] !== dataB[i] ||
              dataA[i + 1] !== dataB[i + 1] ||
              dataA[i + 2] !== dataB[i + 2] ||
              dataA[i + 3] !== dataB[i + 3]
            ) {
              diffPixels++;
            }
          }
          resolve({
            width: w,
            height: h,
            totalPixels: w * h,
            diffPixels,
          });
        });
      });
    },
    { b64A, b64B }
  );
}

async function captureCanvasToDataURL(page, selector) {
  return await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el || !(el instanceof HTMLCanvasElement)) return null;
    return el.toDataURL("image/png").replace(/^data:image\/png;base64,/, "");
  }, selector);
}

async function applyState(page, st) {
  await page.evaluate(async (s) => {
    window.scrollTo({ top: 9240, behavior: "instant" });

    const tierBtn = document.querySelector(
      `#seg [data-tier="${s.tier}"], #panel [data-tier="${s.tier}"]`
    );
    if (tierBtn && !tierBtn.classList.contains("on")) tierBtn.click();

    const billingId = s.selected.billing === "yr" ? "#b-yr" : "#b-mo";
    const bBtn = document.querySelector(billingId);
    if (bBtn && !bBtn.classList.contains("on")) bBtn.click();
  }, st);

  await page.waitForTimeout(50);

  await page.evaluate(async (s) => {
    if (s.tier === "solo") {
      const mission = s.selected.missions[0];
      if (mission) {
        const mBtn = document.querySelector(`[data-mission="${mission}"]`);
        if (mBtn && !mBtn.classList.contains("on")) mBtn.click();
      }
      const extras = s.selected.extras || [];
      for (const btn of document.querySelectorAll("[data-extra]")) {
        const exId = btn.getAttribute("data-extra");
        const shouldBeOn = extras.includes(exId);
        const isOn = btn.classList.contains("on");
        if (shouldBeOn !== isOn) btn.click();
      }
    } else if (s.tier === "squad") {
      const objectives = s.selected.objectives || [];
      for (const btn of document.querySelectorAll("[data-obj]")) {
        const objId = btn.getAttribute("data-obj");
        const shouldBeOn = objectives.includes(objId);
        const isOn = btn.classList.contains("on");
        if (shouldBeOn !== isOn) btn.click();
      }
    } else if (s.tier === "combine") {
      const buffs = s.selected.buffs || [];
      for (const btn of document.querySelectorAll("#buffs [data-buff]")) {
        const bId = btn.getAttribute("data-buff");
        const shouldBeOn = buffs.includes(bId);
        const isOn = btn.classList.contains("on");
        if (shouldBeOn !== isOn) btn.click();
      }
    }
  }, st);

  await page.waitForTimeout(50);

  await page.evaluate(() => {
    if (typeof window.__step === "function") {
      window.__step(0);
      window.__step(16.666666666666668);
    }
    if (typeof window.repaint === "function") window.repaint();
    if (
      window.__CONCEPFUL_ENGINE__ &&
      typeof window.__CONCEPFUL_ENGINE__.render === "function"
    ) {
      window.__CONCEPFUL_ENGINE__.render();
    }
  });
}

async function showModalDone(page) {
  await page.evaluate(() => {
    const modal = document.getElementById("modal");
    const mForm = document.getElementById("m-form");
    const mDone = document.getElementById("m-done");
    if (modal) modal.hidden = false;
    if (mForm) mForm.hidden = true;
    if (mDone) mDone.hidden = false;

    const patch2 = document.getElementById("patch2");
    if (patch2) {
      if (patch2.width !== 150) patch2.width = patch2.height = 150;
      if (typeof window.drawPatch === "function") {
        window.drawPatch(patch2, performance.now());
      }
    }
    if (typeof window.__step === "function") {
      window.__step(0);
      window.__step(0);
    }
    if (
      window.__CONCEPFUL_ENGINE__ &&
      typeof window.__CONCEPFUL_ENGINE__.render === "function"
    ) {
      window.__CONCEPFUL_ENGINE__.render();
    }
  });
}

async function hideModalDone(page) {
  await page.evaluate(() => {
    const modal = document.getElementById("modal");
    const mForm = document.getElementById("m-form");
    const mDone = document.getElementById("m-done");
    if (modal) modal.hidden = true;
    if (mForm) mForm.hidden = false;
    if (mDone) mDone.hidden = true;
  });
}

async function captureLoadsForUrl(browser, url, statesToTest) {
  const loads = [];
  for (let l = 0; l < 3; l++) {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1,
      reducedMotion: "no-preference",
    });
    await ctx.addInitScript(FROZEN_INIT_SCRIPT);
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: "networkidle" });

    const loadData = [];
    for (const st of statesToTest) {
      await hideModalDone(page);
      await applyState(page, st);
      const p1 = await captureCanvasToDataURL(page, "#patch");
      await showModalDone(page);
      const p2 = await captureCanvasToDataURL(page, "#patch2");
      loadData.push({ p1, p2 });
    }
    loads.push(loadData);
    await ctx.close();
  }
  return loads;
}

(async () => {
  fs.mkdirSync(SCRATCH, { recursive: true });
  const refStates = JSON.parse(
    fs.readFileSync(
      path.join(LANE_ROOT, "tests/fixtures/reference-states.json"),
      "utf8"
    )
  );
  const stateIndices = [286, 287, 289, 290, 0, 1, 2, 4, 30, 31, 32, 34];
  const statesToTest = stateIndices.map((idx) => ({ idx, ...refStates[idx] }));

  const browser = await chromium.launch({ headless: true });
  const helper = await browser.newPage();

  const refLoads = await captureLoadsForUrl(browser, refUrl, statesToTest);
  const rebLoads = await captureLoadsForUrl(browser, LANE_URL, statesToTest);

  const lines = [];
  const log = (s) => {
    console.log(s);
    lines.push(s);
  };

  log(
    "=== #patch & #patch2 12 ROWS (no-preference, frozen INIT_SCRIPT, 3-load noise) ==="
  );
  log(
    "state                  | cid   | p1RefNoise | p1RebNoise | p1Diff | p1Total | p1Status | p2RefNoise | p2RebNoise | p2Diff | p2Total | p2Status"
  );
  log(
    "-----------------------+-------+------------+------------+--------+---------+----------+------------+------------+--------+---------+---------"
  );

  const jsonRows = [];

  for (let i = 0; i < statesToTest.length; i++) {
    const st = statesToTest[i];
    const label = `${st.tier}_idx${st.idx}_${st.cid.replace(/\s+/g, "")}`;

    const r1_12 = await diffCanvasDetailed(
      helper,
      refLoads[0][i].p1,
      refLoads[1][i].p1
    );
    const r1_13 = await diffCanvasDetailed(
      helper,
      refLoads[0][i].p1,
      refLoads[2][i].p1
    );
    const r1_23 = await diffCanvasDetailed(
      helper,
      refLoads[1][i].p1,
      refLoads[2][i].p1
    );
    const p1RefNoise = Math.max(
      r1_12.diffPixels,
      r1_13.diffPixels,
      r1_23.diffPixels
    );

    const b1_12 = await diffCanvasDetailed(
      helper,
      rebLoads[0][i].p1,
      rebLoads[1][i].p1
    );
    const b1_13 = await diffCanvasDetailed(
      helper,
      rebLoads[0][i].p1,
      rebLoads[2][i].p1
    );
    const b1_23 = await diffCanvasDetailed(
      helper,
      rebLoads[1][i].p1,
      rebLoads[2][i].p1
    );
    const p1RebNoise = Math.max(
      b1_12.diffPixels,
      b1_13.diffPixels,
      b1_23.diffPixels
    );

    const p1DiffRes = await diffCanvasDetailed(
      helper,
      refLoads[0][i].p1,
      rebLoads[0][i].p1
    );
    const p1Status =
      p1RefNoise > 50 || p1RebNoise > 50
        ? "INVALID"
        : p1DiffRes.diffPixels > 50
          ? "FAIL"
          : "PASS";

    const r2_12 = await diffCanvasDetailed(
      helper,
      refLoads[0][i].p2,
      refLoads[1][i].p2
    );
    const r2_13 = await diffCanvasDetailed(
      helper,
      refLoads[0][i].p2,
      refLoads[2][i].p2
    );
    const r2_23 = await diffCanvasDetailed(
      helper,
      refLoads[1][i].p2,
      refLoads[2][i].p2
    );
    const p2RefNoise = Math.max(
      r2_12.diffPixels,
      r2_13.diffPixels,
      r2_23.diffPixels
    );

    const b2_12 = await diffCanvasDetailed(
      helper,
      rebLoads[0][i].p2,
      rebLoads[1][i].p2
    );
    const b2_13 = await diffCanvasDetailed(
      helper,
      rebLoads[0][i].p2,
      rebLoads[2][i].p2
    );
    const b2_23 = await diffCanvasDetailed(
      helper,
      rebLoads[1][i].p2,
      rebLoads[2][i].p2
    );
    const p2RebNoise = Math.max(
      b2_12.diffPixels,
      b2_13.diffPixels,
      b2_23.diffPixels
    );

    const p2DiffRes = await diffCanvasDetailed(
      helper,
      refLoads[0][i].p2,
      rebLoads[0][i].p2
    );
    const p2Status =
      p2RefNoise > 50 || p2RebNoise > 50
        ? "INVALID"
        : p2DiffRes.diffPixels > 50
          ? "FAIL"
          : "PASS";

    log(
      `${label.padEnd(22)} | ${st.cid.padEnd(5)} | ${String(p1RefNoise).padStart(10)} | ${String(p1RebNoise).padStart(10)} | ${String(p1DiffRes.diffPixels).padStart(6)} | ${String(p1DiffRes.totalPixels).padStart(7)} | ${p1Status.padEnd(8)} | ${String(p2RefNoise).padStart(10)} | ${String(p2RebNoise).padStart(10)} | ${String(p2DiffRes.diffPixels).padStart(6)} | ${String(p2DiffRes.totalPixels).padStart(7)} | ${p2Status}`
    );

    jsonRows.push({
      state: label,
      tier: st.tier,
      billing: st.selected.billing,
      cid: st.cid,
      cn: st.cn,
      patch: {
        refNoise: p1RefNoise,
        rebNoise: p1RebNoise,
        diffPixels: p1DiffRes.diffPixels,
        totalPixels: p1DiffRes.totalPixels,
        status: p1Status,
      },
      patch2: {
        refNoise: p2RefNoise,
        rebNoise: p2RebNoise,
        diffPixels: p2DiffRes.diffPixels,
        totalPixels: p2DiffRes.totalPixels,
        status: p2Status,
      },
    });
  }

  await browser.close();

  const txtPath = path.join(SCRATCH, "overlay_patch_results.txt");
  const jsonPath = path.join(SCRATCH, "overlay_patch_results.json");
  fs.writeFileSync(txtPath, lines.join("\n") + "\n", "utf8");
  fs.writeFileSync(jsonPath, JSON.stringify(jsonRows, null, 2), "utf8");
  console.log(`\nSaved results to ${txtPath} and ${jsonPath}`);
})();
