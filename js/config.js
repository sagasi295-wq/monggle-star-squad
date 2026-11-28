// =====================================================================
//  config.js — 게임 설정 숫자 모음
//  ▼▼▼ 여기 숫자들을 바꿔서 게임을 내 마음대로 바꿔 볼 수 있어요 ▼▼▼
//  (바꾼 뒤 저장하고 브라우저에서 새로고침(F5) 하면 바로 적용돼요)
// =====================================================================

// ----- 내 전투기 -----
const START_LIVES        = 3;     // 처음 목숨 개수예요
const MAX_LIVES          = 5;     // 목숨은 최대 이만큼까지만 늘어나요
const PLAYER_SPEED       = 270;   // 내 전투기가 좌우로 움직이는 속도예요
const BULLET_SPEED       = 620;   // 내 레이저가 위로 날아가는 속도예요
const FIRE_DELAY         = 0.26;  // 레이저 사이 간격(초). 작을수록 연사가 빨라져요
const MAX_MY_BULLETS     = 3;     // 화면에 동시에 있을 수 있는 내 레이저 개수예요
const INVINCIBLE_TIME    = 2.0;   // 맞은 뒤 잠깐 무적인 시간(초)이에요

// ----- 적 -----
const ENEMY_ROWS         = 4;     // 적 대열의 줄 수예요
const ENEMY_COLS         = 8;     // 적 대열의 한 줄당 대수예요
const SWAY_SPEED         = 0.9;   // 대열이 좌우로 흔들리는 빠르기예요
const SWAY_WIDTH         = 38;    // 대열이 좌우로 흔들리는 폭이에요
const DIVE_SPEED         = 155;   // 적이 아래로 돌진하는 기본 속도예요
const DIVE_INTERVAL      = 2.2;   // 적이 돌진하러 나오는 간격(초). 작을수록 자주 나와요
const ENEMY_BULLET_SPEED = 230;   // 적 총알 속도예요
const ENEMY_FIRE_CHANCE  = 0.9;   // 돌진 중인 적이 1초에 총을 쏠 확률(0~1)이에요
const WARDEN_HP          = 2;     // 맨 윗줄 지휘선(워든)을 부수려면 몇 번 맞혀야 하는지예요
const STAGE_SPEED_UP     = 0.15;  // 스테이지가 오를 때마다 적이 빨라지는 비율 (0.15 = 15%)

// ----- 점수 -----
const SCORE_FORMATION    = 100;   // 대열에 있는 적을 맞혔을 때 점수예요
const SCORE_DIVING       = 200;   // 돌진 중인 적을 맞혔을 때 점수예요
const STAGE_CLEAR_BONUS  = 500;   // 스테이지를 깨면 (스테이지 번호 × 이 점수)를 더 줘요
const EXTRA_LIFE_SCORE   = 10000; // 이 점수마다 목숨이 1개 늘어요

// ----- 아이템 -----
const POWERUP_CHANCE     = 0.12;  // 적을 부쉈을 때 아이템이 떨어질 확률(0~1)이에요
const TWIN_TIME          = 8;     // 쌍발 레이저(T 아이템)가 유지되는 시간(초)이에요

// ----- 색 템플릿 (캔버스 그림에 쓰는 색. css/style.css 의 색과 같아요) -----
const COLOR = {
  light: '#BEE3F8',
  mid:   '#3A86BE',
  deep:  '#0F4C75',
  dark:  '#1B262C',
};

// ----- 바꾸지 않는 게 좋은 값들 -----
const W = 480;   // 게임 화면 가로 크기
const H = 640;   // 게임 화면 세로 크기
