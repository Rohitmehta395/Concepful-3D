import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT =
  process.env.LANE_ROOT || path.resolve(import.meta.dirname, "..");
const SCRATCH =
  process.env.FINAL_SCRATCH ||
  "C:\\Users\\steve\\concepful_scratch\\lane_final-check";
const HARNESS_OUT = path.join(SCRATCH, "harnesses_out");

function parseOutArg() {
  const idx = process.argv.indexOf("--out");
  if (idx !== -1 && process.argv[idx + 1]) {
    return path.resolve(REPO_ROOT, process.argv[idx + 1]);
  }
  return path.join(REPO_ROOT, "docs", "lanes", "final-check-status.md");
}

function fileMeta(filePath) {
  const buf = fs.readFileSync(filePath);
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  return { path: filePath, size: buf.length, sha256 };
}

function readJson(filePath) {
  return {
    meta: fileMeta(filePath),
    data: JSON.parse(fs.readFileSync(filePath, "utf8")),
  };
}

function readText(filePath) {
  return {
    meta: fileMeta(filePath),
    text: fs.readFileSync(filePath, "utf8"),
  };
}

function findDeviationLedgers() {
  const candidates = [
    "docs/deviations.md",
    "docs/a11y-deviations-ui.md",
    "docs/a11y-deviations-motion.md",
  ];
  return candidates.filter((rel) => fs.existsSync(path.join(REPO_ROOT, rel)));
}

function parseOldReportMetrics() {
  const readRep = (name) =>
    readText(path.join(REPO_ROOT, "docs", "lanes", name));

  const combineRep = readRep("combine-report.md");
  const polish1Rep = readRep("polish-1-report.md");
  const encRep = readRep("enc-report.md");
  const raidRep = readRep("raid-report.md");
  const overlayRep = readRep("overlay-report.md");
  const calloutsRep = readRep("story-callouts-report.md");
  const motionRep = readRep("motion-parity-report.md");
  const perfRep = readRep("perf-report.md");

  const mPolishStory = polish1Rep.text.match(
    /count=(\d+).*?min=([\d.]+%).*?median=([\d.]+%).*?max=([\d.]+%).*?over3Count=(\d+).*?failCount=(\d+).*?deviationCount=(\d+)/
  );
  const mPolishCombine = polish1Rep.text.match(
    /After \(`polish-1` now\)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\w+)/
  );
  const mRaidLocal = raidRep.text.match(
    /cumul_0_local\s*\|\s*1280\s*\|\s*local\s*\|\s*\d+\s*\|\s*\d+\s*\|\s*(\d+)\s*\|\s*\d+\s*\|\s*([\d.]+%)\s*\|[^|]*\|[^|]*\|[^|]*\|\s*(\w+)/
  );
  const mRaidNat = raidRep.text.match(
    /cumul_3_national\s*\|\s*1280\s*\|\s*national\s*\|\s*\d+\s*\|\s*\d+\s*\|\s*(\d+)\s*\|\s*\d+\s*\|\s*([\d.]+%)\s*\|[^|]*\|[^|]*\|[^|]*\|\s*(\w+)/
  );
  const mOverlaySolo = overlayRep.text.match(
    /`solo_idx286`[^|]*\|[^|]*\|[^|]*\|[^|]*\|\s*([\d,]+\s*\/\s*[\d,]+\s*\([\d.]+%\))/
  );
  const mCalloutsMax = calloutsRep.text.match(
    /camera-synced `#cv` is (\d+\/\d+) PASS \(`([^`]+)`–`([^`]+)`\)/
  );

  return {
    reports: {
      combine: combineRep.meta,
      polish1: polish1Rep.meta,
      enc: encRep.meta,
      raid: raidRep.meta,
      overlay: overlayRep.meta,
      callouts: calloutsRep.meta,
      motion: motionRep.meta,
      perf: perfRep.meta,
    },
    old: {
      combine1280Panel: mPolishCombine
        ? { diffPx: Number(mPolishCombine[1]), status: mPolishCombine[6] }
        : null,
      story184: mPolishStory
        ? {
            count: Number(mPolishStory[1]),
            min: mPolishStory[2],
            median: mPolishStory[3],
            max: mPolishStory[4],
            over3Count: Number(mPolishStory[5]),
            failCount: Number(mPolishStory[6]),
            deviationCount: Number(mPolishStory[7]),
          }
        : null,
      raidCumul0: mRaidLocal
        ? {
            diffPx: Number(mRaidLocal[1]),
            pct: mRaidLocal[2],
            status: mRaidLocal[3],
          }
        : null,
      raidCumul3: mRaidNat
        ? { diffPx: Number(mRaidNat[1]), pct: mRaidNat[2], status: mRaidNat[3] }
        : null,
      overlaySoloPatch: mOverlaySolo ? mOverlaySolo[1] : null,
      calloutsSynced: mCalloutsMax
        ? { count: mCalloutsMax[1], min: mCalloutsMax[2], max: mCalloutsMax[3] }
        : null,
    },
  };
}

function buildStatusMarkdown() {
  const ledgers = findDeviationLedgers();
  console.log("Deviation ledger files found:", ledgers);

  const oldData = parseOldReportMetrics();

  const prodSec = readJson(path.join(SCRATCH, "prod_and_security.json"));
  const combineV2 = readJson(
    path.join(HARNESS_OUT, "combine_pixel_results_v3.json")
  );
  const pxBefore = readJson(path.join(HARNESS_OUT, "px_diff_before.json"));
  const sweepSum = readJson(path.join(HARNESS_OUT, "sweep_summary_final.json"));
  const encCheck = readJson(path.join(HARNESS_OUT, "scene_check_results.json"));
  const raidFollowup = readText(
    path.join(HARNESS_OUT, "followup4_results.txt")
  );
  const overlayPatch = readJson(path.join(HARNESS_OUT, "patch_pixels.json"));
  const calloutsSynced = readText(path.join(HARNESS_OUT, "fixed_pixel.txt"));
  const motionEnergy = readJson(
    path.join(HARNESS_OUT, "motion_energy_no-preference.json")
  );
  const motionCam = readJson(path.join(HARNESS_OUT, "camera_motion_both.json"));
  const prodMotion = readText(
    path.join(HARNESS_OUT, "prod_motion_results.txt")
  );

  const raidLocalNew = raidFollowup.text.match(
    /cumul_0_local\s*\|\s*1280\s*\|\s*local\s*\|\s*\d+\s*\|\s*\d+\s*\|\s*(\d+)\s*\|\s*\d+\s*\|\s*([\d.]+%)\s*\|[^|]*\|[^|]*\|[^|]*\|\s*(\w+)/
  );
  const raidNatNew = raidFollowup.text.match(
    /cumul_3_national\s*\|\s*1280\s*\|\s*national\s*\|\s*\d+\s*\|\s*\d+\s*\|\s*(\d+)\s*\|\s*\d+\s*\|\s*([\d.]+%)\s*\|[^|]*\|[^|]*\|[^|]*\|\s*(\w+)/
  );

  const calloutLines = calloutsSynced.text
    .split(/\r?\n/)
    .filter((l) => /\|\s*(PASS|FAIL)\s*$/.test(l));
  const calloutPcts = calloutLines.map((l) => {
    const parts = l.split("|").map((s) => s.trim());
    return parseFloat(parts[4]);
  });
  const calloutPassCount = calloutLines.filter((l) =>
    /\|\s*PASS\s*$/.test(l)
  ).length;
  const calloutMaxPct = Math.max(...calloutPcts);

  const combine1280PanelNew = combineV2.data.find(
    (r) => r.viewport === "1280" && r.billing === "mo" && r.target === "#panel"
  );
  const px1280SquadPanel = pxBefore.data.rows.find(
    (r) => r.key === "1280_squad_#panel"
  );
  const px1280SoloPanel = pxBefore.data.rows.find(
    (r) => r.key === "1280_solo_#panel"
  );

  const encGtm = encCheck.data.find((r) => r.scene === "gtm");
  const encResearch = encCheck.data.find((r) => r.scene === "research");

  const prodMotionRows = prodMotion.text
    .split(/\r?\n/)
    .filter((l) =>
      /^\|\s*(reduce|no-preference|reduce-mousemove|live-toggle)/.test(l)
    );
  const prodMotionPass = prodMotionRows.filter((l) =>
    /\|\s*PASS\s*\|/.test(l)
  ).length;

  const tiers = ["solo", "squad", "combine"];
  const energyParts = [];
  let energyAllPass = true;
  for (const t of tiers) {
    const refRuns = motionEnergy.data.pages.reference[t].runs.map(
      (r) => r.meanEnergy
    );
    const rebRuns = motionEnergy.data.pages.rebuild[t].runs.map(
      (r) => r.meanEnergy
    );
    const rebMean = rebRuns.reduce((a, b) => a + b, 0) / rebRuns.length;
    const lo = 0.9 * Math.min(...refRuns);
    const hi = 1.1 * Math.max(...refRuns);
    const st = rebMean >= lo && rebMean <= hi ? "PASS" : "FAIL";
    if (st !== "PASS") energyAllPass = false;
    energyParts.push(`${t}=${rebMean.toFixed(4)}(${st})`);
  }

  const camParts = [];
  let camAllPass = true;
  for (const t of tiers) {
    const r1 = motionCam.data.reference_run1[t].swayAmpRad;
    const r2 = motionCam.data.reference_run2[t].swayAmpRad;
    const reb = motionCam.data.rebuild[t].swayAmpRad;
    const refMean = (r1 + r2) / 2;
    const diffPct = (Math.abs(reb - refMean) / refMean) * 100;
    const st = diffPct <= 5 ? "PASS" : "FAIL";
    if (st !== "PASS") camAllPass = false;
    camParts.push(`${t}=${diffPct.toFixed(2)}%(${st})`);
  }

  const summaryRows = [
    {
      check: "raid followup4 (cumul_0_local 1280)",
      oldVal: oldData.old.raidCumul0
        ? `${oldData.old.raidCumul0.diffPx} px (${oldData.old.raidCumul0.pct})`
        : "n/a",
      newVal: raidLocalNew
        ? `${raidLocalNew[1]} px (${raidLocalNew[2]})`
        : "n/a",
      differs:
        oldData.old.raidCumul0 && raidLocalNew
          ? Number(raidLocalNew[1]) !== oldData.old.raidCumul0.diffPx
          : true,
      status: raidLocalNew ? raidLocalNew[3] : "FAIL",
      src: raidFollowup.meta,
    },
    {
      check: "raid followup4 (cumul_3_national 1280)",
      oldVal: oldData.old.raidCumul3
        ? `${oldData.old.raidCumul3.diffPx} px (${oldData.old.raidCumul3.pct})`
        : "n/a",
      newVal: raidNatNew ? `${raidNatNew[1]} px (${raidNatNew[2]})` : "n/a",
      differs:
        oldData.old.raidCumul3 && raidNatNew
          ? Number(raidNatNew[1]) !== oldData.old.raidCumul3.diffPx
          : true,
      status: raidNatNew ? raidNatNew[3] : "FAIL",
      src: raidFollowup.meta,
    },
    {
      check: "configurator combine 1280 #panel (v2)",
      oldVal: oldData.old.combine1280Panel
        ? `${oldData.old.combine1280Panel.diffPx} px`
        : "n/a",
      newVal: combine1280PanelNew
        ? `${combine1280PanelNew.crossDiffPixels} px`
        : "n/a",
      differs:
        oldData.old.combine1280Panel && combine1280PanelNew
          ? combine1280PanelNew.crossDiffPixels !==
            oldData.old.combine1280Panel.diffPx
          : true,
      status: combine1280PanelNew?.status || "FAIL",
      src: combineV2.meta,
    },
    {
      check: "configurator solo/squad 1280 #panel",
      oldVal: "solo 4554 px / squad 3909 px",
      newVal: `solo ${px1280SoloPanel?.diffPixels} px / squad ${px1280SquadPanel?.diffPixels} px`,
      differs:
        px1280SoloPanel?.diffPixels !== 4554 ||
        px1280SquadPanel?.diffPixels !== 3909,
      status:
        px1280SoloPanel?.status === "PASS" &&
        px1280SquadPanel?.status === "PASS"
          ? "PASS"
          : "FAIL",
      src: pxBefore.meta,
    },
    {
      check: "story rows (184, E2E, polish-1 labels)",
      oldVal: oldData.old.story184
        ? `${oldData.old.story184.count} rows, max ${oldData.old.story184.max}, dev=${oldData.old.story184.deviationCount}, fail=${oldData.old.story184.failCount}`
        : "n/a",
      newVal: `${sweepSum.data.storyRowCount} rows, max ${sweepSum.data.storyMax}%, dev=${sweepSum.data.deviationCount}, fail=${sweepSum.data.failCount}`,
      differs:
        oldData.old.story184?.failCount !== sweepSum.data.failCount ||
        oldData.old.story184?.deviationCount !== sweepSum.data.deviationCount ||
        parseFloat(oldData.old.story184?.max || "0") !== sweepSum.data.storyMax,
      status: sweepSum.data.status,
      src: sweepSum.meta,
    },
    {
      check: "enc scene_check (gtm / research)",
      oldVal: `gtm 4.2874% / research 1.9257%`,
      newVal: `gtm ${encGtm?.pct}% / research ${encResearch?.pct}%`,
      differs: encGtm?.pct !== "4.2874" || encResearch?.pct !== "1.9257",
      status: encCheck.data.every((r) => parseFloat(r.pct) <= 5)
        ? "PASS"
        : "FAIL",
      src: encCheck.meta,
    },
    {
      check: "overlay verify_acceptance (#patch solo_idx286)",
      oldVal: oldData.old.overlaySoloPatch || "n/a",
      newVal: `${overlayPatch.data[0]?.patch.diffPixels} / ${overlayPatch.data[0]?.patch.totalPixels} (${overlayPatch.data[0]?.patch.diffPct}%)`,
      differs: overlayPatch.data[0]?.patch.diffPixels !== 11,
      status: overlayPatch.data[0]?.patch.status || "FAIL",
      src: overlayPatch.meta,
    },
    {
      check: "story-callouts synced #cv (14 rows)",
      oldVal: oldData.old.calloutsSynced
        ? `${oldData.old.calloutsSynced.count} PASS (max ${oldData.old.calloutsSynced.max})`
        : "n/a",
      newVal: `${calloutPassCount}/${calloutLines.length} PASS (max ${calloutMaxPct}%)`,
      differs: calloutPassCount !== calloutLines.length,
      status: calloutPassCount === calloutLines.length ? "PASS" : "FAIL",
      src: calloutsSynced.meta,
    },
    {
      check: "motion-parity energy (prod)",
      oldVal: "solo/squad/combine PASS",
      newVal: energyParts.join(", "),
      differs: !energyAllPass,
      status: energyAllPass ? "PASS" : "FAIL",
      src: motionEnergy.meta,
    },
    {
      check: "motion-parity camera (E2E)",
      oldVal: "solo/squad/combine PASS",
      newVal: camParts.join(", "),
      differs: !camAllPass,
      status: camAllPass ? "PASS" : "FAIL",
      src: motionCam.meta,
    },
    {
      check: "reduced-motion production check",
      oldVal: "14/14 PASS",
      newVal: `${prodMotionPass}/${prodMotionRows.length} PASS`,
      differs: prodMotionPass !== prodMotionRows.length,
      status: prodMotionPass === prodMotionRows.length ? "PASS" : "FAIL",
      src: prodMotion.meta,
    },
  ];

  // Differences first
  summaryRows.sort((a, b) => Number(b.differs) - Number(a.differs));

  const md = [];
  md.push("# Concepful-3D Generated Status");
  md.push("");
  md.push(
    "Generated by `tests/final-gen-status.mjs` from lane reports and measured result files."
  );
  md.push("");
  md.push("## 1. Deviation Ledgers Found");
  md.push("");
  for (const l of ledgers) {
    const m = fileMeta(path.join(REPO_ROOT, l));
    md.push(`- \`${l}\` (${m.size} B, sha256 \`${m.sha256}\`)`);
  }
  md.push("");
  md.push("## 2. Production Behaviour (A9) & Multi-Browser Smoke");
  md.push("");
  md.push(
    `Source: \`${prodSec.meta.path}\` (${prodSec.meta.size} B, sha256 \`${prodSec.meta.sha256}\`)`
  );
  md.push("");
  md.push(
    `- \`1280x800\`: ${prodSec.data.productionA9["1280x800"].passed}/${prodSec.data.productionA9["1280x800"].totalRows} PASS (modal open ${prodSec.data.productionA9["1280x800"].modal.openDelayMs} ms, Escape=${prodSec.data.productionA9["1280x800"].modal.escapeClosed}, focusRestored=${prodSec.data.productionA9["1280x800"].modal.focusRestored}, submitNet=${prodSec.data.productionA9["1280x800"].modal.submitNetworkRequests})`
  );
  md.push(
    `- \`390x844\`: ${prodSec.data.productionA9["390x844"].passed}/${prodSec.data.productionA9["390x844"].totalRows} PASS (modal open ${prodSec.data.productionA9["390x844"].modal.openDelayMs} ms, Escape=${prodSec.data.productionA9["390x844"].modal.escapeClosed}, focusRestored=${prodSec.data.productionA9["390x844"].modal.focusRestored}, submitNet=${prodSec.data.productionA9["390x844"].modal.submitNetworkRequests})`
  );
  for (const [bName, bRes] of Object.entries(prodSec.data.multiBrowserSmoke)) {
    md.push(
      `- Browser \`${bName}\`: clicks=${bRes.allClicksPassed}, modalOpen=${bRes.modal.openDelayMs} ms, focusedId=${JSON.stringify(bRes.modal.focusedIdOnOpen)}, escapeClosed=${bRes.modal.escapeClosed}, focusRestored=${bRes.modal.focusRestored}, submitNet=${bRes.modal.submitNetworkRequests}`
    );
  }
  md.push("");
  md.push("## 3. Visual Parity Summary (Differences First)");
  md.push("");
  md.push(
    "| Check | Old Report Value | New Value | Status | Source (size, sha256) |"
  );
  md.push("| :--- | :--- | :--- | :--- | :--- |");
  for (const r of summaryRows) {
    md.push(
      `| ${r.check} | ${r.oldVal} | ${r.newVal} | ${r.status} | \`${path.basename(r.src.path)}\` (${r.src.size} B, \`${r.src.sha256}\`) |`
    );
  }
  md.push("");
  md.push("## 4. Referenced Lane Reports");
  md.push("");
  for (const [k, m] of Object.entries(oldData.reports)) {
    md.push(
      `- \`${k}\`: \`${path.relative(REPO_ROOT, m.path).replace(/\\/g, "/")}\` (${m.size} B, sha256 \`${m.sha256}\`)`
    );
  }

  return md.join("\n") + "\n";
}

const outPath = parseOutArg();
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const content = buildStatusMarkdown();
fs.writeFileSync(outPath, content, "utf8");
console.log(`Wrote ${outPath} (${content.length} bytes)`);
