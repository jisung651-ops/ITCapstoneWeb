// 셀럽 펫 데이터. /celeb(목록), /celeb/[slug](상세), 품종 백과 상세의 "이 품종과 함께하는 셀럽"에서 쓴다.
//
// 원칙
// - 사진 파일을 직접 올리지 않는다(저작권·초상권). 사진은 공식 인스타 게시물 임베드(instagramPosts)로만 보여준다.
// - 사실 정보(이름·품종)는 기사 출처(sources)가 있는 것만 적는다. 출처가 팬 커뮤니티 수준이면 confidence를 'low'로.
// - instagramPosts가 비어 있으면 상세 페이지는 공식 계정 링크 버튼만 보여준다.
//   게시물 URL은 "https://www.instagram.com/p/XXXX/" 형태 그대로 넣으면 된다.
// - ⚠️ instagram 핸들은 게시물을 고를 때 실제 계정인지 한 번씩 확인할 것(사칭 계정 주의).

import type { BreedSpecies } from './breeds';

export type CelebConfidence = 'high' | 'medium' | 'low';

export interface CelebSource {
  label: string;
  url: string;
}

export interface CelebPet {
  slug: string;
  petName: string;
  species: BreedSpecies;
  emoji: string;
  /** 화면에 그대로 보여줄 품종 표기 (믹스·미확인 포함) */
  breedLabel: string;
  /** 품종 백과(lib/breeds.ts)에 있는 품종만. 없으면 빈 배열 */
  breedSlugs: string[];
  celebName: string;
  /** 그룹명이나 직업 */
  celebRole: string;
  intro: string;
  /** 셀럽 본인 공식 인스타 핸들(@ 제외) */
  celebInstagram?: string;
  /** 반려동물 전용 인스타 핸들(@ 제외) */
  petInstagram?: string;
  /** 임베드할 공식 인스타 게시물 URL */
  instagramPosts: string[];
  sources: CelebSource[];
  confidence: CelebConfidence;
  /** 무지개다리를 건넌 아이 — 응원 대신 추억 배지로 표시 */
  inMemory?: boolean;
  /** 카드 배경색 */
  tint: string;
}

export const CELEB_DISCLAIMER =
  '공개된 기사와 공식 SNS를 바탕으로 정리한 비공식 팬 콘텐츠이며, 해당 인물·소속사와는 관련이 없어요. 사진은 공식 게시물을 그대로 불러와 보여드려요.';

export const CELEB_PETS: CelebPet[] = [
  {
    slug: 'jungkook-bam',
    petName: '밤',
    species: 'dog',
    emoji: '🖤',
    breedLabel: '도베르만',
    breedSlugs: [],
    celebName: '정국',
    celebRole: 'BTS',
    intro:
      '정국이 2024년 밤이를 위한 인스타그램 계정을 따로 열자 하루 만에 팔로워가 300만 명을 넘었어요. 귀와 꼬리를 자르지 않은 자연 그대로의 모습으로 팬들의 칭찬을 받았답니다.',
    petInstagram: 'bowwow_bam',
    instagramPosts: ['https://www.instagram.com/p/C5u2eqGL79u/', 'https://www.instagram.com/p/C5vU_MJL7r6/'],
    sources: [
      { label: 'W코리아', url: 'https://www.wkorea.com/2024/04/14/%ec%a0%95%ea%b5%ad%ec%9d%98-%ec%83%88%eb%a1%9c%ec%9a%b4-%ec%9d%b8%ec%8a%a4%ed%83%80%ea%b7%b8%eb%9e%a8-%ea%b3%84%ec%a0%95/' },
      { label: '스포츠경향', url: 'https://sports.khan.co.kr/article/202404150645003' },
    ],
    confidence: 'high',
    tint: '#ECE6F2',
  },
  {
    slug: 'taeyeon-zero',
    petName: '제로',
    species: 'dog',
    emoji: '🩶',
    breedLabel: '푸들 (실버)',
    breedSlugs: ['poodle'],
    celebName: '태연',
    celebRole: '소녀시대',
    intro:
      '2017년생 실버 푸들 제로는 전용 계정 팔로워가 수십만 명인 인플루언서견이에요. 태연과 함께 보그 영상에 출연했고, 반려견 교육 채널에서 조언을 구하는 모습도 화제가 됐어요.',
    celebInstagram: 'taeyeon_ss',
    petInstagram: 'zero.taeyeon',
    instagramPosts: ['https://www.instagram.com/p/Cqb9Yf7JScC/', 'https://www.instagram.com/p/C0T3W9MLwOF/'],
    sources: [
      { label: '스포츠경향', url: 'https://sports.khan.co.kr/article/202108271429013' },
      { label: '보그 코리아', url: 'https://www.vogue.co.kr/?p=369808' },
      { label: 'SBS Star', url: 'https://sbsstar.net/article/N1005941282/girls-generation-taeyeon-shares-how-her-dog-zero-helped-her-through-tough-times' },
    ],
    confidence: 'high',
    tint: '#EEF0F3',
  },
  {
    slug: 'rose-hank',
    petName: '행크',
    species: 'dog',
    emoji: '🤎',
    breedLabel: '믹스견 (유기견 출신)',
    breedSlugs: [],
    celebName: '로제',
    celebRole: '블랙핑크',
    intro:
      '행크는 강릉의 유기동물 보호소에서 로제에게 입양됐어요. 입양 후 석 달 가까이 치료를 받고 건강해졌고, 지금은 전용 인스타그램 계정도 있답니다. “사지 말고 입양하세요”의 대표 사례예요.',
    celebInstagram: 'roses_are_rosie',
    petInstagram: 'hank_says_hank',
    instagramPosts: ['https://www.instagram.com/p/DUzsYwej-g8/', 'https://www.instagram.com/p/C6lkG95uXKI/'],
    sources: [
      { label: '보그 코리아', url: 'https://www.vogue.co.kr/2023/11/28/%eb%a1%9c%ec%a0%9c%ec%99%80-%ed%96%89%ed%81%ac%ec%9d%98-%ec%88%9c%ea%b0%84%eb%93%a4/' },
      { label: '하퍼스 바자', url: 'https://www.harpersbazaar.co.kr/article/1859760' },
      { label: '세계일보', url: 'https://www.segye.com/newsView/20201211511827' },
    ],
    confidence: 'high',
    tint: '#F5EBE3',
  },
  {
    slug: 'v-yeontan',
    petName: '연탄이',
    species: 'dog',
    emoji: '🐻',
    breedLabel: '포메라니안',
    breedSlugs: ['pomeranian'],
    celebName: '뷔',
    celebRole: 'BTS',
    intro:
      '2017년부터 뷔와 함께한 연탄이는 솔로 앨범 표지와 음악방송 무대에도 함께 올랐던 “세계에서 가장 유명한 강아지”였어요. 2024년 12월 무지개다리를 건넜어요.',
    celebInstagram: 'thv',
    instagramPosts: ['https://www.instagram.com/p/CXLB_e8LPGU/'],
    sources: [
      { label: '얼루어 코리아', url: 'https://www.allurekorea.com/?p=218563' },
      { label: '시대', url: 'https://www.sidae.com/article/2024120308404786581' },
    ],
    confidence: 'high',
    inMemory: true,
    tint: '#EFE9E4',
  },
  {
    slug: 'jennie-kuma',
    petName: '쿠마',
    species: 'dog',
    emoji: '🧸',
    breedLabel: '포메라니안',
    breedSlugs: ['pomeranian'],
    celebName: '제니',
    celebRole: '블랙핑크',
    intro:
      '일본어로 “곰”이라는 뜻의 이름처럼 처음 왔을 때 곰을 닮았던 쿠마. 보그 화보에 함께 등장했고, 제니의 데뷔 후 첫 단독 예능에도 같이 출연했어요.',
    celebInstagram: 'jennierubyjane',
    instagramPosts: ['https://www.instagram.com/p/BmvOXC4nc7T/'],
    sources: [
      { label: 'OSEN', url: 'https://www.osen.co.kr/article/G1112112950' },
      { label: '보그 코리아', url: 'https://www.vogue.co.kr/2020/04/21/%EC%A0%9C%EB%8B%88%EC%99%80-%EC%BF%A0%EB%A7%88/' },
    ],
    confidence: 'high',
    tint: '#F7EADF',
  },
  {
    slug: 'lisa-cats',
    petName: '레오·루카·릴리·루이 외',
    species: 'cat',
    emoji: '🐈',
    breedLabel: '스코티시 폴드·랙돌·브리티시 숏헤어',
    breedSlugs: ['scottish-fold', 'ragdoll', 'british-shorthair'],
    celebName: '리사',
    celebRole: '블랙핑크',
    intro:
      '레오, 루카, 릴리, 루이처럼 모두 “L”로 시작하는 이름이라 “L 패밀리”라고 불려요. 리사가 따로 연 L 패밀리 계정은 일주일 만에 팔로워 100만 명을 넘었어요.',
    celebInstagram: 'lalalalisa_m',
    petInstagram: 'lalala_lfamily',
    instagramPosts: ['https://www.instagram.com/p/DD6k4qiy6At/', 'https://www.instagram.com/p/C-Xbdm6P4Zk/'],
    sources: [
      { label: '에스콰이어 코리아', url: 'https://www.esquirekorea.co.kr/article/45985' },
      { label: '품종 정보(팬 사이트)', url: 'https://pictures-of-cats.org/how-many-cats-does-lisa-have.html' },
      { label: 'allkpop', url: 'https://www.allkpop.com/article/2018/07/k-pop-idols-who-are-making-their-pets-insta-famous' },
    ],
    confidence: 'medium',
    tint: '#F3EDF5',
  },
  {
    slug: 'jisoo-dalgom',
    petName: '달곰이',
    species: 'dog',
    emoji: '🍯',
    breedLabel: '말티즈',
    breedSlugs: ['maltese'],
    celebName: '지수',
    celebRole: '블랙핑크',
    intro: '같은 그룹 멤버 제니가 방송에서 “지수 언니는 말티즈 달곰이를 키운다”고 소개했어요.',
    celebInstagram: 'sooyaaa__',
    instagramPosts: ['https://www.instagram.com/p/DPaTkpvCaTK/'],
    sources: [{ label: '위키트리', url: 'https://www.wikitree.co.kr/articles/856893' }],
    confidence: 'high',
    tint: '#FBF1E4',
  },
  {
    slug: 'parkseojun-simba',
    petName: '심바',
    species: 'dog',
    emoji: '☁️',
    breedLabel: '비숑 프리제',
    breedSlugs: ['bichon-frise'],
    celebName: '박서준',
    celebRole: '배우',
    intro: '박서준이 인스타그램으로 종종 일상을 공유하는 비숑 프리제예요. 솜사탕 같은 털이 매력이에요.',
    celebInstagram: 'bn_sj2013',
    instagramPosts: ['https://www.instagram.com/p/CI5o9XVHUEO/'],
    sources: [
      { label: '인사이트', url: 'https://www.insight.co.kr/news/272453' },
      { label: '얼루어 코리아', url: 'https://www.allurekorea.com/?p=125730' },
    ],
    confidence: 'high',
    tint: '#F4F1EC',
  },
  {
    slug: 'baekhyun-mongryong',
    petName: '몽룡이',
    species: 'dog',
    emoji: '🍑',
    breedLabel: '웰시코기',
    breedSlugs: ['welsh-corgi'],
    celebName: '백현',
    celebRole: 'EXO',
    intro: '백현의 브이로그에 등장해 짧은 다리와 통통한 엉덩이로 팬들을 사로잡은 웰시코기예요.',
    celebInstagram: 'baekhyunee_exo',
    instagramPosts: ['https://www.instagram.com/p/24uPMDBiIZ/'],
    sources: [{ label: '인사이트', url: 'https://www.insight.co.kr/news/272453' }],
    confidence: 'high',
    tint: '#FBEBDD',
  },
  {
    slug: 'gdragon-ai-joa',
    petName: '아이·조아',
    species: 'cat',
    emoji: '😻',
    breedLabel: '품종 미확인',
    breedSlugs: [],
    celebName: '지드래곤',
    celebRole: '가수',
    intro: '두 고양이의 이름을 이어 부르면 “아이 좋아”가 돼요. 지드래곤은 고양이 사진에 “아이조아😻”라는 한마디만 남기기도 했어요.',
    celebInstagram: 'xxxibgdrgn',
    instagramPosts: ['https://www.instagram.com/p/Crat8JaP6ef/'],
    sources: [{ label: '에스콰이어 코리아', url: 'https://www.esquirekorea.co.kr/article/45985' }],
    confidence: 'high',
    tint: '#F1EAE2',
  },
  {
    slug: 'underworld-chilbok-chunbong',
    petName: '칠복이·춘봉이',
    species: 'cat',
    emoji: '🐱',
    breedLabel: '품종 미확인',
    breedSlugs: [],
    celebName: '언더월드',
    celebRole: '유튜버',
    intro:
      '코미디언 송하빈과 박지연이 운영하는 유튜브 채널 “언더월드”의 고양이들이에요. 고양이와 코미디를 합친 “고미디” 영상으로 구독자 100만 명을 넘겼어요. 칠복이는 2026년 봄 닭뼈를 먹고 장염을 앓았지만 다시 사료 한 그릇을 비울 만큼 회복했어요.',
    celebInstagram: 'under_world_b1',
    instagramPosts: ['https://www.instagram.com/p/DUzYC8iE0HE/', 'https://www.instagram.com/p/DWYilStkyBj/'],
    sources: [
      { label: '뉴시스', url: 'https://www.newsis.com/view/NISX20241126_0002972573' },
      { label: '에스콰이어 코리아', url: 'https://www.esquirekorea.co.kr/article/1869565' },
      { label: '인사이트', url: 'https://www.insight.co.kr/news/547063' },
    ],
    confidence: 'high',
    tint: '#EAE7E1',
  },
];

export function celebBySlug(slug: string) {
  return CELEB_PETS.find((c) => c.slug === slug);
}

export function celebsByBreed(breedSlug: string) {
  return CELEB_PETS.filter((c) => c.breedSlugs.includes(breedSlug));
}

export function instagramProfileHref(handle: string) {
  return `https://www.instagram.com/${handle}/`;
}

/** 게시물 URL → 임베드 iframe 주소. 인스타 게시물(/p/, /reel/) 형식이 아니면 null */
export function instagramEmbedSrc(postUrl: string) {
  const m = postUrl.match(/^https:\/\/www\.instagram\.com\/(p|reel)\/([A-Za-z0-9_-]+)/);
  return m ? `https://www.instagram.com/${m[1]}/${m[2]}/embed/` : null;
}
