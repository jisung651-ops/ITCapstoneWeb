import type { Metadata } from 'next';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: '개인정보 처리방침',
  description: `${SITE_NAME}이 수집하는 개인정보 항목과 이용 목적, 보관 기간, 이용자의 권리를 안내합니다.`,
  alternates: { canonical: '/privacy' },
};

const CONTACT_EMAIL = 'plmn0987@dongyang.ac.kr';
const EFFECTIVE_DATE = '2026년 10월 26일';

interface Clause {
  heading: string;
  paragraphs?: string[];
  items?: string[];
}

/** 계정(로그인·업로드·방명록) 기능이 열렸을 때만 해당되는 조항 */
const ACCOUNT_CLAUSES: Clause[] = [
  {
    heading: '수집하는 개인정보 항목',
    paragraphs: ['회원가입 없이도 정보글은 읽을 수 있으며, 아래 항목은 해당 기능을 이용할 때만 수집됩니다.'],
    items: [
      '소셜 로그인 시: 카카오 또는 구글 계정에서 제공하는 이메일, 프로필 이름 (서비스 내 표시용 닉네임으로 저장)',
      '반려동물 등록 시: 이용자가 직접 입력한 반려동물 이름, 종류, 품종, 성별, 생일, 체중, 소개글 등',
      '사진 업로드 시: 업로드한 이미지 파일',
      '방명록 작성 시: 작성자 표시 이름과 메시지 내용',
      '쇼핑 링크 클릭 시: 검색어와 유입 위치 (IP 주소나 계정 정보는 함께 저장하지 않습니다)',
    ],
  },
  {
    heading: '개인정보의 이용 목적',
    items: [
      '로그인 및 본인 소유 콘텐츠(반려동물 프로필, 사진, 방명록) 관리',
      '간식·쓰담쓰담·방명록 알림 제공',
      '주간 랭킹과 챌린지 등 커뮤니티 기능 운영',
      '어떤 상품 정보가 도움이 되는지 파악하기 위한 통계 (개인을 식별하지 않는 형태)',
    ],
  },
  {
    heading: '보관 기간',
    paragraphs: [
      '수집한 개인정보는 이용자가 직접 삭제하거나 탈퇴를 요청할 때까지 보관합니다. 반려동물 프로필이나 사진을 삭제하면 해당 기록은 데이터베이스에서 제거됩니다.',
      '탈퇴를 원하시면 아래 문의처로 연락해 주세요. 요청을 받으면 계정과 연결된 정보를 지체 없이 파기합니다.',
    ],
  },
  {
    heading: '제3자 제공 및 처리 위탁',
    paragraphs: ['이 사이트는 개인정보를 판매하지 않습니다. 서비스 운영을 위해 아래 업체의 기능을 이용합니다.'],
    items: [
      'Supabase: 계정 인증, 데이터베이스 및 업로드 파일 보관 (인프라 위탁)',
      '카카오·구글: 소셜 로그인 인증 처리',
      '쿠팡: 쇼핑 링크 클릭 시 해당 사이트로 이동하며, 이동 이후의 정보 처리는 쿠팡의 방침을 따릅니다',
    ],
  },
  {
    heading: '쿠키 및 브라우저 저장소',
    paragraphs: [
      '로그인 상태를 유지하기 위해 인증 쿠키를 사용합니다. 또한 광고 시청 보상의 하루 횟수를 제한하기 위해 브라우저 저장소에 시청 횟수를 기록합니다. 이 값은 이용자의 기기에만 저장되며 서버로 전송되지 않습니다.',
      '브라우저 설정에서 쿠키를 차단할 수 있으나, 이 경우 로그인이 필요한 기능은 이용할 수 없습니다.',
    ],
  },
  {
    heading: '이용자의 권리',
    paragraphs: [
      '이용자는 언제든지 자신의 개인정보를 열람·수정·삭제할 수 있습니다. 반려동물 프로필과 사진, 닉네임은 로그인 후 직접 수정하거나 삭제할 수 있으며, 계정 자체의 삭제나 그 밖의 요청은 아래 문의처로 연락해 주시면 처리해 드립니다.',
    ],
  },
  {
    heading: '만 14세 미만 아동',
    paragraphs: [
      '이 사이트는 만 14세 미만 아동의 가입을 받지 않습니다. 만 14세 미만 아동의 정보가 수집된 사실을 알게 되면 즉시 삭제합니다.',
    ],
  },
];

/** 계정 기능이 아직 열리지 않았을 때의 조항 */
const READ_ONLY_CLAUSES: Clause[] = [
  {
    heading: '수집하는 개인정보 항목',
    paragraphs: [
      '현재 이 사이트는 정보글을 읽는 기능만 제공하며, 회원가입과 로그인 기능이 열려 있지 않습니다. 따라서 서버에 저장되는 개인정보가 없습니다.',
      '앞으로 로그인과 커뮤니티 기능이 열리면 수집 항목과 이용 목적을 이 페이지에 먼저 안내한 뒤 적용합니다.',
    ],
  },
  {
    heading: '브라우저 저장소',
    paragraphs: [
      '광고 시청 보상의 하루 횟수를 제한하기 위해 시청 횟수를 브라우저 저장소에 기록합니다. 이 값은 이용자의 기기에만 저장되며 서버로 전송되지 않고, 브라우저 저장 데이터를 지우면 함께 삭제됩니다.',
    ],
  },
  {
    heading: '외부 사이트로의 이동',
    paragraphs: [
      '정보글에 포함된 쇼핑 링크를 누르면 쿠팡으로, 영상·게시물 링크를 누르면 유튜브나 인스타그램으로 이동합니다. 이동한 이후의 정보 처리는 각 사이트의 방침을 따릅니다.',
    ],
  },
];

const CLOSING_CLAUSES: Clause[] = [
  {
    heading: '개인정보 보호 책임자',
    paragraphs: [`개인정보와 관련한 문의, 열람·삭제 요청은 ${CONTACT_EMAIL} 으로 보내 주세요.`],
  },
  {
    heading: '방침 변경',
    paragraphs: [
      '이 방침이 변경되는 경우 변경 내용과 시행일을 이 페이지에 공지합니다. 중요한 변경이 있을 때는 시행일 전에 미리 알립니다.',
    ],
  },
];

export default function PrivacyPage() {
  // 계정 기능의 실제 동작 여부에 맞춰 조항을 고른다.
  // 로그인이 열리지 않은 상태에서 "수집합니다"라고 쓰면 사실과 달라진다.
  const clauses = [...(isSupabaseConfigured ? ACCOUNT_CLAUSES : READ_ONLY_CLAUSES), ...CLOSING_CLAUSES];

  return (
    <article className="max-w-2xl mx-auto">
      <header className="animate-fade-up mb-8">
        <h1 className="font-hand text-4xl sm:text-5xl font-bold text-[#38281F]">개인정보 처리방침</h1>
        <p className="text-sm text-[#7D6B5E] mt-2">시행일: {EFFECTIVE_DATE}</p>
      </header>

      <p className="text-[15px] text-[#4E3F35] leading-relaxed mb-8">
        {SITE_NAME}(이하 &ldquo;사이트&rdquo;)은 이용자의 개인정보를 소중히 다루며, 아래와 같이 수집·이용합니다.
      </p>

      <div className="stagger space-y-7">
        {clauses.map((clause, i) => (
          <section key={clause.heading}>
            <h2 className="text-lg font-extrabold text-[#38281F] mb-2 pl-3 border-l-4 border-[#F2C9AF] rounded-l">
              {i + 1}. {clause.heading}
            </h2>
            {clause.paragraphs?.map((p) => (
              <p key={p} className="text-[15px] text-[#4E3F35] leading-relaxed mb-2">
                {p}
              </p>
            ))}
            {clause.items && (
              <ul className="space-y-1.5 mt-2">
                {clause.items.map((item) => (
                  <li key={item} className="flex gap-2 text-[15px] text-[#4E3F35] leading-relaxed">
                    <span className="text-[#E87A5D] font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </article>
  );
}
