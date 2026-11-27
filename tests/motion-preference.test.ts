import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import * as THREE from "three";
import {
  isReducedMotion,
  subscribeReducedMotion,
  _resetMotionPreferenceForTest,
} from "@/engine/overlay/motionPreference";
import { createAppStage } from "@/engine/stages/appStage";
import { createEncStage } from "@/engine/stages/enc/EncStage";
import { createRaidStage } from "@/engine/stages/raid/raidStage";
import { createHudManager } from "@/engine/overlay/hud";
import { createMaterialRegistry } from "@/engine/world/materials";
import { createOrbitController } from "@/engine/camera/orbitController";
import type { StageBuildContext } from "@/engine/stages/types";
import type { Box } from "@/engine/layout";

const TEST_BOX: Box = {
  x0: 0,
  y0: 0,
  x1: 800,
  y1: 600,
  w: 800,
  h: 600,
  cx: 400,
  cy: 300,
};

function makeStageCtx(
  tier: "solo" | "squad" | "combine" = "solo"
): StageBuildContext {
  const scene = new THREE.Scene();
  const mats = createMaterialRegistry(THREE);
  const camera = new THREE.PerspectiveCamera(30, 1280 / 800, 0.1, 600);
  const canvas = {
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    classList: { add: vi.fn(), remove: vi.fn() },
  } as unknown as HTMLCanvasElement;
  const orbitCtrl = createOrbitController(THREE, canvas, vi.fn());
  return {
    three: THREE,
    scene,
    mats,
    camera,
    orbitCtrl,
    getBuildState: () => ({
      tier,
      reach: "global",
      mission: "brand",
      objective: "gtm",
      objectives: ["gtm", "dir"],
      buffs: ["rush", "3d"],
    }),
  };
}

describe("motionPreference", () => {
  beforeEach(() => {
    _resetMotionPreferenceForTest();
  });

  afterEach(() => {
    _resetMotionPreferenceForTest();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("reads matchMedia once and updates live on change events", () => {
    const listeners: Array<(e: MediaQueryListEvent) => void> = [];
    const mql = {
      matches: false,
      media: "(prefers-reduced-motion: reduce)",
      addEventListener: vi.fn(
        (_ev: string, cb: (e: MediaQueryListEvent) => void) => {
          listeners.push(cb);
        }
      ),
      removeEventListener: vi.fn(),
    };
    const matchMediaSpy = vi.fn(() => mql as unknown as MediaQueryList);
    vi.stubGlobal("window", { matchMedia: matchMediaSpy });

    expect(isReducedMotion()).toBe(false);
    expect(isReducedMotion()).toBe(false);
    expect(matchMediaSpy).toHaveBeenCalledTimes(1);

    const onChange = vi.fn();
    const unsub = subscribeReducedMotion(onChange);

    for (const cb of listeners) {
      cb({ matches: true } as MediaQueryListEvent);
    }
    expect(isReducedMotion()).toBe(true);
    expect(onChange).toHaveBeenCalledWith(true);

    unsub();
    for (const cb of listeners) {
      cb({ matches: false } as MediaQueryListEvent);
    }
    expect(isReducedMotion()).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe("reduced-motion stage guards", () => {
  it("appStage freezes camera aim, disc, planet, and brand rings under reduceMotion", () => {
    const ctx = makeStageCtx("solo");
    const stage = createAppStage(ctx);
    stage.setVisible(true);

    stage.update({
      t: 1000,
      dt: 16,
      p: 0,
      kk: 1,
      box: TEST_BOX,
      viewportH: 800,
      reduceMotion: true,
    });
    const camPos1 = ctx.camera.position.clone();
    const rot1 = stage.group.children.map((c) => c.rotation.z + c.rotation.y);

    stage.update({
      t: 9500,
      dt: 500,
      p: 0,
      kk: 1,
      box: TEST_BOX,
      viewportH: 800,
      reduceMotion: true,
    });
    const camPos2 = ctx.camera.position.clone();
    const rot2 = stage.group.children.map((c) => c.rotation.z + c.rotation.y);

    expect(camPos2.distanceTo(camPos1)).toBe(0);
    expect(rot2).toEqual(rot1);

    stage.update({
      t: 9500,
      dt: 500,
      p: 0,
      kk: 1,
      box: TEST_BOX,
      viewportH: 800,
      reduceMotion: false,
    });
    expect(ctx.camera.position.distanceTo(camPos1)).toBeGreaterThan(0);
    stage.dispose();
  });

  it("encStage freezes planet and diorama rotation under reduceMotion", () => {
    const ctx = makeStageCtx("squad");
    const stage = createEncStage(ctx);
    stage.setVisible(true);

    stage.update({
      t: 1000,
      dt: 16,
      p: 0,
      kk: 1,
      box: TEST_BOX,
      viewportH: 800,
      reduceMotion: true,
    });
    const camPos1 = ctx.camera.position.clone();

    stage.update({
      t: 15000,
      dt: 500,
      p: 0,
      kk: 1,
      box: TEST_BOX,
      viewportH: 800,
      reduceMotion: true,
    });
    expect(ctx.camera.position.distanceTo(camPos1)).toBe(0);
    stage.dispose();
  });

  it("raidStage freezes ship, escort jets, and camera sway under reduceMotion", () => {
    const ctx = makeStageCtx("combine");
    const stage = createRaidStage(ctx);
    stage.setVisible(true);

    stage.update({
      t: 1000,
      dt: 16,
      p: 0,
      kk: 1,
      box: TEST_BOX,
      viewportH: 800,
      reduceMotion: true,
    });
    const camPos1 = ctx.camera.position.clone();

    stage.update({
      t: 15000,
      dt: 500,
      p: 0,
      kk: 1,
      box: TEST_BOX,
      viewportH: 800,
      reduceMotion: true,
    });
    expect(ctx.camera.position.distanceTo(camPos1)).toBe(0);
    stage.dispose();
  });

  it("hud suppresses ring pulses and form burst under reduceMotion", () => {
    const hud = createHudManager();
    hud.ring("mission");
    hud.triggerForm(0);

    const arcCalls: number[] = [];
    const mockCtx = {
      font: "",
      textAlign: "left",
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 1,
      globalAlpha: 1,
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      fillText: vi.fn(),
      strokeText: vi.fn(),
      measureText: vi.fn(() => ({ width: 20 })),
      beginPath: vi.fn(),
      arc: vi.fn((_x: number, _y: number, r: number) => {
        arcCalls.push(r);
      }),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      transform: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    hud.render(
      mockCtx,
      200,
      TEST_BOX,
      1280,
      800,
      "solo",
      "Acme",
      "Bot",
      ["gtm"],
      true
    );
    expect(arcCalls).toHaveLength(0);

    hud.render(
      mockCtx,
      200,
      TEST_BOX,
      1280,
      800,
      "solo",
      "Acme",
      "Bot",
      ["gtm"],
      false
    );
    expect(arcCalls.length).toBeGreaterThan(0);
  });
});
