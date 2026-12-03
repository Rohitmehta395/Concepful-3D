import { createRequire } from "node:module";
import path from "node:path";

const LANE_ROOT = process.env.LANE_ROOT || process.cwd();
const LANE_PORT = process.env.LANE_PORT || "3137";
const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${LANE_PORT}`;

const require = createRequire(path.join(LANE_ROOT, "package.json"));
const { chromium, firefox, webkit } = require("playwright");

const browsers = [
  { name: "chromium", type: chromium },
  { name: "firefox", type: firefox },
  { name: "webkit", type: webkit },
];

async function testBrowser({ name, type }) {
  const browser = await type.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();

  await page.addInitScript(() => {
    window.__keydownListeners = [];
    window.__escapeEvents = [];

    const wrapAdd = (obj, label) => {
      const orig = obj.addEventListener;
      obj.addEventListener = function (type, listener, options) {
        if (type === "keydown") {
          const targetLabel = typeof label === "function" ? label(this) : label;
          const capture =
            typeof options === "boolean"
              ? options
              : Boolean(options && options.capture);
          window.__keydownListeners.push({
            target: targetLabel,
            capture,
          });
          const wrappedListener = function (e) {
            const prevDefault = e.defaultPrevented;
            const origPrevent = e.preventDefault.bind(e);
            const origStop = e.stopPropagation.bind(e);
            const origStopImm = e.stopImmediatePropagation.bind(e);
            let calledPrevent = false;
            let calledStop = false;
            e.preventDefault = function () {
              calledPrevent = true;
              return origPrevent();
            };
            e.stopPropagation = function () {
              calledStop = true;
              return origStop();
            };
            e.stopImmediatePropagation = function () {
              calledStop = true;
              return origStopImm();
            };
            const ret =
              typeof listener === "function"
                ? listener.call(this, e)
                : listener.handleEvent(e);
            if (e.key === "Escape" || e.code === "Escape") {
              window.__escapeEvents.push({
                phase: "listener",
                target: targetLabel,
                capture,
                key: e.key,
                code: e.code,
                activeElement: document.activeElement
                  ? `${document.activeElement.tagName.toLowerCase()}#${document.activeElement.id || ""}`
                  : "null",
                wasDefaultPrevented: prevDefault,
                calledPreventDefault: calledPrevent,
                calledStopPropagation: calledStop,
              });
            }
            return ret;
          };
          return orig.apply(this, [type, wrappedListener, options]);
        }
        return orig.apply(this, [type, listener, options]);
      };
    };

    wrapAdd(window, "window");
    wrapAdd(document, "document");
    wrapAdd(
      HTMLElement.prototype,
      (el) => `${el.tagName?.toLowerCase() || "el"}#${el.id || ""}`
    );

    // Independent capture-phase probe on document
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape" || e.code === "Escape") {
          window.__escapeEvents.push({
            phase: "probe-document-capture",
            key: e.key,
            code: e.code,
            activeElement: document.activeElement
              ? `${document.activeElement.tagName.toLowerCase()}#${document.activeElement.id || ""}`
              : "null",
          });
        }
      },
      true
    );
  });

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    window.scrollTo({ top: 9600, behavior: "instant" });
  });
  await page.waitForTimeout(300);

  const btn = page.locator("#st-load button.fu[data-formup]");
  await btn.scrollIntoViewIfNeeded();
  await btn.click();

  await page.waitForFunction(
    () => {
      const m = document.getElementById("modal");
      return m && !m.hidden;
    },
    null,
    { timeout: 5000 }
  );
  await page.waitForTimeout(50);

  const openDiag = await page.evaluate(() => {
    const active = document.activeElement;
    return {
      activeTag: active ? active.tagName.toLowerCase() : "",
      activeId: active ? active.id : "",
      keydownListeners: window.__keydownListeners,
    };
  });

  // Tab cycle
  const tabTrail = [];
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    const cur = await page.evaluate(() => {
      const a = document.activeElement;
      const modal = document.getElementById("modal");
      return {
        id: a ? a.id || a.tagName.toLowerCase() : "",
        insideModal: modal ? modal.contains(a) : false,
      };
    });
    tabTrail.push(cur);
  }

  // Press Escape
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);

  const afterEscape = await page.evaluate(() => {
    const m = document.getElementById("modal");
    const a = document.activeElement;
    return {
      modalHidden: m ? m.hidden : null,
      activeTag: a ? a.tagName.toLowerCase() : "",
      activeClass: a ? a.className : "",
      activeId: a ? a.id : "",
      escapeEvents: window.__escapeEvents,
    };
  });

  // Reopen, test submit + #mx close
  await btn.click();
  await page.waitForFunction(
    () => {
      const m = document.getElementById("modal");
      return m && !m.hidden;
    },
    null,
    { timeout: 5000 }
  );
  await page.waitForTimeout(100);
  await page.fill("#co", "Acme Corp");
  await page.click('#pilot button[type="submit"]');
  await page.waitForTimeout(100);
  const afterSubmit = await page.evaluate(() => {
    const done = document.getElementById("m-done");
    const dh = document.getElementById("d-h");
    return {
      doneHidden: done ? done.hidden : null,
      dhText: dh ? dh.textContent.trim() : "",
    };
  });

  await page.click("#mx");
  await page.waitForTimeout(150);
  const afterMxClose = await page.evaluate(() => {
    const m = document.getElementById("modal");
    const a = document.activeElement;
    return {
      modalHidden: m ? m.hidden : null,
      activeTag: a ? a.tagName.toLowerCase() : "",
      activeClass: a ? a.className : "",
    };
  });

  await browser.close();

  const pass =
    openDiag.activeId === "co" &&
    tabTrail.every((t) => t.insideModal) &&
    afterEscape.modalHidden === true &&
    afterEscape.activeTag === "button" &&
    afterSubmit.doneHidden === false &&
    afterSubmit.dhText.includes("Acme Corp") &&
    afterMxClose.modalHidden === true &&
    afterMxClose.activeTag === "button";

  return {
    browser: name,
    status: pass ? "PASS" : "FAIL",
    openDiag,
    tabAllInside: tabTrail.every((t) => t.insideModal),
    tabTrail: tabTrail.map((t) => t.id),
    afterEscape,
    afterSubmit,
    afterMxClose,
  };
}

const results = [];
for (const b of browsers) {
  results.push(await testBrowser(b));
}
console.log(JSON.stringify(results, null, 2));
