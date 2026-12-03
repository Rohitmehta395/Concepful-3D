import { createRequire } from "node:module";
import path from "node:path";

const LANE_ROOT = process.env.LANE_ROOT || process.cwd();
const LANE_PORT = process.env.LANE_PORT || "3136";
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
    window.__focusCalls = [];
    window.__keydownListeners = [];

    const origFocus = HTMLElement.prototype.focus;
    HTMLElement.prototype.focus = function (...args) {
      const modal = document.getElementById("modal");
      const style = window.getComputedStyle(this);
      const before = document.activeElement
        ? `${document.activeElement.tagName.toLowerCase()}#${document.activeElement.id}`
        : "null";
      const result = origFocus.apply(this, args);
      const after = document.activeElement
        ? `${document.activeElement.tagName.toLowerCase()}#${document.activeElement.id}`
        : "null";
      window.__focusCalls.push({
        target: `${this.tagName.toLowerCase()}#${this.id || ""}`,
        modalHidden: modal ? modal.hidden : null,
        offsetParentNull: this.offsetParent === null,
        display: style.display,
        visibility: style.visibility,
        before,
        after,
      });
      return result;
    };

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
  });

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    window.scrollTo({ top: 9600, behavior: "instant" });
  });
  await page.waitForTimeout(300);

  // Click the CTA button (without pre-focusing, like a real mouse click)
  const btn = page.locator("#st-load button.fu[data-formup]");
  await btn.scrollIntoViewIfNeeded();
  await btn.click();

  // Wait for modal to become visible (formUp delayMs may be 900ms)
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
    const modal = document.getElementById("modal");
    const co = document.getElementById("co");
    const siblings = Array.from(document.body.children)
      .filter(
        (el) =>
          el instanceof HTMLElement &&
          el !== modal &&
          el.tagName !== "SCRIPT" &&
          el.tagName !== "STYLE"
      )
      .map((el) => ({
        tag: el.tagName.toLowerCase(),
        id: el.id || "",
        inert: el.inert,
        ariaHidden: el.getAttribute("aria-hidden"),
      }));

    return {
      activeTag: active ? active.tagName.toLowerCase() : "",
      activeId: active ? active.id : "",
      coOffsetParentNull: co ? co.offsetParent === null : null,
      coTabIndex: co ? co.tabIndex : null,
      inertedCount: siblings.filter((s) => s.inert).length,
      totalSiblings: siblings.length,
      modalInert: modal ? modal.inert : null,
      focusCalls: window.__focusCalls,
      keydownListeners: window.__keydownListeners,
    };
  });

  // Test Tab cycling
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

  // Test Escape close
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
    };
  });

  // Reopen and test submit + #mx close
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

  return {
    browser: name,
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
