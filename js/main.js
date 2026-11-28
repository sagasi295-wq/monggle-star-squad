// =====================================================================
//  main.js — 앱 전체 조립 (React)
//  게임 엔진(game.js)과 화면 조각(ui.js)을 연결하고, 키보드를 받아요.
// =====================================================================

function App() {
  const { useState, useEffect, useRef } = React;
  const canvasRef = useRef(null);
  const gameRef = useRef(null);

  const [screen, setScreen] = useState('title');   // 'title' | 'play' | 'over'
  const [hud, setHud] = useState({ score: 0, high: loadHighScore(), lives: START_LIVES, stage: 1 });
  const [result, setResult] = useState({ score: 0, high: 0 });
  const [soundOn, setSoundOn] = useState(audio.on);
  const [paused, setPaused] = useState(false);
  const [size, setSize] = useState(360);

  // ----- 창 크기에 맞춰 게임 화면 크기 정하기 -----
  useEffect(() => {
    const fit = () => {
      const w = Math.min(window.innerWidth - 16, (window.innerHeight - 100) * 0.75, 540);
      setSize(Math.max(240, w));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  // ----- 게임 엔진은 처음 한 번만 만들어요 -----
  useEffect(() => {
    const game = createGame(canvasRef.current, {
      onHud: (hudInfo) => setHud(hudInfo),
      onGameOver: (r) => { setResult(r); setScreen('over'); },
      onPause: (v) => setPaused(v),
    });
    gameRef.current = game;
    window.__game = game;   // 테스트용

    // 다른 탭으로 가거나 폰 화면이 꺼지면 자동으로 일시정지
    const onHide = () => { if (document.hidden) game.setPaused(true); };
    document.addEventListener('visibilitychange', onHide);
    return () => { game.stop(); document.removeEventListener('visibilitychange', onHide); };
  }, []);

  // ----- 버튼이 하는 일들 -----
  function startGame() {
    audio.init();
    const game = gameRef.current;
    if (game && game.mode !== 'play') {
      game.start();
      setScreen('play');
    }
  }

  function togglePause() {
    const game = gameRef.current;
    if (game && game.mode === 'play') game.setPaused(!game.paused);
  }

  function toggleSound() {
    audio.init();
    setSoundOn(audio.toggle());
  }

  // 터치 버튼: 누르면 true, 떼면 false
  const touch = (name) => (pressed) => {
    audio.init();
    const game = gameRef.current;
    if (!game) return;
    if (name === 'fire' && pressed) {
      if (game.mode !== 'play') { startGame(); return; }        // 시작 / 다시 하기
      if (game.paused) { game.setPaused(false); return; }      // 계속하기
    }
    if (game.paused) return;
    game.keys[name] = pressed;
  };

  // ----- 키보드 -----
  useEffect(() => {
    const down = (e) => {
      const game = gameRef.current;
      if (!game) return;
      audio.init();
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();

      // P 또는 Esc: 일시정지 / 계속하기
      if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) { togglePause(); return; }

      // 일시정지 중에는 스페이스로 계속하기만 돼요
      if (game.paused) {
        if (e.code === 'Space' && !e.repeat) game.setPaused(false);
        return;
      }

      if (e.code === 'ArrowLeft') game.keys.left = true;
      if (e.code === 'ArrowRight') game.keys.right = true;
      if (e.code === 'Space') {
        if (game.mode !== 'play') { if (!e.repeat) startGame(); }
        else game.keys.fire = true;
      }
    };
    const up = (e) => {
      const game = gameRef.current;
      if (!game) return;
      if (e.code === 'ArrowLeft') game.keys.left = false;
      if (e.code === 'ArrowRight') game.keys.right = false;
      if (e.code === 'Space') game.keys.fire = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // ----- 화면 배치 -----
  return h('div', { className: 'app' },
    h('div', { className: 'screen', style: { width: size } },
      h('canvas', { ref: canvasRef }),
      screen === 'play' && h(Hud, { hud }),
      screen === 'title' && h(TitleScreen, { high: hud.high, onStart: startGame }),
      screen === 'over' && h(GameOverScreen, { result, onStart: startGame }),
      screen === 'play' && paused && h(PauseScreen, { onResume: togglePause }),
      h('div', { className: 'corner-btns' },
        screen === 'play' && h(SmallButton, { label: paused ? '▶ 계속' : '⏸ 멈춤', onClick: togglePause }),
        h(SmallButton, { label: soundOn ? '🔊 소리 켜짐' : '🔇 소리 꺼짐', onClick: toggleSound })
      )
    ),
    h('div', { className: 'touch', style: { width: size } },
      h(TouchButton, { label: '◀', onChange: touch('left') }),
      h(TouchButton, { label: 'FIRE', className: 'fire', onChange: touch('fire') }),
      h(TouchButton, { label: '▶', onChange: touch('right') })
    )
  );
}

// 앱을 화면(#root)에 붙여요
ReactDOM.createRoot(document.getElementById('root')).render(h(App));
