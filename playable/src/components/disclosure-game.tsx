import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { audio } from "@/game/audio";
import { attachControlsTest, sim } from "@/game/sim";
import { Hud } from "@/game/ui";
import { World } from "@/game/world";

export function DisclosureGame() {
  const [live, setLive] = useState(false);

  useEffect(() => {
    setLive(true);
    sim.hydrate();
    attachControlsTest();
    const down = (e: KeyboardEvent) => {
      if (sim.mode === "playing" && (e.code === "Space" || e.code.startsWith("Arrow"))) e.preventDefault();
      sim.bindKey(e.code, true);
      if (e.repeat) return;
      if (sim.mode === "title" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        audio.unlock();
        sim.start();
        return;
      }
      if (e.code === "Space") sim.pressJump();
      if (e.code === "KeyF") sim.pressDash();
      if (e.code === "KeyQ") sim.pressScan();
      if (e.code === "KeyE") sim.pressInteract();
      if (e.code === "Escape") sim.togglePause();
    };
    const up = (e: KeyboardEvent) => sim.bindKey(e.code, false);
    const blur = () => sim.clearKeys();
    const look = (e: MouseEvent) => {
      if (document.pointerLockElement) {
        sim.lookX += e.movementX;
        sim.lookY += e.movementY;
      }
    };
    const vis = () => {
      if (document.visibilityState === "visible") audio.resume();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    window.addEventListener("mousemove", look);
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("mousemove", look);
      document.removeEventListener("visibilitychange", vis);
      delete window.__controlsTest;
    };
  }, []);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-bg text-fg touch-none">
      <div
        className="absolute inset-0 z-0"
        onPointerDown={(e) => {
          if (sim.mode !== "playing" || sim.reading) return;
          if (e.pointerType !== "mouse") return;
          const canvas = e.currentTarget.querySelector("canvas");
          if (!canvas) return;
          if (document.pointerLockElement !== canvas) {
            const pending = canvas.requestPointerLock();
            void Promise.resolve(pending).catch(() => undefined);
            return;
          }
          if (e.button === 0) sim.pressDash();
        }}
      >
        {live ? (
          <Canvas
            dpr={[1, 1.6]}
            gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
            camera={{ fov: 62, near: 0.08, far: 320, position: [8, 8, 14] }}
            onCreated={({ gl }) => gl.setClearColor("#030810")}
          >
            <World />
          </Canvas>
        ) : null}
      </div>
      <Hud />
    </main>
  );
}
