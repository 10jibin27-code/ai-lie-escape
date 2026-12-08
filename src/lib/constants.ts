export const SITE_URL = 'https://escape.trendtopichub.com'
export const SITE_NAME = '심문실 탈출'
export const SITE_SUB = '심박은 거짓말을 못 한다'
export const SITE_TAGLINE = 'AI 보안관 노아의 심문실에서, 상대의 심박을 읽고 문을 여는 3분 추리 게임'
export const CONTACT_EMAIL = '10jibin27@gmail.com'
export const ADSENSE_CLIENT = 'ca-pub-2988340683154911'
export const ADSENSE_SLOT = '1577792542'
export const HUB_URL = 'https://hub.trendtopichub.com'
export const STORAGE_KEY = 'lie-escape.v1'

export const HERO = {
  eyebrow: 'AI 보안관 NOA · 판정실 07',
  title: '심박은 거짓말을 못 한다',
  sub: 'AI 보안관이 널 가뒀다. 범인의 BPM을 읽고 탈출해.',
  cta: '1클릭 심문 시작',
  subCta: '사건 고르기',
  stats: [
    { label: '3개 사건', value: '12분' },
    { label: '서버 저장', value: '0B' },
    { label: '설치', value: '없음' },
  ],
}

export const CASE_COPY: Record<
  string,
  { label: string; accent: string; soft: string; room: string; vibe: string }
> = {
  b12: {
    label: 'B-12 택배함 증발',
    accent: '#ffb65c',
    soft: 'rgba(255,182,92,0.14)',
    room: '관리사무소 회의실',
    vibe: '형광등이 한 번 깜빡인다. 택배함 열쇠 소리가 복도 끝에서 들린다.',
  },
  nightmart: {
    label: '새벽 2시, 사라진 31만 2천 원',
    accent: '#4ee8c4',
    soft: 'rgba(78,232,196,0.14)',
    room: '편의점 백룸',
    vibe: '냉장고 컴프레서 소리. 계산대 위 취소 영수증이 바람에 넘어간다.',
  },
  noah: {
    label: '노아는 틀린 적이 없다',
    accent: '#9aa8ff',
    soft: 'rgba(154,168,255,0.14)',
    room: '판교 서버실 회의실',
    vibe: '서버 팬 소리가 규칙적이다. 스피커가 켜져 있는데 아무 말도 하지 않는다.',
  },
}

export const GRADE_COLOR: Record<string, string> = {
  S: '#ffd76a',
  A: '#4ee8c4',
  B: '#9aa8ff',
  C: '#c9c9d4',
  D: '#ff6a7a',
}

export const HIDDEN_LABEL = 'HIDDEN'

export const NAV = [
  { to: '/about', label: '게임 소개' },
  { to: '/privacy', label: '개인정보' },
  { to: '/terms', label: '이용약관' },
]
