// 키보드·조이스틱·점프 입력. 매 프레임 읽히는 값이라 React 상태가 아닌 모듈 단위 객체로 둔다.
export const controls = {
  keys: new Set<string>(),
  joy: { x: 0, y: 0 },
  jump: false,
  /** 슬라이딩 요청 (레이스 중) */
  slide: false,
  /** 차선 이동 요청: +1 안쪽(왼쪽), -1 바깥쪽(오른쪽). 한 번 쓰이면 0으로 돌아간다 */
  lane: 0,
  /** 사과를 먹어서 이동속도가 빨라지는 시각(ms, performance.now 기준) */
  speedUntil: 0,
};

export function resetControls() {
  controls.keys.clear();
  controls.joy = { x: 0, y: 0 };
  controls.jump = false;
  controls.slide = false;
  controls.lane = 0;
}

export interface BoardRow {
  id: number;
  name: string;
  kind: string;
  /** 달린 바퀴 수 (소수) */
  laps: number;
  /** 결승선을 지난 시간(초). 아직이면 null */
  time: number | null;
  you: boolean;
}

// 장면(3D)이 쓰고 DOM(미니맵·HUD)이 매 프레임/주기적으로 읽는 월드 상태.
export const world = {
  player: { x: 0, z: 0, heading: 0 },
  racers: [] as { x: number; z: number }[],
  shells: [] as { x: number; z: number }[],
  /** 내가 직접 조종하는 레이스 상태 */
  race: {
    active: false,
    x: 0,
    z: 0,
    /** 진행 방향 (단위 벡터) */
    dx: 1,
    dz: 0,
    y: 0,
    stamina: 1,
    /** 마지막으로 장애물에 부딪힌 시각 */
    hitAt: 0,
    lap: 1,
    time: 0,
    board: [] as BoardRow[],
  },
};

export function resetWorld() {
  world.racers = [];
  world.shells = [];
  world.race.active = false;
  world.race.board = [];
}
