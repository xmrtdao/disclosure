class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private music: GainNode | null = null;
  private sfx: GainNode | null = null;
  private padStarted = false;
  muted = false;

  unlock() {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      this.ctx = new AC({ latencyHint: "interactive" });
      this.master = this.ctx.createGain();
      this.music = this.ctx.createGain();
      this.sfx = this.ctx.createGain();
      this.music.gain.value = 0.16;
      this.sfx.gain.value = 0.75;
      this.music.connect(this.master);
      this.sfx.connect(this.master);
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    if (!this.padStarted) {
      this.padStarted = true;
      this.startPad();
    }
    this.applyMute();
  }

  resume() {
    if (this.ctx && this.ctx.state === "suspended") void this.ctx.resume();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.applyMute();
  }

  private applyMute() {
    if (!this.master || !this.ctx) return;
    this.master.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.03);
  }

  private startPad() {
    if (!this.ctx || !this.music) return;
    const ctx = this.ctx;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 240;
    filter.connect(this.music);
    const mk = (freq: number, type: OscillatorType, gain: number) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.value = gain;
      o.connect(g);
      g.connect(filter);
      o.start();
    };
    mk(49, "sine", 0.28);
    mk(73.5, "sine", 0.08);
    mk(98, "triangle", 0.03);
  }

  private blip(freq: number, dur: number, type: OscillatorType, gain: number, slide = 0) {
    if (!this.ctx || !this.sfx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    const dest = Math.max(48, freq + slide);
    if (slide) o.frequency.exponentialRampToValueAtTime(dest, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain), t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(this.sfx);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  pickup() {
    this.blip(640, 0.16, "triangle", 0.18, 380);
  }
  hurt() {
    this.blip(130, 0.28, "sawtooth", 0.1, -70);
  }
  dash() {
    this.blip(210, 0.12, "sine", 0.14, 280);
  }
  jump() {
    this.blip(400, 0.07, "square", 0.04, 90);
  }
  scan() {
    this.blip(920, 0.24, "sine", 0.1, -520);
  }
  terminal() {
    this.blip(510, 0.09, "triangle", 0.07);
  }
  step() {
    this.blip(160, 0.035, "sine", 0.03);
  }
  win() {
    this.blip(523, 0.42, "triangle", 0.14, 220);
  }
  lose() {
    this.blip(98, 0.5, "sine", 0.12, -40);
  }
}

export const audio = new Sound();
