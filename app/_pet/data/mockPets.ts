import { PetProfileData, GalleryPhoto, TreatItem, GuestbookEntry } from '../types';

export const INITIAL_PETS: PetProfileData[] = [
  {
    id: 'bori',
    name: '보리 (Bori)',
    species: 'dog',
    breed: '폼피츠 (Pomeranian Mix)',
    gender: '남아',
    age: '2살 4개월',
    birthdate: '2024년 5월 12일',
    weight: '4.3kg',
    mbti: 'ENFP 멍멍이',
    quote: '“세상에서 산책이랑 달콤한 찐고구마가 제일 좋아 멍!”',
    bio: '뽀송뽀송한 하얀 털과 언제나 반달눈으로 웃는 우리 집 활력소 보리예요! 현관문 소리만 나면 꼬리가 프로펠러처럼 돌아가고, 가족들이 피곤할 때 조용히 다가와 무릎에 턱을 괴어주는 착한 천사견이랍니다.',
    guardianNote: '눈 마주치면 헤헤 웃는 모습에 하루 피로가 사르르 녹아내려요. 건강하게 오래오래 함께하자 보리야!',
    avatarUrl: '/images/bori/avatar.jpg',
    bannerUrl: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?q=80&w=1400&auto=format&fit=crop',
    tags: ['#미소천사', '#고구마킬러', '#산책중독', '#무릎강아지', '#호기심대장'],
    likes: [
      '달콤한 찐고구마 말랭이',
      '새 풀 냄새 가득한 올림픽공원 산책',
      '바스락 소리 나는 오리 인형',
      '배 긁어주기 (긁어주면 다리 톡톡 침)'
    ],
    dislikes: [
      '비 오는 날 (산책 못 나가서 우울함)',
      '우르릉거리는 진공청소기',
      '병원 선생님 앞에서의 체온 재기',
      '발톱 깎는 기계 소리'
    ],
    happiness: 92,
    totalTreatsReceived: 148,
  },
  {
    id: 'munji',
    name: '먼지 (Munji)',
    species: 'cat',
    breed: '브리티시 숏헤어 (British Shorthair)',
    gender: '여아',
    age: '3살 1개월',
    birthdate: '2023년 8월 24일',
    weight: '4.8kg',
    mbti: 'INTP 냥냥이',
    quote: '“새 택배 상자가 오면 그곳이 바로 나의 궁전이다냥.”',
    bio: '회색빛 몽실몽실한 털과 호박색 보석 눈동자를 가진 도도한 공주님 먼지예요. 겉보기엔 쿨하지만, 밤이 되면 슬그머니 이불 속으로 파고들어 골골송을 불러주는 츤데레 매력의 소유자랍니다.',
    guardianNote: '상자 속에서 동그랗게 몸을 말고 잘 때의 찹쌀떡 같은 옆태가 집사의 최애 포인트예요.',
    avatarUrl: '/images/munji/eat.jpg',
    bannerUrl: '/images/munji/banner2.jpg',
    tags: ['#식빵굽기달인', '#참치츄르러버', '#골골송장인', '#상자집착러', '#새벽우다다'],
    likes: [
      '가다랑어포 참치 츄르',
      '창가 햇살 명당에서 낮잠',
      '갓 배송 온 깨끗한 골판지 상자',
      '턱 밑 부드럽게 긁어주기'
    ],
    dislikes: [
      '따뜻한 물 목욕 (물에 젖으면 억울해짐)',
      '헤어드라이기 바람 소리',
      '배 만지는 손길 (5초 넘으면 냥펀치 경고)',
      '갑자기 큰 소리로 부르는 것'
    ],
    happiness: 88,
    totalTreatsReceived: 182,
  }
];

export const TREAT_MENU: Record<string, TreatItem[]> = {
  dog: [
    {
      id: 'bone_biscuit',
      name: '바삭 뼈다귀 비스킷',
      emoji: '🦴',
      description: '고소하고 바삭바삭한 칼슘 만점 뼈다귀 쿠키!',
      happinessBonus: 8,
      soundType: 'pop',
      thankYouMessages: [
        '와아! 꼬리가 저절로 살랑살랑 흔들려요! 멍멍 🦴',
        '바삭바삭 소리까지 맛있다 멍! 랜선 집사님 사랑해요!',
        '한 입에 쏙! 오늘 하루 중 제일 행복하다 멍!'
      ]
    },
    {
      id: 'sweet_potato',
      name: '달콤 촉촉 꿀고구마',
      emoji: '🍠',
      description: '보리가 자다가도 벌떡 일어나는 최애 특식!',
      happinessBonus: 15,
      soundType: 'sparkle',
      thankYouMessages: [
        '헉! 꿀고구마다!! 눈물 찔끔 날 정도로 감동이다 멍! 🍠✨',
        '옴뇸뇸! 달콤함 폭발! 랜선 이모 삼촌 복 많이 받으세요!',
        '입가에 노란 고구마 묻히고 헤헤 웃는 중! 최고다 멍!'
      ]
    },
    {
      id: 'cheese_cube',
      name: '댕댕 락토프리 치즈큐브',
      emoji: '🧀',
      description: '진한 풍미와 부드러운 식감의 영양 간식',
      happinessBonus: 12,
      soundType: 'chime',
      thankYouMessages: [
        '치즈 냄새 맡고 얌전히 엎드려 기다렸어요! 🧀',
        '말랑말랑 짭조름 치즈 덕분에 행복지수 급상승! 멍멍!',
        '코 킁킁! 너무 맛있어서 눈이 땡그래졌어요!'
      ]
    },
    {
      id: 'beef_jerky',
      name: '국내산 한우 안심 육포',
      emoji: '🥩',
      description: '단백질 가득! 쫄깃쫄깃 명품 수제 간식',
      happinessBonus: 20,
      soundType: 'sparkle',
      thankYouMessages: [
        '고기고기 대잔치! 두 손으로 꼬옥 쥐고 씹는 중 🥩🐾',
        '세상에 한우 육포라니! 오늘 제 생일인가요?! 멍!',
        '기분 좋아서 제자리에서 뱅글뱅글 춤췄어요!'
      ]
    }
  ],
  cat: [
    {
      id: 'churu_tuna',
      name: '마법의 참치 츄르',
      emoji: '🐟',
      description: '냥이들의 소울푸드! 짜먹는 꿀맛 간식',
      happinessBonus: 15,
      soundType: 'sparkle',
      thankYouMessages: [
        '골골골골... 참치 츄르는 거부할 수 없다냥! 🐟💕',
        '혓바닥 낼름낼름! 랜선 집사님은 역시 뭘 좀 아신다냥!',
        '포장지까지 다 핥아먹을 뻔했다냥! 감동의 눈물!'
      ]
    },
    {
      id: 'catnip_ball',
      name: '유기농 캣닢 캔디볼',
      emoji: '🌿',
      description: '기분 업! 스트레스 해소 1등 공신',
      happinessBonus: 10,
      soundType: 'pop',
      thankYouMessages: [
        '냥냥! 볼에 슥슥 비비며 뒹굴뒹굴 신선놀음 중이다냥 🌿',
        '몸이 나른나른 행복해진다냥~ 골골송 볼륨 최대로!',
        '기분 좋아져서 허공에 꾹꾹이 시전 중이다냥!'
      ]
    },
    {
      id: 'salmon_treat',
      name: '동결건조 북극 연어 트릿',
      emoji: '🍣',
      description: '오메가3 듬뿍! 결이 살아있는 바삭 큐브',
      happinessBonus: 18,
      soundType: 'chime',
      thankYouMessages: [
        '바삭바삭! 비린내 없이 고소한 연어의 풍미라냥! 🍣',
        '앞발로 콕 찍어서 소중하게 아껴먹었다냥!',
        '랜선 집사에게 뺨 부비부비 특급 애교를 하사한다냥!'
      ]
    },
    {
      id: 'canned_feast',
      name: '프리미엄 닭가슴살 캔',
      emoji: '🥫',
      description: '육즙 가득! 촉촉하게 즐기는 따뜻한 만찬',
      happinessBonus: 22,
      soundType: 'sparkle',
      thankYouMessages: [
        '캔 뚜껑 딸깍 소리부터 심장이 뛰었다냥! 최고다냥! 🥫',
        '코 박고 순식간에 완뽕! 배가 빵빵해졌다냥~',
        '오늘의 은혜는 꿈속에서 쥐돌이 잡아서 갚겠다냥!'
      ]
    }
  ]
};

export const INITIAL_GALLERY: GalleryPhoto[] = [
  // Bori (Dog - 폼피츠)
  {
    id: 'bori_1',
    petId: 'bori',
    title: '봄바람 맞으며 신나는 꽃길 산책',
    imageUrl: '/images/bori/walk.jpg',
    category: '산책',
    date: '2026.04.18',
    caption: '동네 공원에 꽃이 활짝 피어 신나게 달렸어요. 바람에 새하얀 귀와 풍성한 털이 펄럭이는 게 토끼 같다고 지나가시던 분들이 다 웃으셨답니다.',
    likesCount: 124,
    location: '올림픽공원 잔디마당'
  },
  {
    id: 'bori_2',
    petId: 'bori',
    title: '고구마 기다릴 때만 발휘되는 초집중력',
    imageUrl: '/images/bori/snack.jpg',
    category: '먹방',
    date: '2026.04.22',
    caption: '“기다려!” 소리에 까만 코를 킁킁거리며 반짝이는 눈으로 간식을 응시하는 중이에요. 눈망울이 너무 촉촉해서 안 줄 수가 없어요.',
    likesCount: 215,
    location: '거실 식탁 앞'
  },
  {
    id: 'bori_3',
    petId: 'bori',
    title: '햇살 드는 러그 위에서 녹아내린 인절미',
    imageUrl: '/images/bori/nap.jpg',
    category: '낮잠',
    date: '2026.04.29',
    caption: '오후 2시, 햇살이 가장 따뜻한 시간. 하얀 솜뭉치처럼 똬리를 틀고 쿨쿨 자다가 가끔 꼬리만 살랑여요.',
    likesCount: 168,
    location: '남향 베란다 옆'
  },
  {
    id: 'bori_4',
    petId: 'bori',
    title: '새하얀 털 뽐내며 찍은 정면 증멍사진',
    imageUrl: '/images/bori/portrait.jpg',
    category: '인생샷',
    date: '2026.05.02',
    caption: '카메라 렌즈를 정면으로 바라보며 의젓하게 포즈를 취해준 보리! 쫑긋한 귀와 새하얀 털이 돋보이는 견생샷이에요.',
    likesCount: 289,
    location: '홈스튜디오'
  },
  {
    id: 'bori_5',
    petId: 'bori',
    title: '목욕 후 털 뽕냥해진 보리의 솜사탕 모먼트',
    imageUrl: '/images/bori/bath.jpg',
    category: '애교',
    date: '2026.05.10',
    caption: '개운하게 목욕하고 빗질까지 끝낸 직후! 털이 두 배로 풍성해져서 민들레 홀씨처럼 퐁퐁 날아갈 것 같아요.',
    likesCount: 197,
    location: '욕실 앞 폭신 러그'
  },
  {
    id: 'bori_6',
    petId: 'bori',
    title: '“간식 먹을까?” 말에 갸우뚱 심쿵 반응',
    imageUrl: '/images/bori/avatar.jpg',
    category: '산책',
    date: '2026.05.18',
    caption: '산책 준비하다 말고 간식 봉지 소리에 귀를 쫑긋 세우고 갸우뚱거리는 보리. 까만 콩 3개(눈, 눈, 코)가 콕콕 박혀서 심쿵 그 자체예요.',
    likesCount: 142,
    location: '올림픽공원 숲길'
  },

  // Munji (Cat)
  {
    id: 'munji_1',
    petId: 'munji',
    title: '신선한 택배 박스 검수 중인 먼지 회장님',
    imageUrl: '/images/munji/box.jpg',
    category: '인생샷',
    date: '2026.04.15',
    caption: '아무리 비싼 캣타워를 사줘도 역시 공짜 택배 박스가 최고라는 먼지. 호박색 눈을 반짝이며 박스 안에 자리를 잡았습니다.',
    likesCount: 231,
    location: '현관 앞 명당 박스'
  },
  {
    id: 'munji_2',
    petId: 'munji',
    title: '완벽한 둥근 모양! 회색 식빵 굽기 성공',
    imageUrl: '/images/munji/sleep.jpg',
    category: '낮잠',
    date: '2026.04.25',
    caption: '앞발을 안으로 쏙 숨기고 정갈하게 굽는 중인 회색 찹쌀떡. 몽실몽실한 털과 동그란 얼굴이 킬링포인트!',
    likesCount: 184,
    location: '집사 컴퓨터 키보드 옆'
  },
  {
    id: 'munji_3',
    petId: 'munji',
    title: '창밖 참새 레이더 가동! 호기심 폭발',
    imageUrl: '/images/munji/chatter.jpg',
    category: '애교',
    date: '2026.05.04',
    caption: '창밖에 날아온 참새들을 보고 귀를 쫑긋 세웠어요! 동그란 눈이 평소보다 두 배는 더 커진 귀여운 순간이에요.',
    likesCount: 204,
    location: '거실 통창 해먹'
  },
  {
    id: 'munji_4',
    petId: 'munji',
    title: '나른한 오후의 평화로운 휴식',
    imageUrl: '/images/munji/eat.jpg',
    category: '먹방',
    date: '2026.05.12',
    caption: '통통한 볼살을 자랑하며 꿀 같은 휴식을 취하는 먼지. 이 순간만큼은 세상 다 가진 표정으로 집사에게 골골송을 불러줍니다.',
    likesCount: 312,
    location: '주방 아일랜드'
  }
];

export const INITIAL_GUESTBOOK: GuestbookEntry[] = [
  {
    id: 'gb_1',
    petId: 'bori',
    author: '민트초코단',
    avatarPaw: '🐾',
    message: '보리 웃는 사진 보고 월요병이 싹 치료됐어요 ㅠㅠ 건강하게 고구마 매일매일 먹으렴!!',
    date: '10분 전',
    treatSent: '달콤 촉촉 꿀고구마',
    likes: 18
  },
  {
    id: 'gb_2',
    petId: 'bori',
    author: '포메사랑',
    avatarPaw: '🐶',
    message: '하얀 솜사탕 그 자체... 털관리 비법이 궁금할 정도로 뽀송하네요! 랜선 이모가 하트 백만개 누르고 가요~',
    date: '1시간 전',
    treatSent: '바삭 뼈다귀 비스킷',
    likes: 24
  },
  {
    id: 'gb_3',
    petId: 'munji',
    author: '상자마스터',
    avatarPaw: '📦',
    message: '먼지야 우리 집에 있는 박스 다 가져다주고 싶다! 콧구멍 킁킁하는 모습도 올려주세요 집사님 ㅠㅠ',
    date: '30분 전',
    treatSent: '마법의 참치 츄르',
    likes: 15
  },
  {
    id: 'gb_4',
    petId: 'munji',
    author: '골골송애호가',
    avatarPaw: '🐱',
    message: '회색 털에 호박색 눈동자 조합 진짜 미쳤어요... 먼지 공주님 랜선 조공 바칩니다!',
    date: '2시간 전',
    treatSent: '프리미엄 닭가슴살 캔',
    likes: 29
  }
];
