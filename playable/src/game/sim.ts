import { audio } from "@/game/audio";
import type { CopyKey, Lang } from "@/game/i18n";
import {
  BLOCKS,
  DRONE_ROUTES,
  FRAGMENTS,
  PILLARS,
  PLAYER_R,
  SPAWN,
  TERMINALS,
  WALLS,
  type FragmentId,
  type LogId,
} from "@/game/level";
import { loadSave, writeSave, type SaveData } from "@/game/save";

const WALK = 7.2;
const SPRINT = 11;
const ACCEL = 10;
const JUMP = 9.4;
const GRAVITY = -30;
const LOW_GRAV = -58;
const MAX_FALL = -36;
const COYOTE = 0.12;
const JUMP_BUFFER = 0.14;
const DASH_SPEED = 22;
const DASH_TIME = 0.16;
const DASH_CD = 0.85;
const SCAN_TIME = 2.3;
const SCAN_CD = 7.5;
const RUN_SECONDS = 180;
const LIVES = 3;
const CORE = 100;
const COMBO_WINDOW = 3.5;
const COMBO_MAX = 5;
const TIME_BONUS = 25;
const LIFE_BONUS = 500;
const INVULN = 1.5;

export type Mode = "title" | "playing" | "paused" | "ending" | "ended";
export type EndReason = "won" | "time" | "lives";

export type Particle = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  max: number;
};

export type HudSnapshot = {
  mode: Mode;
  lang: Lang;
  score: number;
  lives: number;
  timeLeft: number;
  collected: number;
  total: number;
  combo: number;
  best: number;
  newBest: boolean;
  objective: CopyKey;
  objectiveN: number;
  prompt: LogId | null;
  reading: LogId | null;
  toast: { name: CopyKey; line: CopyKey } | null;
  dashCd: number;
  scanCd: number;
  dashReady: boolean;
  scanReady: boolean;
  flash: number;
  compass: number;
  distance: number;
  logs: LogId[];
  found: FragmentId[];
  endReason: EndReason | null;
  timeBonus: number;
  lifeBonus: number;
  muted: boolean;
  reduceShake: boolean;
  sens: number;
  invertY: boolean;
  ending: number;
};

type Drone = { angle: number; cx: number; cz: number; radius: number; speed: number; dir: 1 | -1; x: number; z: number };

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

function dampAngle(current: number, target: number, speed: number, dt: number) {
  const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + diff * (1 - Math.exp(-speed * dt));
}

function collide(x: number, z: number) {
  for (let n = 0; n < 3; n += 1) {
    for (const b of WALLS) pushAabb(b);
    for (const b of BLOCKS) pushAabb(b);
    for (const c of PILLARS) {
      let dx = x - c.x;
      let dz = z - c.z;
      let d = Math.hypot(dx, dz);
      const min = PLAYER_R + c.r;
      if (d < min) {
        if (d < 1e-6) {
          dx = 1;
          dz = 0;
          d = 1;
        }
        const push = min - d;
        x += (dx / d) * push;
        z += (dz / d) * push;
      }
    }
  }
  return { x, z };

  function pushAabb(b: { minX: number; maxX: number; minZ: number; maxZ: number }) {
    const cx = clamp(x, b.minX, b.maxX);
    const cz = clamp(z, b.minZ, b.maxZ);
    let dx = x - cx;
    let dz = z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 >= PLAYER_R * PLAYER_R) return;
    if (d2 < 1e-8) {
      const left = x - b.minX;
      const right = b.maxX - x;
      const near = z - b.minZ;
      const far = b.maxZ - z;
      const m = Math.min(left, right, near, far);
      if (m === left) x = b.minX - PLAYER_R;
      else if (m === right) x = b.maxX + PLAYER_R;
      else if (m === near) z = b.minZ - PLAYER_R;
      else z = b.maxZ + PLAYER_R;
      return;
    }
    const d = Math.sqrt(d2);
    const push = PLAYER_R - d;
    x += (dx / d) * push;
    z += (dz / d) * push;
  }
}

class Simulation {
  x = SPAWN.x;
  y = 0;
  z = SPAWN.z;
  velX = 0;
  velY = 0;
  velZ = 0;
  facing = 0;
  camYaw = 0.4;
  camPitch = 0.58;
  grounded = true;
  clock = 0;
  stride = 0;
  scanAge = 10;
  lookX = 0;
  lookY = 0;
  touchX = 0;
  touchY = 0;
  touchJump = false;
  touchSprint = false;
  particles: Particle[] = [];
  drones: Drone[] = [];

  private keys = new Set<string>();
  private injected: string[] | null = null;
  private jumpEdge = false;
  private dashEdge = false;
  private scanEdge = false;
  private interactEdge = false;
  private coyote = COYOTE;
  private jumpBuffer = 0;
  private dashT = 0;
  private dashCd = 0;
  private scanT = 0;
  private scanCd = 0;
  private invuln = 0;
  private comboTimer = 0;
  private stepTick = 0;
  private toastLife = 0;
  private endingLeft = 0;
  private padPrev: boolean[] = [];
  private padX = 0;
  private padY = 0;
  private padSprint = false;
  private listeners = new Set<() => void>();
  private snap = "";

  mode: Mode = "title";
  lang: Lang = "en";
  best = 0;
  newBest = false;
  muted = false;
  reduceShake = false;
  sens = 0.0022;
  invertY = false;
  score = 0;
  lives = LIVES;
  timeLeft = RUN_SECONDS;
  combo = 0;
  timeBonus = 0;
  lifeBonus = 0;
  endReason: EndReason | null = null;
  reading: LogId | null = null;
  found = new Set<FragmentId>();
  logs = new Set<LogId>();
  toast: { name: CopyKey; line: CopyKey } | null = null;
  flash = 0;

  ui: HudSnapshot = this.buildUi();

  constructor() {
    this.resetDrones();
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getUi = () => this.ui;

  bindKey(code: string, down: boolean) {
    if (down) this.keys.add(code);
    else this.keys.delete(code);
  }

  clearKeys() {
    this.keys.clear();
    this.touchJump = false;
    this.touchSprint = false;
    this.touchX = 0;
    this.touchY = 0;
  }

  setKeys(codes: string[]) {
    this.injected = codes;
  }

  pressJump() {
    if (this.mode === "playing" && !this.reading) this.jumpEdge = true;
  }

  pressDash() {
    if (this.mode === "playing" && !this.reading) this.dashEdge = true;
  }

  pressScan() {
    if (this.mode === "playing" && !this.reading) this.scanEdge = true;
  }

  pressInteract() {
    if (this.mode !== "playing") return;
    this.interactEdge = true;
  }

  togglePause() {
    if (this.reading) {
      this.reading = null;
      this.commit(true);
      return;
    }
    if (this.mode === "playing") {
      this.mode = "paused";
      this.exitLock();
    } else if (this.mode === "paused") this.mode = "playing";
    this.commit(true);
  }

  setLang(lang: Lang) {
    this.lang = lang;
    if (typeof document !== "undefined") document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    this.persist();
    this.commit(true);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    audio.setMuted(muted);
    this.persist();
    this.commit(true);
  }

  setReduceShake(v: boolean) {
    this.reduceShake = v;
    this.persist();
    this.commit(true);
  }

  setSens(v: number) {
    this.sens = clamp(v, 0.0008, 0.0045);
    this.persist();
    this.commit(true);
  }

  setInvert(v: boolean) {
    this.invertY = v;
    this.persist();
    this.commit(true);
  }

  hydrate() {
    const save = loadSave();
    if (!save) {
      if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        this.reduceShake = true;
      }
      return;
    }
    this.applySave(save);
  }

  start() {
    this.x = SPAWN.x;
    this.y = 0;
    this.z = SPAWN.z;
    this.velX = 0;
    this.velY = 0;
    this.velZ = 0;
    this.facing = 0;
    this.camYaw = 0;
    this.camPitch = 0.46;
    this.grounded = true;
    this.mode = "playing";
    this.score = 0;
    this.lives = LIVES;
    this.timeLeft = RUN_SECONDS;
    this.combo = 0;
    this.comboTimer = 0;
    this.timeBonus = 0;
    this.lifeBonus = 0;
    this.endReason = null;
    this.newBest = false;
    this.found.clear();
    this.logs.clear();
    this.reading = null;
    this.toast = null;
    this.toastLife = 0;
    this.dashT = 0;
    this.dashCd = 0;
    this.scanT = 0;
    this.scanCd = 0;
    this.invuln = 0;
    this.flash = 0;
    this.jumpEdge = false;
    this.dashEdge = false;
    this.scanEdge = false;
    this.interactEdge = false;
    this.endingLeft = 0;
    this.particles = [];
    this.resetDrones();
    this.commit(true);
  }

  toTitle() {
    this.mode = "title";
    this.reading = null;
    this.exitLock();
    this.commit(true);
  }

  step(dt: number) {
    dt = Math.min(dt, 0.05);
    this.clock += dt;
    if (this.mode !== "paused") this.stepDrones(dt);
    this.stepParticles(dt);
    this.flash = Math.max(0, this.flash - dt * 1.8);
    if (this.toastLife > 0) {
      this.toastLife -= dt;
      if (this.toastLife <= 0) this.toast = null;
    }

    if (this.mode === "title") {
      if (!this.reduceShake) this.camYaw += dt * 0.12;
      this.lookX = 0;
      this.lookY = 0;
      this.commit(false);
      return;
    }

    if (this.mode === "ending") {
      this.endingLeft -= dt;
      this.camYaw += dt * 0.15;
      if (this.endingLeft <= 0) this.finish("won");
      this.commit(false);
      return;
    }

    if (this.mode !== "playing") {
      this.lookX = 0;
      this.lookY = 0;
      this.commit(false);
      return;
    }

    this.applyLook();
    this.pollPad(dt);

    if (this.reading) {
      if (this.interactEdge) this.reading = null;
      this.interactEdge = false;
      this.jumpEdge = false;
      this.dashEdge = false;
      this.scanEdge = false;
      this.commit(false);
      return;
    }

    let ix = 0;
    let iy = 0;
    if (this.held("KeyA") || this.held("ArrowLeft")) ix -= 1;
    if (this.held("KeyD") || this.held("ArrowRight")) ix += 1;
    if (this.held("KeyW") || this.held("ArrowUp")) iy += 1;
    if (this.held("KeyS") || this.held("ArrowDown")) iy -= 1;
    const touchMag = Math.hypot(this.touchX, this.touchY);
    if (touchMag > 0.08) {
      ix = this.touchX;
      iy = this.touchY;
    }
    const padMag = Math.hypot(this.padX, this.padY);
    if (padMag > 0.08) {
      ix = this.padX;
      iy = this.padY;
    }
    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }

    const fx = -Math.sin(this.camYaw);
    const fz = -Math.cos(this.camYaw);
    const rx = Math.cos(this.camYaw);
    const rz = -Math.sin(this.camYaw);
    let wx = fx * iy + rx * ix;
    let wz = fz * iy + rz * ix;
    const wish = Math.hypot(wx, wz);
    if (wish > 1e-4) {
      wx /= wish;
      wz /= wish;
    }

    if (wish > 0.2 && this.dashT <= 0) {
      this.facing = dampAngle(this.facing, Math.atan2(-wx, -wz), 14, dt);
    }

    this.coyote = this.grounded ? COYOTE : Math.max(0, this.coyote - dt);
    this.jumpBuffer = this.jumpEdge ? JUMP_BUFFER : Math.max(0, this.jumpBuffer - dt);
    this.jumpEdge = false;
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.scanCd = Math.max(0, this.scanCd - dt);
    this.invuln = Math.max(0, this.invuln - dt);
    this.comboTimer = Math.max(0, this.comboTimer - dt);
    if (this.comboTimer <= 0) this.combo = 0;

    const jumpHeld = this.held("Space") || this.touchJump || this.padButton(0);
    const sprint = this.held("ShiftLeft") || this.held("ShiftRight") || this.touchSprint || this.padSprint;
    const jumpReady = this.jumpBuffer > 0 && this.coyote > 0;

    if (jumpReady) this.dashT = 0;

    if (this.dashEdge && this.dashCd <= 0 && !jumpReady) {
      const dirx = wish > 0.2 ? wx : -Math.sin(this.facing);
      const dirz = wish > 0.2 ? wz : -Math.cos(this.facing);
      this.facing = Math.atan2(-dirx, -dirz);
      this.velX = dirx * DASH_SPEED;
      this.velZ = dirz * DASH_SPEED;
      this.velY = Math.max(this.velY, 0);
      this.dashT = DASH_TIME;
      this.dashCd = DASH_CD;
      audio.dash();
      this.burst(this.x, 0.8, this.z, 10);
    }
    this.dashEdge = false;

    if (this.scanEdge && this.scanCd <= 0) {
      this.scanT = SCAN_TIME;
      this.scanCd = SCAN_CD;
      this.scanAge = 0;
      audio.scan();
    }
    this.scanEdge = false;
    this.scanT = Math.max(0, this.scanT - dt);
    this.scanAge += dt;

    if (this.dashT > 0) {
      this.dashT -= dt;
      this.velY = Math.max(0, this.velY);
    } else {
      const speed = (sprint ? SPRINT : WALK) * Math.min(1, wish);
      const control = this.grounded ? 1 : 0.45;
      const targetX = wx * speed;
      const targetZ = wz * speed;
      const k = 1 - Math.exp(-ACCEL * control * dt);
      this.velX += (targetX - this.velX) * k;
      this.velZ += (targetZ - this.velZ) * k;
      const g = !jumpHeld && this.velY > 0 ? LOW_GRAV : GRAVITY;
      this.velY = Math.max(MAX_FALL, this.velY + g * dt);
      if (jumpReady) {
        this.velY = JUMP;
        this.jumpBuffer = 0;
        this.coyote = 0;
        this.grounded = false;
        audio.jump();
      }
    }

    this.y += this.velY * dt;
    if (this.y <= 0) {
      this.y = 0;
      this.velY = 0;
      this.grounded = true;
    } else this.grounded = false;

    const next = collide(this.x + this.velX * dt, this.z + this.velZ * dt);
    this.x = next.x;
    this.z = next.z;

    const speedNow = Math.hypot(this.velX, this.velZ);
    if (this.grounded && speedNow > 1.2 && this.dashT <= 0) {
      this.stride += dt * speedNow;
      if (this.stride - this.stepTick > 0.42) {
        this.stepTick = this.stride;
        audio.step();
      }
    }

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.collect();
    this.touchTerminals();
    this.touchDrones();

    if (this.interactEdge) {
      const near = this.nearestTerminal();
      if (near && near.d < 2.15) {
        this.reading = near.id;
        this.logs.add(near.id);
        audio.terminal();
      }
    }
    this.interactEdge = false;

    if (this.found.size >= FRAGMENTS.length && this.mode === "playing") {
      this.mode = "ending";
      this.endingLeft = 2.2;
      this.exitLock();
      audio.win();
    } else if (this.timeLeft <= 0) this.finish("time");
    else if (this.lives <= 0) this.finish("lives");

    this.commit(false);
  }

  private applyLook() {
    const inv = this.invertY ? -1 : 1;
    this.camYaw -= this.lookX * this.sens;
    this.camPitch = clamp(this.camPitch + this.lookY * this.sens * inv, 0.2, 1.05);
    this.lookX = 0;
    this.lookY = 0;
  }

  private held(code: string) {
    if (this.injected) return this.injected.includes(code);
    return this.keys.has(code);
  }

  private resetDrones() {
    this.drones = DRONE_ROUTES.map((r) => {
      const angle = r.phase;
      return {
        angle,
        cx: r.cx,
        cz: r.cz,
        radius: r.radius,
        speed: r.speed,
        dir: r.dir,
        x: r.cx + Math.cos(angle) * r.radius,
        z: r.cz + Math.sin(angle) * r.radius,
      };
    });
  }

  private stepDrones(dt: number) {
    const rage = this.mode === "playing" && this.timeLeft < 45 ? 1.55 : 1;
    const slow = this.scanT > 0 ? 0.22 : 1;
    for (const d of this.drones) {
      d.angle += d.dir * d.speed * rage * slow * dt;
      d.x = d.cx + Math.cos(d.angle) * d.radius;
      d.z = d.cz + Math.sin(d.angle) * d.radius;
    }
  }

  private stepParticles(dt: number) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy -= 8 * dt;
    }
    if (this.particles.some((p) => p.life <= 0)) this.particles = this.particles.filter((p) => p.life > 0);
  }

  private collect() {
    for (const f of FRAGMENTS) {
      if (this.found.has(f.id)) continue;
      const d = Math.hypot(f.x - this.x, f.z - this.z);
      if (d > 1.15) continue;
      this.found.add(f.id);
      this.combo = Math.min(COMBO_MAX, this.comboTimer > 0 ? this.combo + 1 : 1);
      this.comboTimer = COMBO_WINDOW;
      const points = CORE * this.combo;
      this.score += points;
      this.toast = {
        name: `frag.${f.id}.name` as CopyKey,
        line: `frag.${f.id}.line` as CopyKey,
      };
      this.toastLife = 4.2;
      audio.pickup();
      this.burst(f.x, 1.3, f.z, 16);
    }
  }

  private touchDrones() {
    if (this.dashT > 0 || this.invuln > 0) return;
    for (const d of this.drones) {
      const dx = this.x - d.x;
      const dz = this.z - d.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 1.05) continue;
      this.lives -= 1;
      this.combo = 0;
      this.comboTimer = 0;
      this.invuln = INVULN;
      this.flash = 0.55;
      const n = dist || 1;
      this.velX = (dx / n) * 11;
      this.velZ = (dz / n) * 11;
      this.velY = 5.5;
      this.grounded = false;
      audio.hurt();
      this.burst(this.x, 1, this.z, 12);
      break;
    }
  }

  private touchTerminals() {
    /* prompt is derived in the snapshot */
  }

  private nearestTerminal() {
    let best: { id: LogId; d: number } | null = null;
    for (const term of TERMINALS) {
      const d = Math.hypot(term.x - this.x, term.z - this.z);
      if (!best || d < best.d) best = { id: term.id, d };
    }
    return best;
  }

  private nearestFragment() {
    let best: { x: number; z: number; d: number } | null = null;
    for (const f of FRAGMENTS) {
      if (this.found.has(f.id)) continue;
      const d = Math.hypot(f.x - this.x, f.z - this.z);
      if (!best || d < best.d) best = { x: f.x, z: f.z, d };
    }
    return best;
  }

  private finish(reason: EndReason) {
    if (reason === "won") {
      this.timeBonus = Math.ceil(this.timeLeft) * TIME_BONUS;
      this.lifeBonus = this.lives * LIFE_BONUS;
      this.score += this.timeBonus + this.lifeBonus;
    }
    this.endReason = reason;
    this.mode = "ended";
    this.reading = null;
    this.newBest = this.score > this.best;
    if (this.newBest) this.best = this.score;
    this.exitLock();
    if (reason !== "won") audio.lose();
    this.persist();
    this.commit(true);
  }

  private burst(x: number, y: number, z: number, n: number) {
    for (let i = 0; i < n; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const s = 1.5 + Math.random() * 4;
      this.particles.push({
        x,
        y,
        z,
        vx: Math.cos(a) * s,
        vy: 2 + Math.random() * 4,
        vz: Math.sin(a) * s,
        life: 0.45 + Math.random() * 0.35,
        max: 0.8,
      });
    }
    if (this.particles.length > 160) this.particles.splice(0, this.particles.length - 160);
  }

  private pollPad(dt: number) {
    const pads = typeof navigator !== "undefined" ? navigator.getGamepads?.() : null;
    if (!pads) return;
    const pad = Array.from(pads).find((p) => p && p.connected);
    if (!pad) {
      this.padX = 0;
      this.padY = 0;
      this.padSprint = false;
      return;
    }
    const dead = (v: number) => (Math.abs(v) < 0.18 ? 0 : v);
    this.padX = dead(pad.axes[0] ?? 0);
    this.padY = dead(-(pad.axes[1] ?? 0));
    const rx = dead(pad.axes[2] ?? 0);
    const ry = dead(pad.axes[3] ?? 0);
    const inv = this.invertY ? -1 : 1;
    this.camYaw -= rx * 2.1 * dt;
    this.camPitch = clamp(this.camPitch + ry * 1.5 * dt * inv, 0.2, 1.05);
    const pressed = (i: number) => Boolean(pad.buttons[i]?.pressed);
    const edge = (i: number) => pressed(i) && !this.padPrev[i];
    if (edge(0)) this.jumpEdge = true;
    if (edge(2) || edge(7)) this.dashEdge = true;
    if (edge(1)) this.interactEdge = true;
    if (edge(3)) this.scanEdge = true;
    if (edge(9)) this.togglePause();
    this.padSprint = pressed(4) || pressed(5);
    this.padPrev = pad.buttons.map((b) => b.pressed);
  }

  private padButton(i: number) {
    const pads = typeof navigator !== "undefined" ? navigator.getGamepads?.() : null;
    const pad = pads ? Array.from(pads).find((p) => p && p.connected) : null;
    return Boolean(pad?.buttons[i]?.pressed);
  }

  private exitLock() {
    if (typeof document !== "undefined" && document.pointerLockElement) document.exitPointerLock();
  }

  private persist() {
    const data: SaveData = {
      version: 1,
      best: this.best,
      lang: this.lang,
      mute: this.muted,
      reduceShake: this.reduceShake,
      sens: this.sens,
      invertY: this.invertY,
    };
    writeSave(data);
  }

  private applySave(save: SaveData) {
    this.best = save.best;
    this.lang = save.lang;
    this.muted = save.mute;
    this.reduceShake = save.reduceShake;
    this.sens = save.sens;
    this.invertY = save.invertY;
    audio.setMuted(save.mute);
    if (typeof document !== "undefined") document.documentElement.lang = save.lang === "zh" ? "zh-CN" : "en";
    this.commit(true);
  }

  private compassOf() {
    const target = this.nearestFragment();
    if (!target) return { compass: 0, distance: 0 };
    const tx = target.x - this.x;
    const tz = target.z - this.z;
    const fx = -Math.sin(this.camYaw);
    const fz = -Math.cos(this.camYaw);
    const rx = Math.cos(this.camYaw);
    const rz = -Math.sin(this.camYaw);
    return { compass: Math.atan2(tx * rx + tz * rz, tx * fx + tz * fz), distance: target.d };
  }

  private buildUi(): HudSnapshot {
    const near = this.mode === "playing" && !this.reading ? this.nearestTerminal() : null;
    const comp = this.compassOf();
    const objective: CopyKey =
      this.found.size <= 0 ? "objective0" : this.found.size >= FRAGMENTS.length ? "objectiveDone" : "objectiveN";
    return {
      mode: this.mode,
      lang: this.lang,
      score: this.score,
      lives: Math.max(0, this.lives),
      timeLeft: this.timeLeft,
      collected: this.found.size,
      total: FRAGMENTS.length,
      combo: this.combo,
      best: this.best,
      newBest: this.newBest,
      objective,
      objectiveN: this.found.size,
      prompt: near && near.d < 2.15 ? near.id : null,
      reading: this.reading,
      toast: this.toast,
      dashCd: this.dashCd,
      scanCd: this.scanCd,
      dashReady: this.dashCd <= 0,
      scanReady: this.scanCd <= 0,
      flash: this.flash,
      compass: comp.compass,
      distance: comp.distance,
      logs: Array.from(this.logs),
      found: Array.from(this.found),
      endReason: this.endReason,
      timeBonus: this.timeBonus,
      lifeBonus: this.lifeBonus,
      muted: this.muted,
      reduceShake: this.reduceShake,
      sens: this.sens,
      invertY: this.invertY,
      ending: this.endingLeft,
    };
  }

  private commit(force: boolean) {
    const comp = this.compassOf();
    const key = [
      this.mode,
      this.lang,
      this.score,
      this.lives,
      Math.ceil(this.timeLeft),
      this.found.size,
      this.combo,
      this.reading ?? "",
      this.toast?.name ?? "",
      this.dashCd > 0 ? 1 : 0,
      this.scanCd > 0 ? 1 : 0,
      Math.round(this.flash * 5),
      Math.round(comp.compass / 0.08),
      Math.round(comp.distance),
      this.logs.size,
      this.best,
      this.newBest ? 1 : 0,
      this.muted ? 1 : 0,
      this.invertY ? 1 : 0,
      this.reduceShake ? 1 : 0,
    ].join("|");
    if (!force && key === this.snap) return;
    this.snap = key;
    this.ui = this.buildUi();
    for (const fn of this.listeners) fn();
  }
}

export const sim = new Simulation();

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      setKeys: (codes: string[]) => void;
    };
  }
}

export function attachControlsTest() {
  window.__controlsTest = {
    getYaw: () => sim.facing,
    getSpeed: () => Math.hypot(sim.velX, sim.velZ),
    setKeys: (codes) => sim.setKeys(codes),
  };
}
