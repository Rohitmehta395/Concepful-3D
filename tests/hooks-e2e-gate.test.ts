import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");

describe("engine-hooks: no E2E-only behaviour in owned engine files", () => {
  it("orbitController.ts does not contain NEXT_PUBLIC_E2E or __reseed", () => {
    const src = fs.readFileSync(
      path.join(ROOT, "src/engine/camera/orbitController.ts"),
      "utf8"
    );
    expect(src).not.toContain("NEXT_PUBLIC_E2E");
    expect(src).not.toContain("__reseed");
  });

  it("slots/enc.ts does not contain __reseed", () => {
    const src = fs.readFileSync(
      path.join(ROOT, "src/engine/stages/slots/enc.ts"),
      "utf8"
    );
    expect(src).not.toContain("__reseed");
  });

  it("every window.__CONCEPFUL* / __RAID_BENCH__ assignment in owned files is gated on NEXT_PUBLIC_E2E === '1'", () => {
    const files = [
      "src/components/scene/SceneHost.tsx",
      "src/engine/stages/slots/enc.ts",
      "src/engine/stages/slots/overlay.ts",
      "src/engine/stages/slots/raid.ts",
    ];
    for (const rel of files) {
      const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
      if (src.includes("__CONCEPFUL_") || src.includes("__RAID_BENCH__")) {
        expect(src).toContain('process.env.NEXT_PUBLIC_E2E === "1"');
      }
    }
  });
});
