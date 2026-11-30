import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { drawCallouts, STAGE_C } from "../src/engine/overlay/callouts";
import type { Box } from "../src/engine/layout";

function makeMockCtx() {
  const ops: string[] = [];
  const texts: string[] = [];
  const alphas: number[] = [];
  const ctx = {
    font: "",
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    textAlign: "left" as CanvasTextAlign,
    textBaseline: "alphabetic" as CanvasTextBaseline,
    globalAlpha: 1,
    save: vi.fn(() => {
      ops.push("save");
    }),
    restore: vi.fn(() => {
      ops.push("restore");
    }),
    setLineDash: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    roundRect: vi.fn(() => {
      ops.push("roundRect");
    }),
    rect: vi.fn(),
    fill: vi.fn(() => {
      alphas.push(ctx.globalAlpha);
    }),
    stroke: vi.fn(),
    measureText: vi.fn((t: string) => ({ width: t.length * 6 })),
    fillText: vi.fn((t: string) => {
      texts.push(t);
    }),
  } as unknown as CanvasRenderingContext2D;

  return { ctx, ops, texts, alphas };
}

const BOX: Box = {
  x0: 460,
  x1: 1252,
  y0: 20,
  y1: 780,
  w: 792,
  h: 760,
  cx: 856,
  cy: 400,
};

describe("drawCallouts parity", () => {
  it("skips drawing during transition gap when alpha < 0.02", () => {
    const { ctx, ops, texts } = makeMockCtx();
    const cam = new THREE.PerspectiveCamera(45, 1280 / 800, 0.1, 100);
    cam.position.set(0, 1, 10);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld(true);

    // f = 0.5 -> Math.abs(0.5 - 1) * 3.2 = 1.6 -> a = 0 < 0.02
    drawCallouts(THREE, ctx, 0, cam, BOX, 1280, 800, 1, undefined, false, 0.5);
    expect(ops).toHaveLength(0);
    expect(texts).toHaveLength(0);
  });

  it("applies transition alpha and calls updateMatrixWorld(true) on stageGroup", () => {
    const { ctx, texts, alphas } = makeMockCtx();
    const cam = new THREE.PerspectiveCamera(45, 1280 / 800, 0.1, 100);
    cam.position.set(11, 1, 10);
    cam.lookAt(11, 0, 0);
    cam.updateMatrixWorld(true);

    const group = new THREE.Group();
    group.position.set(11, 0, 0);
    const spy = vi.spyOn(group, "updateMatrixWorld");

    // f = 1.15 -> i = 1, a = 1 - 0.15 * 3.2 = 0.52
    drawCallouts(THREE, ctx, 0, cam, BOX, 1280, 800, 1, group, false, 1.15);
    expect(spy).toHaveBeenCalledWith(true);
    expect(texts.some((t) => t === STAGE_C[1]![0]!.h.toUpperCase())).toBe(true);
    expect(alphas.length).toBeGreaterThan(0);
    expect(alphas[0]).toBeCloseTo(0.52, 4);
  });

  it("renders all 4 callout headers at stable stageF", () => {
    const { ctx, texts } = makeMockCtx();
    const cam = new THREE.PerspectiveCamera(45, 1280 / 800, 0.1, 100);
    cam.position.set(23, 1, 10);
    cam.lookAt(23, 0, 0);
    cam.updateMatrixWorld(true);

    const group = new THREE.Group();
    group.position.set(23, 0, 0);

    drawCallouts(THREE, ctx, 0, cam, BOX, 1280, 800, 2, group, true, 2.0);
    for (const item of STAGE_C[2]!) {
      expect(texts).toContain(item.h.toUpperCase());
    }
  });
});
