// =====================================================================
//  game.js — 게임 규칙 (움직임, 충돌, 점수, 스테이지)
//  캔버스에 1초에 약 60번 "계산(update) → 그리기(draw)"를 되풀이해요.
//
//  createGame(canvas, 알림함수들) 을 부르면 게임 하나가 만들어져요.
//   - onHud(점수정보)   : 점수/목숨/스테이지가 바뀌면 화면(React)에 알려요
//   - onGameOver(결과)  : 게임 오버가 되면 알려요
//   - onPause(true/false): 일시정지 상태가 바뀌면 알려요
// =====================================================================

function createGame(canvas, { onHud, onGameOver, onPause }) {
  const ctx = canvas.getContext('2d');

  // 고해상도 화면(레티나 등)에서도 선명하게 보이도록 해요
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;

  const background = createBackground();
  const fx = createEffects();
  const keys = { left: false, right: false, fire: false };   // 지금 눌린 버튼

  // 게임의 모든 상태를 g 안에 모아 둬요
  const g = {
    mode: 'title',        // 'title' 시작 화면, 'play' 게임 중, 'over' 게임 오버
    paused: false,
    score: 0,
    high: loadHighScore(),
    lives: START_LIVES,
    stage: 1,
    time: 0,              // 흐른 시간(초)
    banner: 0,            // "STAGE 1" 글자를 보여 줄 남은 시간
    nextLife: EXTRA_LIFE_SCORE,
    diveTimer: 0,
    player: {
      x: W / 2, y: H - 80, r: 18,
      cool: 0,            // 다음 발사까지 남은 시간
      inv: 0,             // 무적 남은 시간
      alive: true, respawn: 0,
      tilt: 0,            // 기울기 (그림용)
      twin: 0,            // 쌍발 레이저 남은 시간
      shield: false,      // 보호막이 있는지
    },
    bullets: [],          // 내 레이저
    enemyBullets: [],     // 적 총알
    enemies: [],
    items: [],            // 떨어지는 파워업 캡슐
  };

  // 스테이지가 오를수록 적이 빨라지는 배율 (1스테이지 = 1배)
  const speedRate = () => 1 + (g.stage - 1) * STAGE_SPEED_UP;

  // ------------------------------------------------------------------
  //  화면(React)에 알리기
  // ------------------------------------------------------------------
  let lastHud = '';
  function pushHud() {
    const hud = { score: g.score, high: g.high, lives: g.lives, stage: g.stage };
    const s = JSON.stringify(hud);
    if (s !== lastHud) { lastHud = s; onHud(hud); }   // 바뀌었을 때만 알려요
  }

  // ------------------------------------------------------------------
  //  게임 시작 / 스테이지 만들기
  // ------------------------------------------------------------------
  function start() {
    g.score = 0;
    g.lives = START_LIVES;
    g.stage = 1;
    g.nextLife = EXTRA_LIFE_SCORE;
    g.paused = false;
    Object.assign(g.player, { x: W / 2, alive: true, inv: INVINCIBLE_TIME, twin: 0, shield: false, tilt: 0 });
    fx.clear();
    keys.fire = false;     // 시작하자마자 총알이 나가지 않게 해요
    g.mode = 'play';
    makeStage();
    pushHud();
  }

  function makeStage() {
    g.enemies = [];
    g.bullets = [];
    g.enemyBullets = [];
    g.items = [];
    g.diveTimer = DIVE_INTERVAL;
    g.banner = 2;
    audio.stage();

    const gapX = 48, gapY = 46;     // 적 사이 간격이에요
    const startX = W / 2 - (ENEMY_COLS - 1) * gapX / 2;
    for (let row = 0; row < ENEMY_ROWS; row++) {
      for (let col = 0; col < ENEMY_COLS; col++) {
        const homeX = startX + col * gapX;
        const homeY = 100 + row * gapY;
        g.enemies.push({
          homeX, homeY,                                   // 대열 속 내 자리
          x: homeX + (col - ENEMY_COLS / 2) * 30,          // 처음엔 화면 위에서
          y: -40 - row * 40,                               //   날아 들어와요
          r: 16,
          type: row === 0 ? 'warden' : row < 3 ? 'stinger' : 'drone',   // 줄마다 종류가 달라요
          hp: row === 0 ? WARDEN_HP : 1,                   // 체력
          flash: 0,                                        // 맞았을 때 번쩍이는 시간
          mode: 'return',          // 'formation' 대열, 'dive' 돌진, 'return' 복귀
          t: 0, dir: 1, sx: 0,     // 돌진 곡선 계산용
          angle: 0, px: 0, py: 0,  // 날아가는 방향으로 몸을 돌리기 위한 값
          blink: Math.random() * 6,
        });
      }
    }
  }

  // 대열이 좌우로 흔들릴 때, 지금 이 적의 자리
  function formationPos(e) {
    return { x: e.homeX + Math.sin(g.time * SWAY_SPEED) * SWAY_WIDTH, y: e.homeY };
  }

  // ------------------------------------------------------------------
  //  점수 · 목숨 · 아이템
  // ------------------------------------------------------------------
  function addScore(v) {
    g.score += v;
    if (g.score > g.high) { g.high = g.score; saveHighScore(g.high); }
    // 일정 점수마다 목숨 +1
    while (g.score >= g.nextLife) {
      g.nextLife += EXTRA_LIFE_SCORE;
      if (g.lives < MAX_LIVES) {
        g.lives++;
        fx.popup(W / 2, H / 2 - 40, '목숨 +1', true);
        audio.life();
      }
    }
    pushHud();
  }

  function hitPlayer() {
    const p = g.player;
    // 보호막이 있으면 한 번은 막아 줘요
    if (p.shield) {
      p.shield = false;
      p.inv = 1.0;
      fx.ring(p.x, p.y, 26);
      fx.popup(p.x, p.y - 30, '보호막!');
      audio.tick();
      vibrate(60);
      return;
    }
    g.lives--;
    p.alive = false;
    p.respawn = 1.6;          // 다시 나타나기까지 기다리는 시간(초)
    p.twin = 0;
    fx.explode(p.x, p.y, true);
    audio.hurt();
    vibrate([120, 60, 200]);  // 스마트폰이 "부르르" 떨려요
    pushHud();
  }

  // 적이 부서진 자리에서 가끔 아이템이 떨어져요
  function maybeDropItem(x, y) {
    if (Math.random() < POWERUP_CHANCE) {
      g.items.push({ x, y, type: Math.random() < 0.5 ? 'twin' : 'shield', t: 0 });
    }
  }

  function setPaused(v) {
    if (g.mode !== 'play') return;
    g.paused = v;
    keys.left = keys.right = keys.fire = false;
    onPause(v);
  }

  // ------------------------------------------------------------------
  //  update: 매 순간 위치와 충돌을 계산해요 (dt = 지난번부터 흐른 초)
  // ------------------------------------------------------------------
  function update(dt) {
    if (g.paused) return;      // 일시정지 중이면 아무것도 움직이지 않아요
    g.time += dt;
    background.update(dt);
    fx.update(dt);

    if (g.mode !== 'play') return;
    if (g.banner > 0) g.banner -= dt;

    updatePlayer(dt);
    if (g.mode !== 'play') return;   // 방금 게임 오버가 됐을 수 있어요
    updateBullets(dt);
    updateItems(dt);
    updateEnemies(dt);
    checkHits();

    // 적을 모두 없애면 클리어 보너스 + 다음 스테이지
    if (g.enemies.length === 0 && g.player.alive) {
      const bonus = STAGE_CLEAR_BONUS * g.stage;
      fx.popup(W / 2, H / 2 - 10, 'CLEAR BONUS +' + bonus, true);
      addScore(bonus);
      g.stage++;
      makeStage();
      pushHud();
    }
  }

  function updatePlayer(dt) {
    const p = g.player;
    if (!p.alive) {
      // 맞은 뒤 잠깐 기다렸다가 다시 나타나요
      p.respawn -= dt;
      if (p.respawn <= 0) {
        if (g.lives <= 0) {               // 목숨이 0이면 게임 오버
          g.mode = 'over';
          saveHighScore(g.high);
          onGameOver({ score: g.score, high: g.high });
          return;
        }
        Object.assign(p, { alive: true, x: W / 2, inv: INVINCIBLE_TIME, tilt: 0 });
        g.enemyBullets = [];
      }
      return;
    }

    // 좌우 이동
    let move = 0;
    if (keys.left) move -= 1;
    if (keys.right) move += 1;
    p.x += move * PLAYER_SPEED * dt;
    p.x = Math.max(24, Math.min(W - 24, p.x));
    p.tilt += (move * 0.35 - p.tilt) * Math.min(1, dt * 10);   // 움직이는 쪽으로 살짝 기울어요

    p.cool -= dt;
    if (p.inv > 0) p.inv -= dt;
    if (p.twin > 0) p.twin -= dt;

    // 발사
    const twin = p.twin > 0;
    const maxBullets = twin ? MAX_MY_BULLETS * 2 : MAX_MY_BULLETS;
    if (keys.fire && p.cool <= 0 && g.bullets.length < maxBullets) {
      if (twin) {   // 쌍발 레이저: 양쪽 날개에서 두 발씩 나가요
        g.bullets.push({ x: p.x - 11, y: p.y - 14 });
        g.bullets.push({ x: p.x + 11, y: p.y - 14 });
      } else {
        g.bullets.push({ x: p.x, y: p.y - 26 });
      }
      p.cool = FIRE_DELAY;
      audio.shoot();
    }
  }

  function updateBullets(dt) {
    for (const b of g.bullets) b.y -= BULLET_SPEED * dt;
    g.bullets = g.bullets.filter(b => b.y > -20);
    for (const b of g.enemyBullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
    g.enemyBullets = g.enemyBullets.filter(b => b.y < H + 20 && b.x > -20 && b.x < W + 20);
  }

  // 아이템 캡슐: 천천히 떨어지고, 내 전투기에 닿으면 획득
  function updateItems(dt) {
    const p = g.player;
    for (const it of g.items) {
      it.t += dt;
      it.y += 90 * dt;           // 떨어지는 속도예요
      if (p.alive && Math.hypot(it.x - p.x, it.y - p.y) < 26) {
        it.dead = true;
        if (it.type === 'twin') { p.twin = TWIN_TIME; fx.popup(p.x, p.y - 34, '쌍발 레이저!'); }
        else { p.shield = true; fx.popup(p.x, p.y - 34, '보호막 장착!'); }
        audio.item();
      }
    }
    g.items = g.items.filter(it => it.y < H + 20 && !it.dead);
  }

  function updateEnemies(dt) {
    const k = speedRate();
    const p = g.player;

    // 가끔 대열에서 한 대씩 돌진시켜요 (스테이지가 오를수록 더 자주)
    g.diveTimer -= dt;
    if (g.diveTimer <= 0) {
      g.diveTimer = (DIVE_INTERVAL / k) * (0.6 + Math.random() * 0.8);
      const ready = g.enemies.filter(e => e.mode === 'formation');
      if (ready.length) {
        const e = ready[Math.floor(Math.random() * ready.length)];
        e.mode = 'dive';
        e.t = 0;
        e.sx = e.x;
        e.dir = e.x < W / 2 ? 1 : -1;   // 왼쪽 적은 오른쪽으로 휘어 돌아요
      }
    }

    for (const e of g.enemies) {
      e.px = e.x; e.py = e.y;
      if (e.flash > 0) e.flash -= dt;

      if (e.mode === 'formation') {
        const fp = formationPos(e);
        e.x = fp.x; e.y = fp.y;
      } else if (e.mode === 'dive') {
        // 곡선 돌진: 아래로 내려가며 물결 모양으로 좌우로 휘어요
        e.t += dt;
        e.y += DIVE_SPEED * k * dt;
        e.x = e.sx + Math.sin(e.t * 2.2) * 120 * e.dir;
        e.x = Math.max(e.r, Math.min(W - e.r, e.x));

        // 돌진 중에 가끔 내 쪽으로 총을 쏴요
        if (p.alive && e.y < H - 170 && Math.random() < ENEMY_FIRE_CHANCE * dt) {
          const dx = p.x - e.x, dy = p.y - e.y;
          const len = Math.hypot(dx, dy) || 1;
          const sp = ENEMY_BULLET_SPEED * Math.min(k, 1.8);
          g.enemyBullets.push({
            x: e.x, y: e.y + 14,
            vx: dx / len * sp * 0.5,
            vy: Math.abs(dy / len) * sp * 0.6 + sp * 0.5,
          });
        }
        // 화면 아래로 빠지면 위에서 다시 나타나 대열로 돌아가요
        if (e.y > H + 30) { e.y = -30; e.x = e.homeX; e.mode = 'return'; }
      } else {
        // 자기 자리로 부드럽게 날아가요
        const fp = formationPos(e);
        const dx = fp.x - e.x, dy = fp.y - e.y;
        const dist = Math.hypot(dx, dy);
        const sp = 200 * k * dt;
        if (dist <= sp) { e.mode = 'formation'; e.x = fp.x; e.y = fp.y; }
        else { e.x += dx / dist * sp; e.y += dy / dist * sp; }
      }

      // 날아가는 방향으로 몸을 돌려요 (대열에서는 정면을 봐요)
      let target = 0;
      if (e.mode !== 'formation') {
        const vx = e.x - e.px, vy = e.y - e.py;
        if (Math.hypot(vx, vy) > 0.3) target = -Math.atan2(vx, vy);
      }
      let diff = target - e.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      e.angle += diff * Math.min(1, dt * 8);
    }
  }

  // 충돌 검사
  function checkHits() {
    const p = g.player;

    // 내 레이저 ↔ 적
    for (const b of g.bullets) {
      for (const e of g.enemies) {
        if (e.dead || Math.abs(b.x - e.x) >= e.r + 3 || Math.abs(b.y - e.y) >= e.r + 10) continue;
        b.dead = true;
        e.hp--;
        if (e.hp > 0) {
          // 아직 안 부서졌어요: 하얗게 번쩍이고 불꽃만 조금 튀어요
          e.flash = 0.12;
          fx.chip(b.x, e.y + 10);
          audio.tick();
        } else {
          e.dead = true;
          const pts = e.mode === 'dive' ? SCORE_DIVING : SCORE_FORMATION;
          addScore(pts);
          fx.popup(e.x, e.y - 10, '+' + pts);
          fx.explode(e.x, e.y, false);
          maybeDropItem(e.x, e.y);
          audio.pop();
        }
        break;
      }
    }
    g.enemies = g.enemies.filter(e => !e.dead);
    g.bullets = g.bullets.filter(b => !b.dead);

    // 적 · 적 총알 ↔ 나 (무적일 때는 안 맞아요)
    if (!p.alive || p.inv > 0) return;
    for (const b of g.enemyBullets) {
      if (Math.hypot(b.x - p.x, b.y - p.y) < p.r - 4) {
        b.dead = true;
        hitPlayer();
        break;
      }
    }
    g.enemyBullets = g.enemyBullets.filter(b => !b.dead);
    if (!p.alive || p.inv > 0) return;
    for (const e of g.enemies) {
      if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r - 8) {
        e.dead = true;
        fx.explode(e.x, e.y, false);
        hitPlayer();
        break;
      }
    }
    g.enemies = g.enemies.filter(e => !e.dead);
  }

  // ------------------------------------------------------------------
  //  draw: 지금 상태를 화면에 그려요
  // ------------------------------------------------------------------
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fx.applyShake(ctx);
    background.draw(ctx, g.time);

    if (g.mode !== 'title') {
      for (const e of g.enemies) drawEnemy(ctx, e, g.time);
      for (const it of g.items) drawItem(ctx, it);
      drawPlayer(ctx, g.player, g.time);
      drawBullets(ctx, g.bullets, g.enemyBullets);
      drawPowerTimer();
    }
    fx.draw(ctx);
    if (g.mode === 'play' && g.banner > 0) drawStageBanner();
  }

  // "STAGE 2" 큰 글자
  function drawStageBanner() {
    ctx.globalAlpha = Math.min(1, g.banner);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 34px Orbitron, sans-serif';
    ctx.fillStyle = COLOR.light;
    ctx.fillText('STAGE ' + g.stage, W / 2, H / 2 + 40);
    ctx.globalAlpha = 1;
  }

  // 쌍발 레이저 남은 시간 막대 (화면 왼쪽 아래)
  function drawPowerTimer() {
    const p = g.player;
    if (p.twin <= 0) return;
    ctx.fillStyle = hexA(COLOR.dark, 0.7);
    ctx.fillRect(12, H - 22, 104, 10);
    ctx.fillStyle = COLOR.mid;
    ctx.fillRect(14, H - 20, 100 * (p.twin / TWIN_TIME), 6);
    ctx.fillStyle = COLOR.light;
    ctx.font = 'bold 10px Orbitron, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('TWIN LASER', 12, H - 25);
  }

  // ------------------------------------------------------------------
  //  게임 반복 (update → draw 를 계속 되풀이)
  // ------------------------------------------------------------------
  let last = performance.now();
  let raf = 0;
  function loop(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.05) dt = 0.05;     // 창을 잠깐 내려 두었다 와도 순간이동하지 않게 해요
    update(dt);
    draw();
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
  pushHud();

  // 바깥(React 화면)에서 쓸 수 있는 것들
  return {
    keys,
    start,
    setPaused,
    get mode() { return g.mode; },
    get paused() { return g.paused; },
    stop() { cancelAnimationFrame(raf); },
    _state: g,   // 테스트용 (게임 상태를 들여다볼 때)
  };
}
