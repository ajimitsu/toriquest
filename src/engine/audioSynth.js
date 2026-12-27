export class AudioSynth {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.currentTheme = null;
    this.step = 0;
  }
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopBgm();
    else if (this.currentTheme) this.playBgm(this.currentTheme);
    return this.muted;
  }
  playTone(freq, duration = 0.12, type = 'square', volume = 0.08, delay = 0) {
    if (this.muted || !freq) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }
  playSfx(kind) {
    if (this.muted) return;
    switch (kind) {
      case 'step': this.playTone(180, 0.04, 'triangle', 0.04); break;
      case 'chirp':
        this.playTone(1320, 0.06, 'sine', 0.08, 0);
        this.playTone(1760, 0.08, 'sine', 0.08, 0.07);
        break;
      case 'attack':
        this.playTone(340, 0.055, 'square', 0.1, 0);
        this.playTone(520, 0.075, 'triangle', 0.1, 0.045);
        break;
      case 'enemyHit':
        this.playTone(145, 0.08, 'sawtooth', 0.12, 0);
        this.playTone(88, 0.12, 'square', 0.11, 0.06);
        break;
      case 'defend':
        this.playTone(660, 0.06, 'triangle', 0.09, 0);
        this.playTone(880, 0.09, 'sine', 0.08, 0.05);
        break;
      case 'charge':
        [196, 233, 294, 349].forEach((f, i) => this.playTone(f, 0.09, 'sawtooth', 0.08, i * 0.06));
        break;
      case 'weak':
        [523, 784, 1046].forEach((f, i) => this.playTone(f, 0.08, 'square', 0.1, i * 0.045));
        break;
      case 'spell':
        [523, 659, 784, 1046].forEach((f, i) => this.playTone(f, 0.08, 'triangle', 0.08, i * 0.05));
        break;
      case 'heal':
        [440, 554, 659, 880].forEach((f, i) => this.playTone(f, 0.12, 'sine', 0.09, i * 0.08));
        break;
      case 'sunrise':
        [392, 494, 587, 784, 988, 1175].forEach((f, i) => this.playTone(f, 0.22, 'triangle', 0.09, i * 0.14));
        break;
      case 'escape':
        [660, 523, 392].forEach((f, i) => this.playTone(f, 0.07, 'square', 0.07, i * 0.06));
        break;
      case 'levelup':
        [523, 523, 523, 659, 784, 1046].forEach((f, i) => this.playTone(f, i === 5 ? 0.35 : 0.1, 'square', 0.1, i * 0.11));
        break;
      case 'boss':
        [220, 207, 196, 185].forEach((f, i) => this.playTone(f, 0.18, 'sawtooth', 0.1, i * 0.14));
        break;
      default: this.playTone(440, 0.08, 'square', 0.06);
    }
  }
  playBgm(theme) {
    this.currentTheme = theme;
    if (this.muted) return;
    if (this.bgmTimer) clearInterval(this.bgmTimer);
    this.step = 0;
    const melodies = {
      field: [392, 440, 523, 587, 659, 587, 523, 440, 392, 330, 392, 440, 523, 440, 392, 0],
      mountain: [330, 392, 494, 523, 494, 392, 330, 294, 330, 392, 440, 392, 330, 294, 262, 0],
      battle: [440, 523, 587, 523, 659, 587, 523, 494, 440, 440, 587, 659, 784, 659, 587, 523],
      boss: [294, 311, 349, 440, 415, 349, 311, 294, 294, 349, 440, 466, 523, 466, 440, 349]
    };
    const seq = melodies[theme] || melodies.field;
    const tempo = theme === 'battle' || theme === 'boss' ? 160 : 255;
    this.bgmTimer = setInterval(() => {
      if (this.muted) return;
      const note = seq[this.step % seq.length];
      if (note > 0) this.playTone(note, tempo / 1100, theme === 'boss' ? 'sawtooth' : 'square', 0.032);
      this.step++;
    }, tempo);
  }
  async playBirdCall(profile, speciesId = null) {
    if (this.muted) return;
    if (speciesId) {
      try {
        const audio = new Audio(`./assets/audio/birds/${speciesId}.mp3`);
        audio.volume = 0.85;
        await audio.play();
        return 'recording';
      } catch {
        // Real recording not placed yet -> seamlessly fall back to acoustic synth!
      }
    }
    if (!profile) return 'none';
    if (this.muted || !profile) return;
    this.init();
    if (!this.ctx) return;
    const wave = profile.wave || 'sine';
    if (profile.glide) {
      const [f1, f2, dur] = profile.glide;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(f2, now + dur);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + dur);
    }
    if (profile.pattern) {
      profile.pattern.forEach(([freq, dur, delay]) => this.playTone(freq, dur, wave, 0.09, delay));
    }
    if (profile.drums) {
      profile.drums.forEach((delay) => this.playTone(150, 0.035, 'square', 0.11, delay));
    }
  }
  stopBgm() {
    if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
  }
}
