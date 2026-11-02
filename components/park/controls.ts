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
