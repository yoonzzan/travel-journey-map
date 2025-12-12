<div align="center">
<img src="/hanatour-logo.png" alt="하나투어" width="200" />
</div>

# 하나 루트맵 (Hana RouteMap)

**하나투어 AI 여행 경로 시각화 도구** - Gemini 2.5 Flash 기반 전세계 여행 경로 시각화 서비스

[![Powered by Gemini](https://img.shields.io/badge/Powered%20by-Gemini%202.5-blue)](https://ai.google.dev/)
[![React](https://img.shields.io/badge/React-19.2.1-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2.0-646CFF?logo=vite)](https://vitejs.dev/)

---

## 📖 목차

- [개요](#-개요)
- [주요 기능](#-주요-기능)
- [기술 스택](#-기술-스택)
- [시작하기](#-시작하기)
- [프로젝트 구조](#-프로젝트-구조)
- [보안 개선사항](#-보안-개선사항)
- [접근성](#-접근성)
- [다국어 지원](#-다국어-지원)
- [배포](#-배포)
- [라이선스](#-라이선스)

---

## 🎯 개요

**하나 루트맵**은 하나투어에서 제공하는 AI 기반 여행 경로 시각화 도구입니다. 사용자가 입력한 **전세계 여행 도시 목록**을 Google Gemini AI를 활용하여 자동으로 정규화하고, 세계 지도 위에 시각적으로 표현합니다.

### 핵심 가치
- ✅ **자동 좌표 계산**: 도시명만 입력하면 AI가 정확한 위도/경도 자동 추출
- ✅ **한영 자동 변환**: 한글 입력 시 영문 도시명 자동 매칭
- ✅ **시각적 경로 표현**: 이동 수단별 고유 스타일로 여행 경로 시각화
- ✅ **고품질 이미지 다운로드**: 1920x1080 PNG 형식으로 지도 저장
- ✅ **하나투어 브랜드**: 하나투어의 신뢰성과 전문성

---

## ✨ 주요 기능

### 1️⃣ **AI 기반 도시 정규화**
- Gemini 2.5 Flash 모델 사용
- 한글/영문 도시명 자동 변환
- 전세계 주요 관광 도시 우선 선택 (동명 도시 처리)
- 국가 정보 자동 추출
- 6개 대륙 모든 도시 지원

### 2️⃣ **인터랙티브 지도 시각화**
- Equirectangular 투영 세계 지도
- 5가지 이동 수단별 고유 스타일:
  - ✈️ 항공: 파란색 점선
  - 🚂 기차: 검은색 실선 + 흰색 점선
  - 🚌 버스: 녹색 대시선
  - 🚢 선박: 청록색 복합 대시선
  - 🚶 도보: 주황색 짧은 점선
- 자동 줌/팬 (모든 도시가 화면에 보이도록)
- 미니맵 (전체 세계 지도 + 현재 뷰포트)

### 3️⃣ **디버그 모드**
- 17개 전세계 주요 도시 표시 (서울, 도쿄, 방콕, 싱가포르, 런던, 파리, 로마, 뉴욕, LA, 토론토, 상파울루, 리우, 시드니, 오클랜드, 카이로, 케이프타운)
- 위도/경도 그리드 라인
- 지도 보정 컨트롤 (X/Y 이동, Y축 스케일)

### 4️⃣ **입력 검증 & 보안**
- 도시명 길이 제한 (1-50자)
- XSS 공격 방지 (특수문자 차단)
- 중복 도시 경고
- API 키 서버 사이드 보호

---

## 🛠️ 기술 스택

### **Frontend**
- **React 19.2.1** - UI 라이브러리
- **TypeScript 5.8.2** - 타입 안전성
- **Vite 6.2.0** - 빌드 도구
- **Lucide React** - 아이콘 라이브러리

### **AI & Backend**
- **Google Gemini 2.5 Flash** - AI 모델
- **Vercel Serverless Functions** - API 프록시

### **Styling**
- **Tailwind CSS** - 유틸리티 CSS
- **Custom SVG** - 지도 렌더링

---

## 🚀 시작하기

### **사전 요구사항**
- Node.js 18+ 
- Gemini API 키 ([발급 받기](https://ai.google.dev/))

### **1. 저장소 클론**
```bash
git clone <repository-url>
cd travel-journey-map
```

### **2. 의존성 설치**
```bash
npm install
```

### **3. 환경 변수 설정**
`.env.local` 파일 생성:
```env
GEMINI_API_KEY=your_api_key_here
```

### **4. 개발 서버 실행**
```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

### **5. 프로덕션 빌드**
```bash
npm run build
npm run preview
```

---

## 📁 프로젝트 구조

```
travel-journey-map/
├── api/
│   └── gemini.ts              # Vercel Serverless Function (API 프록시)
├── components/
│   ├── ItineraryForm.tsx      # 여행 일정 입력 폼
│   └── SchematicMap.tsx       # 지도 시각화 컴포넌트
├── services/
│   └── geminiService.ts       # Gemini API 클라이언트
├── public/
│   └── world-map.png          # 세계 지도 이미지 (2560x1280)
├── App.tsx                    # 메인 애플리케이션
├── types.ts                   # TypeScript 타입 정의
├── config.ts                  # 전역 설정 (NEW)
├── i18n.ts                    # 다국어 지원 (NEW)
├── vite.config.ts             # Vite 설정
└── package.json               # 의존성 관리
```

---

## 🔒 보안 개선사항

### ✅ **1. API 키 보호**
**문제**: 클라이언트 번들에 API 키 노출
**해결**: Vercel Serverless Function으로 프록시 구축

```typescript
// Before (❌ 보안 취약)
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// After (✅ 보안 강화)
const response = await fetch('/api/gemini', {
  method: 'POST',
  body: JSON.stringify({ inputs }),
});
```

### ✅ **2. 입력 검증 강화**
- 길이 제한: 1-50자
- 정규식 검증: `/^[a-zA-Z가-힣\s\-'.]+$/`
- XSS 방지: `<script>`, `&`, `;` 등 차단

### ✅ **3. 에러 처리 개선**
```typescript
// 구체적인 에러 메시지
if (response.status === 429) {
  throw new Error('⏱️ API 할당량 초과. 잠시 후 다시 시도하세요.');
} else if (response.status === 401) {
  throw new Error('🔑 API 인증 실패. 관리자에게 문의하세요.');
}
```

### ✅ **4. CORS 이미지 문제 해결**
- Wikimedia 외부 URL → 로컬 `public/world-map.png` 사용
- 이미지 다운로드 시 배경 누락 방지

---

## ♿ 접근성

### **ARIA 레이블**
```tsx
<button aria-label="도시 추가" title="도시 추가">
  <Plus size={24} aria-hidden="true" />
</button>
```

### **키보드 네비게이션**
- Enter 키로 도시 추가
- Tab 키로 포커스 이동
- 모든 버튼 키보드 접근 가능

### **스크린 리더 지원**
- `aria-busy` 로딩 상태 표시
- `aria-pressed` 토글 버튼 상태
- `role="group"` 그룹 요소

---

## 🌍 다국어 지원

### **지원 언어**
- 🇰🇷 한국어 (기본)
- 🇺🇸 영어

### **사용 방법**
```typescript
import { t, setLanguage } from './i18n';

// 언어 변경
setLanguage('en');

// 번역 사용
const translations = t();
console.log(translations.header.title); // "EuroRoute AI"
```

### **확장 방법**
`i18n.ts`에 새로운 언어 추가:
```typescript
export const translations: Record<Language, Translations> = {
  ko: { /* ... */ },
  en: { /* ... */ },
  ja: { /* 일본어 번역 */ }, // NEW
};
```

---

## 🌐 배포

### **Vercel 배포 (권장)**

1. Vercel 계정 생성 ([vercel.com](https://vercel.com))
2. GitHub 저장소 연결
3. 환경 변수 설정:
   - `GEMINI_API_KEY`: Gemini API 키
4. 자동 배포 완료!

### **환경 변수 설정**
Vercel 대시보드 → Settings → Environment Variables:
```
GEMINI_API_KEY=your_api_key_here
```

---

## 📊 성능 최적화

### ✅ **1. React.memo**
```typescript
export default React.memo(SchematicMap);
```

### ✅ **2. 디바운싱**
```typescript
// 리사이즈 이벤트 300ms 디바운스
setTimeout(() => {
  setSvgSize({ w, h });
}, 300);
```

### ✅ **3. useMemo**
```typescript
const processedNodes = useMemo(() => {
  // 복잡한 계산 캐싱
}, [data]);
```

---

## 🧪 테스트 (향후 계획)

```bash
# 단위 테스트
npm run test

# E2E 테스트
npm run test:e2e

# 커버리지
npm run test:coverage
```

---

## 📝 라이선스

MIT License

---

## 🤝 기여

Pull Request는 언제나 환영합니다!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📧 문의

프로젝트 관련 문의: [AI Studio](https://ai.studio/apps/drive/1lQxXxiTa-TsAY7weHLJJnxgEBnefJof5)

---

<div align="center">

**Made with ❤️ using Google Gemini AI**

</div>
