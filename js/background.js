// =====================================================================
//  background.js — 우주 배경 (성운, 별, 행성)
// =====================================================================

function createBackground() {
  const nebula = makeNebula();
  let nebulaY = 0;

  // 별 3겹: 멀리 있는 별은 느리게, 가까운 별은 빠르게 (입체감)
  const STAR_COUNT = 140;           // 별 개수예요
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    const layer = i % 3;
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      size: [0.6, 1.0, 1.6][layer],
      speed: [12, 30, 70][layer],   // 별이 흘러가는 속도 (먼 별, 중간 별, 가까운 별)
      tw: Math.random() * 6,        // 반짝이는 타이밍을 별마다 다르게
    });
  }

  function update(dt) {
    nebulaY = (nebulaY + 8 * dt) % H;   // 성운이 아주 천천히 흘러가요
    for (const s of stars) {
      s.y += s.speed * dt;
      if (s.y > H) { s.y = 0; s.x = Math.random() * W; }
    }
  }

  function draw(ctx, time) {
    // 미리 그려 둔 성운 그림을 아래로 흘려요
    ctx.drawImage(nebula, 0, nebulaY - H, W, H * 2);

    // 멀리 떠 있는 행성 (빛을 받은 쪽은 밝고 반대쪽은 어둡게)
    const px = 390, py = 520 + Math.sin(time * 0.05) * 6, pr = 70;
    const pg = ctx.createRadialGradient(px - 30, py - 30, 5, px, py, pr);
    pg.addColorStop(0, COLOR.mid);
    pg.addColorStop(0.5, COLOR.deep);
    pg.addColorStop(1, COLOR.dark);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = hexA(COLOR.light, 0.25);
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(px, py, pr, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();  // 행성 테두리 빛
    ctx.globalAlpha = 1;

    // 별 (가까운 별은 빨리 지나가서 살짝 길쭉하게)
    for (const s of stars) {
      ctx.globalAlpha = 0.5 + Math.sin(time * 2 + s.tw) * 0.3;
      ctx.fillStyle = s.size > 1.2 ? '#ffffff' : COLOR.light;
      ctx.fillRect(s.x, s.y, s.size, s.size * (s.speed > 50 ? 2.5 : 1));
    }
    ctx.globalAlpha = 1;
  }

  return { update, draw };
}

// 성운(우주 구름)은 한 번만 그려 두고 계속 재사용해요 → 게임이 빨라져요
function makeNebula() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H * 2;
  const g = c.getContext('2d');
  g.fillStyle = COLOR.dark;
  g.fillRect(0, 0, c.width, c.height);

  const colors = [COLOR.deep, COLOR.mid, COLOR.deep, COLOR.light];
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 60 + Math.random() * 160;
    const color = colors[i % colors.length];
    const alpha = color === COLOR.light ? 0.05 : 0.18;
    // 위아래가 자연스럽게 이어지도록 위쪽 절반과 아래쪽 절반에 똑같이 그려요
    for (const oy of [0, H]) {
      const rg = g.createRadialGradient(x, y + oy, 0, x, y + oy, r);
      rg.addColorStop(0, hexA(color, alpha));
      rg.addColorStop(1, hexA(color, 0));
      g.fillStyle = rg;
      g.fillRect(x - r, y + oy - r, r * 2, r * 2);
    }
  }
  return c;
}
