// =====================================================================
//  sound.js — 효과음과 진동
//  Web Audio API 로 짧은 "뿅" 소리를 직접 만들어요 (소리 파일이 필요 없어요)
// =====================================================================

const audio = {
  ctx: null,              // 소리 장치 (처음 키를 누를 때 켜져요)
  on: loadSoundOn(),      // 지난번 소리 설정을 기억해요

  // 브라우저 규칙상, 사용자가 처음 누를 때 소리 장치를 켜야 해요
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  toggle() {
    this.on = !this.on;
    saveSoundOn(this.on);
    return this.on;
  },

  // 소리 하나 내기: 시작 높이(from) → 끝 높이(to)로 짧게 미끄러지는 소리
  //   type: 'sine'(부드러움) 'square'(삑삑) 'triangle'(통통) 'sawtooth'(거침)
  beep(from, to, dur, type, vol) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  },

  // ----- 게임에서 쓰는 소리들 (숫자를 바꾸면 소리가 달라져요) -----
  shoot() { this.beep(1200, 500, 0.09, 'square', 0.04); },     // 레이저 "뿅"
  pop()   { this.beep(500, 80, 0.25, 'triangle', 0.2); },      // 적 폭발
  hurt()  { this.beep(220, 40, 0.6, 'sawtooth', 0.12); },      // 내가 맞았을 때
  tick()  { this.beep(900, 600, 0.05, 'square', 0.05); },      // 튼튼한 적이 버텼을 때
  stage() {                                                    // 스테이지 시작
    this.beep(440, 880, 0.18, 'sine', 0.12);
    setTimeout(() => this.beep(660, 1320, 0.22, 'sine', 0.12), 160);
  },
  item() {                                                     // 아이템 먹었을 때
    this.beep(700, 1400, 0.12, 'sine', 0.12);
    setTimeout(() => this.beep(1000, 2000, 0.12, 'sine', 0.1), 90);
  },
  life() {                                                     // 목숨 +1 (도-미-솔-도)
    [523, 659, 784, 1046].forEach((f, i) =>
      setTimeout(() => this.beep(f, f * 1.01, 0.12, 'sine', 0.12), i * 90));
  },
};

// 스마트폰 진동 (지원하는 폰에서만 떨려요. 숫자는 밀리초 = 1/1000초)
function vibrate(pattern) {
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* 진동 없는 기기 */ }
}
