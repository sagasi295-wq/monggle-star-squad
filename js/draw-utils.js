// =====================================================================
//  draw-utils.js — 그림 그릴 때 여러 곳에서 같이 쓰는 도우미 함수
// =====================================================================

// '#RRGGBB' 색에 투명도(a: 0~1)를 붙여 주는 도우미
//   예) hexA('#BEE3F8', 0.5) → 반투명한 연하늘색
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

// 빛나는 동그란 불빛 (엔진 불꽃, 적의 눈, 총알 등에 써요)
//   가운데는 하얗고 바깥으로 갈수록 color 색으로 흐려져요
function glow(ctx, x, y, r, color, a) {
  const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
  rg.addColorStop(0, hexA('#ffffff', a));
  rg.addColorStop(0.3, hexA(color, a * 0.8));
  rg.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
