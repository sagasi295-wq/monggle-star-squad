// =====================================================================
//  effects.js — 폭발, 충격파, 떠오르는 글자, 화면 흔들림
// =====================================================================

function createEffects() {
  let sparks = [];   // 불꽃 조각
  let rings = [];    // 퍼지는 충격파 고리
  let popups = [];   // "+100" 처럼 떠오르는 글자
  let shake = 0;     // 화면 흔들림 남은 시간

  // 폭발: 불꽃 조각 + 충격파 고리 (big = 내 전투기처럼 큰 폭발)
  function explode(x, y, big) {
    const n = big ? 40 : 22;          // 불꽃 조각 개수예요
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * (big ? 260 : 190);
      sparks.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.35 + Math.random() * 0.5,
        max: 0.85,
        color: Math.random() < 0.4 ? '#ffffff' : (Math.random() < 0.5 ? COLOR.light : COLOR.mid),
        w: big ? 2.2 : 1.6,
      });
    }
    rings.push({ x, y, r: 4, life: 0.45, max: 0.45, big });
    if (big) shake = 0.4;
  }

  // 작은 불꽃만 위로 튀기기 (튼튼한 적이 버텼을 때)
  function chip(x, y) {
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2;
      sparks.push({ x, y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.25, max: 0.25, color: COLOR.light, w: 1.4 });
    }
  }

  // 고리만 하나 (보호막이 막아 줄 때)
  function ring(x, y, r) {
    rings.push({ x, y, r, life: 0.4, max: 0.4, big: false });
  }

  // 떠오르는 글자 만들기 (big = 화면 가운데 큰 글자)
  function popup(x, y, text, big) {
    popups.push({ x, y, text, life: big ? 1.6 : 0.8, max: big ? 1.6 : 0.8, big });
  }

  function update(dt) {
    for (const p of sparks) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.97; p.vy *= 0.97;   // 점점 느려져요
      p.life -= dt;
    }
    sparks = sparks.filter(p => p.life > 0);

    for (const r of rings) { r.r += (r.big ? 220 : 150) * dt; r.life -= dt; }
    rings = rings.filter(r => r.life > 0);

    for (const t of popups) { t.y -= 30 * dt; t.life -= dt; }
    popups = popups.filter(t => t.life > 0);

    if (shake > 0) shake -= dt;
  }

  // 화면 흔들기: draw 맨 처음에 불러요
  function applyShake(ctx) {
    if (shake > 0) {
      const s = shake * 12;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
  }

  function draw(ctx) {
    // 충격파 고리
    for (const r of rings) {
      ctx.strokeStyle = hexA(COLOR.light, (r.life / r.max) * 0.8);
      ctx.lineWidth = r.big ? 3 : 2;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
      if (r.life > r.max - 0.08) glow(ctx, r.x, r.y, r.big ? 50 : 30, COLOR.light, 0.9);  // 터지는 순간 번쩍
    }

    // 불꽃 조각 (날아가는 방향으로 길쭉한 선)
    ctx.lineCap = 'round';
    for (const p of sparks) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.w;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 떠오르는 글자
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const t of popups) {
      ctx.globalAlpha = Math.min(1, (t.life / t.max) * 2);
      ctx.font = t.big
        ? '900 22px Orbitron, "Malgun Gothic", sans-serif'
        : 'bold 13px Orbitron, "Malgun Gothic", sans-serif';
      ctx.fillStyle = t.big ? '#ffffff' : COLOR.light;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  function clear() {
    sparks = []; rings = []; popups = [];
  }

  return { explode, chip, ring, popup, update, applyShake, draw, clear };
}
