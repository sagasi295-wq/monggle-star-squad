// =====================================================================
//  ui.js — 화면 조각들 (React 컴포넌트)
//  점수판, 시작 화면, 일시정지 화면, 게임 오버 화면, 터치 버튼
//
//  h(태그, 속성, 내용...) 는 React.createElement 를 짧게 쓴 거예요.
//   예) h('div', { className: 'big' }, 'GAME OVER')
//       → <div class="big">GAME OVER</div>
// =====================================================================

const h = React.createElement;

// 목숨 아이콘 (작은 전투기 모양)
function LifeIcon() {
  return h('svg', { width: 14, height: 14, viewBox: '0 0 20 20' },
    h('path', {
      d: 'M10 1 L13 9 L19 12 L19 14 L13 13 L12 18 L8 18 L7 13 L1 14 L1 12 L7 9 Z',
      fill: COLOR.light, stroke: COLOR.mid, strokeWidth: 1,
    })
  );
}

// 숫자를 6자리로 맞춰요 (800 → 000800)
const pad6 = (n) => String(n).padStart(6, '0');

// 위쪽 점수판
function Hud({ hud }) {
  const lives = [];
  for (let i = 0; i < Math.max(0, hud.lives); i++) lives.push(h(LifeIcon, { key: i }));

  return h('div', { className: 'hud' },
    h('div', { className: 'block' },
      h('span', { className: 'label num' }, 'SCORE'),
      h('span', { className: 'value num' }, pad6(hud.score))
    ),
    h('div', { className: 'block center' },
      h('span', { className: 'label num' }, 'HIGH SCORE'),
      h('span', { className: 'value num' }, pad6(hud.high))
    ),
    h('div', { className: 'block right' },
      h('span', { className: 'label num' }, 'STAGE ' + hud.stage),
      h('div', { className: 'lives' }, lives)
    )
  );
}

// 시작 화면
function TitleScreen({ high, onStart }) {
  return h('div', { className: 'overlay', onPointerDown: onStart },
    h('div', { className: 'title-en' }, 'MONGGLE', h('br'), 'STAR SQUAD'),
    h('div', { className: 'title-ko' }, '몽글 별빛 대작전'),
    h('div', { className: 'story' },
      '정체불명의 함대가 은하 경계선에 나타났어요.', h('br'),
      '전투기 ', h('b', null, '몽글 1호'), '를 타고 막아 주세요!'
    ),
    h('div', { className: 'press' }, '스페이스바를 눌러 시작'),
    h('div', { className: 'help' },
      '← → 이동 · 스페이스 발사 · P 일시정지', h('br'),
      'T 캡슐 = 쌍발 레이저 · S 캡슐 = 보호막', h('br'),
      '스마트폰은 아래 버튼을 사용해요'
    ),
    h('div', { className: 'help num' }, 'HIGH SCORE ' + high)
  );
}

// 일시정지 화면
function PauseScreen({ onResume }) {
  return h('div', { className: 'overlay', onPointerDown: onResume },
    h('div', { className: 'big' }, 'PAUSED'),
    h('div', { className: 'title-ko' }, '일시정지'),
    h('div', { className: 'press' }, '화면을 누르거나 P 키를 눌러 계속하기')
  );
}

// 게임 오버 화면
function GameOverScreen({ result, onStart }) {
  const isRecord = result.score > 0 && result.score >= result.high;
  return h('div', { className: 'overlay', onPointerDown: onStart },
    h('div', { className: 'big' }, 'GAME OVER'),
    h('div', { className: 'result' }, '최종 점수 ', h('b', { className: 'num' }, result.score)),
    isRecord && h('div', { className: 'new-record' }, '★ 새 최고 기록! ★'),
    h('div', { className: 'result' }, '최고 점수 ', h('span', { className: 'num' }, result.high)),
    h('div', { className: 'press' }, '스페이스바를 눌러 다시 하기')
  );
}

// 오른쪽 아래 작은 버튼 (멈춤, 소리)
function SmallButton({ label, onClick }) {
  return h('button', {
    className: 'small-btn',
    onPointerDown: (e) => e.stopPropagation(),   // 아래 화면(시작 화면 등)이 같이 눌리지 않게
    onClick: (e) => { onClick(); e.currentTarget.blur(); },   // 스페이스바가 버튼을 다시 누르지 않게
  }, label);
}

// 아래 터치 버튼 (누르고 있는 동안 계속 작동해요)
function TouchButton({ label, className, onChange }) {
  const [on, setOn] = React.useState(false);
  const set = (v) => (e) => { e.preventDefault(); setOn(v); onChange(v); };
  return h('button', {
    className: (className || '') + (on ? ' on' : ''),
    onPointerDown: set(true),
    onPointerUp: set(false),
    onPointerLeave: set(false),
    onPointerCancel: set(false),
    onContextMenu: (e) => e.preventDefault(),
  }, label);
}
