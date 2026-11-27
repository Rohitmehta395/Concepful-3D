import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..");

describe("a11y-ui tokens and accessibility fixes", () => {
  it("defines --dim-text, --red-text, and --red-btn while preserving --red and --dim", () => {
    const tokens = fs.readFileSync(
      path.join(ROOT, "src/styles/tokens.css"),
      "utf8"
    );
    expect(tokens).toContain("--dim: #72759a;");
    expect(tokens).toContain("--red: #ee004e;");
    expect(tokens).toContain("--dim-text: #8a8dab;");
    expect(tokens).toContain("--red-text: #f34b82;");
    expect(tokens).toContain("--red-btn: #eb004d;");
  });

  it("implements focus trap, focus restore, and inert background in LeadModal", () => {
    const modal = fs.readFileSync(
      path.join(ROOT, "src/components/modal/LeadModal.tsx"),
      "utf8"
    );
    expect(modal).toContain("lastFocusedElementRef");
    expect(modal).toContain("child.inert = true");
    expect(modal).toContain('e.key === "Tab"');
    expect(modal).toContain('e.key === "Escape"');
  });

  it("exposes aria-pressed on tier segmented buttons and billing toggles", () => {
    const header = fs.readFileSync(
      path.join(ROOT, "src/components/shell/Header.tsx"),
      "utf8"
    );
    const loadout = fs.readFileSync(
      path.join(ROOT, "src/components/configurator/panels/LoadoutStep.tsx"),
      "utf8"
    );
    expect(header).toContain("aria-pressed={state.tier ===");
    expect(loadout).toContain("aria-pressed={state.billing ===");
  });
});
