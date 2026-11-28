// =====================================================================
//  storage.js — 브라우저에 기록 저장하기 (localStorage)
//  최고 점수와 소리 켜기/끄기 설정을 기억해요.
//  저장이 안 되는 환경(비공개 창 등)에서도 오류 없이 넘어가요.
// =====================================================================

const HIGH_KEY  = 'monggle_star_highscore';   // 최고 점수 저장 이름
const SOUND_KEY = 'monggle_star_sound';       // 소리 설정 저장 이름

function loadHighScore() {
  try { return parseInt(localStorage.getItem(HIGH_KEY), 10) || 0; } catch (e) { return 0; }
}

function saveHighScore(value) {
  try { localStorage.setItem(HIGH_KEY, String(value)); } catch (e) { /* 저장 못 해도 괜찮아요 */ }
}

function loadSoundOn() {
  try { return localStorage.getItem(SOUND_KEY) !== 'off'; } catch (e) { return true; }
}

function saveSoundOn(on) {
  try { localStorage.setItem(SOUND_KEY, on ? 'on' : 'off'); } catch (e) { /* 저장 못 해도 괜찮아요 */ }
}
