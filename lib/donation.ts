// 분수 "동전 던지기" 후원 설정. 아직 결제 연동 전이라 비어 있으면 안내 문구만 보여 준다.
//
// 실제 연결 방법:
// - qrImageUrl: 내 결제(송금) QR 이미지를 public/ 아래에 넣고 경로를 적는다. 예) '/donation/qr.png'
// - linkTemplate: 금액을 넣을 수 있는 송금 링크가 있으면 {amount} 자리표시자로 적는다.
//   예) 'https://toss.me/아이디/{amount}'
export const DONATION = {
  qrImageUrl: '',
  linkTemplate: '',
  note: '후원은 자율이며, 모인 금액은 사이트 운영비로 사용돼요. 던지는 동전은 화면 속 연출이고 결제는 일어나지 않아요.',
};

export const DONATION_MIN = 100;
export const DONATION_MAX = 10000;
export const DONATION_STEP = 100;

export function donationLink(amount: number) {
  return DONATION.linkTemplate ? DONATION.linkTemplate.replace('{amount}', String(amount)) : '';
}
