// =====================================================================
//  ships.js — 전투기, 적, 총알, 아이템 그림
//  (모양만 그려요. 움직임과 충돌은 game.js 에서 계산해요)
// =====================================================================

// ---------------------------------------------------------------------
//  내 전투기 "몽글 1호": 금속 느낌의 날렵한 전투기
// ---------------------------------------------------------------------
function drawPlayer(ctx, p, time) {
  if (!p.alive) return;
  if (p.inv > 0 && Math.floor(time * 12) % 2 === 0) return;   // 무적일 때 깜빡여요

  ctx.save();
  ctx.translate(p.x, p.y);

  // 엔진 불꽃 (흔들흔들)
  const fl = 1 + Math.sin(time * 40) * 0.15 + Math.random() * 0.1;
  glow(ctx, -6, 22, 12 * fl, COLOR.mid, 0.9);
  glow(ctx, 6, 22, 12 * fl, COLOR.mid, 0.9);
  ctx.fillStyle = hexA(COLOR.light, 0.8);
  ctx.beginPath(); ctx.ellipse(-6, 24, 2.5, 7 * fl, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6, 24, 2.5, 7 * fl, 0, 0, Math.PI * 2); ctx.fill();

  // 좌우로 움직일 때 살짝 좁아져서 기울어진 것처럼 보여요
  ctx.scale(1 - Math.abs(p.tilt) * 0.25, 1);

  // 날개 (가운데가 밝은 금속 그라데이션)
  let lg = ctx.createLinearGradient(-26, 0, 26, 0);
  lg.addColorStop(0, COLOR.dark);
  lg.addColorStop(0.35 + p.tilt * 0.3, COLOR.mid);
  lg.addColorStop(0.5, COLOR.light);
  lg.addColorStop(0.65 + p.tilt * 0.3, COLOR.mid);
  lg.addColorStop(1, COLOR.dark);
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(26, 10); ctx.lineTo(25, 16); ctx.lineTo(9, 14);
  ctx.lineTo(9, 20); ctx.lineTo(-9, 20); ctx.lineTo(-9, 14);
  ctx.lineTo(-25, 16); ctx.lineTo(-26, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = hexA(COLOR.dark, 0.9);
  ctx.lineWidth = 1;
  ctx.stroke();

  // 날개 끝 표시등
  ctx.fillStyle = COLOR.light;
  ctx.fillRect(23, 10, 2, 5);
  ctx.fillRect(-25, 10, 2, 5);

  // 몸통
  lg = ctx.createLinearGradient(-8, 0, 8, 0);
  lg.addColorStop(0, COLOR.deep);
  lg.addColorStop(0.45, COLOR.light);
  lg.addColorStop(1, COLOR.deep);
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.quadraticCurveTo(8, -12, 8, 4);
  ctx.lineTo(7, 20); ctx.lineTo(-7, 20); ctx.lineTo(-8, 4);
  ctx.quadraticCurveTo(-8, -12, 0, -28);
  ctx.fill();
  ctx.strokeStyle = COLOR.dark;
  ctx.stroke();

  // 몸통 패널 선 (금속판 이음새)
  ctx.strokeStyle = hexA(COLOR.dark, 0.6);
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(6, 6); ctx.moveTo(-6, 13); ctx.lineTo(6, 13); ctx.stroke();

  // 조종석 유리 (반짝이는 하이라이트 포함)
  lg = ctx.createLinearGradient(0, -20, 0, 0);
  lg.addColorStop(0, COLOR.mid);
  lg.addColorStop(1, COLOR.dark);
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.ellipse(0, -9, 3.8, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(-1.2, -12, 1, 3, 0, 0, Math.PI * 2); ctx.fill();

  ctx.restore();

  // 보호막: 전투기를 감싸는 빛나는 방울
  if (p.shield) {
    const pulse = 1 + Math.sin(time * 6) * 0.05;
    const sg = ctx.createRadialGradient(p.x, p.y, 18, p.x, p.y, 34 * pulse);
    sg.addColorStop(0, hexA(COLOR.mid, 0));
    sg.addColorStop(0.8, hexA(COLOR.mid, 0.25));
    sg.addColorStop(1, hexA(COLOR.light, 0.7));
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(p.x, p.y, 34 * pulse, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------------------------------------------------------------------
//  적 3종류
//   warden(워든)  : 맨 윗줄. 육각형 장갑 지휘선, 여러 번 맞아야 부서져요
//   stinger(스팅어): 가운데 두 줄. 곤충 날개 전투정
//   drone(드론)   : 맨 아랫줄. 고리 달린 둥근 정찰기
// ---------------------------------------------------------------------
function drawEnemy(ctx, e, time) {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(e.angle);
  const eyeOn = Math.sin(time * 3 + e.blink) > -0.9;   // 눈이 가끔 깜빡여요
  const flap = Math.sin(time * 8 + e.blink) * 0.15;     // 날개 퍼덕임

  if (e.type === 'warden') drawWarden(ctx, e, eyeOn);
  else if (e.type === 'stinger') drawStinger(ctx, eyeOn, flap);
  else drawDrone(ctx, eyeOn);

  // 맞았을 때 하얗게 번쩍
  if (e.flash > 0) glow(ctx, 0, 0, 24, '#ffffff', 0.9);
  ctx.restore();
}

function drawWarden(ctx, e, eyeOn) {
  // 육각형 몸체
  const lg = ctx.createLinearGradient(-18, -16, 18, 16);
  lg.addColorStop(0, COLOR.mid);
  lg.addColorStop(0.5, COLOR.deep);
  lg.addColorStop(1, COLOR.dark);
  ctx.fillStyle = lg;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + i * Math.PI / 3;
    const rx = 18 * Math.cos(a), ry = 15 * Math.sin(a);
    if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = hexA(COLOR.light, 0.5);
  ctx.lineWidth = 1;
  ctx.stroke();

  // 양쪽 포신
  ctx.fillStyle = COLOR.dark;
  ctx.fillRect(-14, 8, 4, 9); ctx.fillRect(10, 8, 4, 9);
  ctx.fillStyle = COLOR.mid;
  ctx.fillRect(-14, 15, 4, 2); ctx.fillRect(10, 15, 4, 2);

  // 장갑판 선
  ctx.strokeStyle = hexA(COLOR.dark, 0.8);
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-8, 0); ctx.moveTo(8, 0); ctx.lineTo(18, 0); ctx.stroke();

  // 가운데 빛나는 눈
  ctx.fillStyle = COLOR.dark;
  ctx.beginPath(); ctx.ellipse(0, 2, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (eyeOn) glow(ctx, 0, 2, 10, COLOR.light, 0.95);

  // 한 번 맞은 워든은 금 간 자국이 보여요
  if (e.hp < WARDEN_HP) {
    ctx.strokeStyle = hexA(COLOR.light, 0.8);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-12, -8); ctx.lineTo(-6, -3); ctx.lineTo(-9, 3);
    ctx.moveTo(8, -10); ctx.lineTo(12, -4);
    ctx.stroke();
  }
}

function drawStinger(ctx, eyeOn, flap) {
  // 양쪽 날개 (반투명, 퍼덕퍼덕)
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.rotate(flap);
    const wg = ctx.createLinearGradient(0, 0, 20, 0);
    wg.addColorStop(0, hexA(COLOR.light, 0.7));
    wg.addColorStop(1, hexA(COLOR.mid, 0.15));
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(3, -4);
    ctx.quadraticCurveTo(22, -16, 20, 2);
    ctx.quadraticCurveTo(12, 6, 3, 4);
    ctx.fill();
    ctx.strokeStyle = hexA(COLOR.light, 0.6);
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  }

  // 몸통 (마디 두 개)
  const bg = ctx.createLinearGradient(-7, 0, 7, 0);
  bg.addColorStop(0, COLOR.dark);
  bg.addColorStop(0.5, COLOR.mid);
  bg.addColorStop(1, COLOR.dark);
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.ellipse(0, -4, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 9, 4.5, 6, 0, 0, Math.PI * 2); ctx.fill();

  // 집게 (앞으로 뻗은 턱)
  ctx.strokeStyle = COLOR.deep;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-3, 13); ctx.quadraticCurveTo(-6, 18, -2, 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(3, 13); ctx.quadraticCurveTo(6, 18, 2, 20); ctx.stroke();

  // 두 눈
  if (eyeOn) {
    glow(ctx, -3, 1, 5, COLOR.light, 0.95);
    glow(ctx, 3, 1, 5, COLOR.light, 0.95);
  }
}

function drawDrone(ctx, eyeOn) {
  // 뒤쪽 고리
  ctx.strokeStyle = hexA(COLOR.light, 0.55);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 5, 0, 0, Math.PI * 2); ctx.stroke();

  // 둥근 몸체 (빛 받은 금속 구슬)
  const sg = ctx.createRadialGradient(-4, -5, 1, 0, 0, 12);
  sg.addColorStop(0, COLOR.light);
  sg.addColorStop(0.4, COLOR.mid);
  sg.addColorStop(1, COLOR.dark);
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();

  // 고리 앞쪽 (구슬 앞을 지나가는 부분)
  ctx.strokeStyle = hexA(COLOR.light, 0.8);
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 5, 0, 0.1, Math.PI - 0.1); ctx.stroke();

  // 아래를 보는 렌즈
  ctx.fillStyle = COLOR.dark;
  ctx.beginPath(); ctx.arc(0, 4, 4, 0, Math.PI * 2); ctx.fill();
  if (eyeOn) glow(ctx, 0, 4, 6, COLOR.light, 0.9);
}

// ---------------------------------------------------------------------
//  총알
// ---------------------------------------------------------------------
function drawBullets(ctx, bullets, enemyBullets) {
  // 내 레이저: 하얀 심 + 파란 빛
  for (const b of bullets) {
    ctx.fillStyle = hexA(COLOR.mid, 0.35);
    ctx.fillRect(b.x - 4, b.y - 12, 8, 24);
    ctx.fillStyle = COLOR.light;
    ctx.fillRect(b.x - 1.5, b.y - 11, 3, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(b.x - 0.6, b.y - 10, 1.2, 20);
  }
  // 적 총알: 빛나는 에너지 구슬
  for (const b of enemyBullets) {
    glow(ctx, b.x, b.y, 9, COLOR.mid, 0.9);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(b.x, b.y, 2.2, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------------------------------------------------------------------
//  파워업 캡슐 (T = 쌍발 레이저, S = 보호막)
// ---------------------------------------------------------------------
function drawItem(ctx, it) {
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(Math.sin(it.t * 3) * 0.3);   // 살랑살랑 흔들려요
  glow(ctx, 0, 0, 22, COLOR.mid, 0.6);

  // 알약 모양 캡슐
  const cg = ctx.createLinearGradient(0, -9, 0, 9);
  cg.addColorStop(0, COLOR.light);
  cg.addColorStop(0.5, COLOR.mid);
  cg.addColorStop(1, COLOR.deep);
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(-9, -9);
  ctx.lineTo(9, -9);
  ctx.arc(9, 0, 9, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(-9, 9);
  ctx.arc(-9, 0, 9, Math.PI / 2, Math.PI * 1.5);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.stroke();

  // 글자 T 또는 S
  ctx.fillStyle = COLOR.dark;
  ctx.font = '900 12px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(it.type === 'twin' ? 'T' : 'S', 0, 1);
  ctx.restore();
}
