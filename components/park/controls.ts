// 키보드·조이스틱·점프 입력. 매 프레임 읽히는 값이라 React 상태가 아닌 모듈 단위 객체로 둔다.
export const controls = {
  keys: new Set<string>(),
  joy: { x: 0, y: 0 },
  jump: false,
};

export function resetControls() {
  controls.keys.clear();
  controls.joy = { x: 0, y: 0 };
  controls.jump = false;
}

// 미니맵이 매 프레임 읽는 월드 상태. 3D 장면이 쓰고 미니맵(DOM)이 읽는다.
export const world = {
  player: { x: 0, z: 0, heading: 0 },
  racers: [] as { x: number; z: number }[],
  shells: [] as { x: number; z: number }[],
};

export function resetWorld() {
  world.racers = [];
  world.shells = [];
}
