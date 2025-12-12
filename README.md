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
- [데이터 구조](#-데이터-구조)
- [프로세스](#-프로세스)
- [시작하기](#-시작하기)
- [프로젝트 구조](#-프로젝트-구조)

---

## 🎯 개요

**하나 루트맵**은 하나투어에서 제공하는 AI 기반 여행 경로 시각화 도구입니다. 복잡한 여행 일정 텍스트나 패키지 코드를 입력하면, AI가 이를 분석하여 구조화된 데이터로 변환하고 직관적인 지도로 시각화해 줍니다.

### 핵심 가치
- ✅ **자동화된 일정 분석**: 복잡한 일정표를 AI가 분석하여 도시와 이동 수단을 자동 추출합니다.
- ✅ **직관적인 시각화**: 이동 수단(항공, 기차, 버스 등)에 따른 차별화된 라인 스타일로 경로를 표현합니다.
- ✅ **유연한 편집**: 드래그 앤 드롭으로 순서를 변경하거나 도시를 추가/삭제할 수 있습니다.
- ✅ **고품질 결과물**: 생성된 지도를 고해상도 이미지로 저장하여 제안서나 안내 자료에 활용할 수 있습니다.

---

## ✨ 주요 기능

### 1️⃣ **AI 기반 일정 파싱 (Schedule Parsing)**
- **Gemini 2.5 Flash** 모델을 활용하여 비정형 텍스트 데이터를 분석합니다.
- 하나투어 패키지 상품 코드를 입력하면 해당 상품의 일정을 자동으로 조회 및 파싱합니다.
- 도시명, 이동 수단, 소요 시간, 체류 유형(IN/STAY/OUT)을 자동으로 식별합니다.

### 2️⃣ **인터랙티브 지도 시각화 (Schematic Map)**
- **D3.js** 기반의 벡터 지도 렌더링을 제공합니다.
- **5가지 이동 수단별 스타일:**
  - ✈️ **항공 (Air):** 파란색 점선 (장거리 이동 표현)
  - 🚂 **기차 (Train):** 철로 모양의 이중선 (검은 실선 + 흰 점선)
  - 🚌 **버스 (Bus):** 녹색 실선
  - 🚢 **선박 (Ship):** 보라색 점선
  - 🚶 **도보 (Walk):** 주황색 점선
- **스마트 라우팅:** 도시 간 경로가 겹치지 않도록 자동으로 곡률을 조정합니다.
- **줌/팬 (Zoom/Pan):** 마우스 휠과 드래그로 지도를 자유롭게 탐색할 수 있습니다.

### 3️⃣ **일정 편집기 (Itinerary Editor)**
- **드래그 앤 드롭:** `@dnd-kit`을 사용하여 도시 및 이동 경로의 순서를 직관적으로 변경할 수 있습니다.
- **실시간 수정:** 도시명, 이동 수단, 소요 시간을 클릭 한 번으로 수정할 수 있습니다.
- **자동 완성:** 한글 도시명 입력 시 영문명과 좌표를 자동으로 매칭합니다.

### 4️⃣ **이미지 내보내기**
- 현재 보고 있는 지도를 **1920x1080 FHD 해상도**의 PNG 파일로 저장합니다.
- 범례(Legend)와 미니맵(Minimap)을 포함하여 완성도 높은 이미지를 제공합니다.

---

## 🛠️ 기술 스택

### **Frontend**
- **React 18**: 컴포넌트 기반 UI 개발
- **TypeScript**: 정적 타입 시스템을 통한 안정성 확보
- **Vite**: 초고속 빌드 및 개발 서버
- **Tailwind CSS**: 유틸리티 퍼스트 스타일링

### **Visualization**
- **D3.js (d3-geo, d3-selection, d3-zoom)**: SVG 기반 지도 투영 및 인터랙션 구현
- **TopoJSON**: 경량화된 지도 데이터 포맷 사용

### **AI & Data**
- **Google Gemini API**: 자연어 처리 및 일정 데이터 구조화
- **HanaTour Service**: 패키지 여행 상품 데이터 연동

### **State Management & Utils**
- **@dnd-kit**: 모던하고 가벼운 드래그 앤 드롭 라이브러리
- **Lucide React**: 일관된 디자인의 아이콘 세트

---

## 📊 데이터 구조

### **Itinerary Item (일정 아이템)**
여행 일정은 `TimelineItem` 인터페이스를 통해 관리됩니다.

```typescript
interface TimelineItem {
  id: string;           // 고유 식별자
  type: 'CITY' | 'MOVE'; // 아이템 유형 (도시 또는 이동)
  
  // CITY 타입 속성
  cityName?: string;    // 도시 이름 (예: "파리")
  isStay?: 'IN' | 'STAY' | 'OUT'; // 체류 유형 (입국/체류/출국)
  
  // MOVE 타입 속성
  transport?: 'TRAIN' | 'BUS' | 'AIR' | 'SHIP' | 'WALK'; // 이동 수단
  duration?: string;    // 소요 시간 (예: "2시간 30분")
}
```

### **Map Link (지도 경로)**
지도 상의 경로는 `Link` 객체로 변환되어 렌더링됩니다.

```typescript
interface Link {
  source: CityNode;     // 출발 도시
  target: CityNode;     // 도착 도시
  path: string;         // SVG Path 데이터 (곡선 경로)
  type: TransportType;  // 이동 수단
  duration: string;     // 소요 시간 라벨
}
```

---

## � 프로세스

1.  **입력 (Input):** 사용자가 패키지 코드를 입력하거나 수동으로 도시를 추가합니다.
2.  **분석 (Analysis):**
    *   패키지 코드 입력 시: 하나투어 API 조회 -> Gemini AI가 텍스트 파싱 -> JSON 데이터 변환.
    *   수동 입력 시: 입력된 도시명을 기반으로 좌표 데이터베이스 매칭.
3.  **변환 (Transformation):** 선형적인 일정 데이터를 지도 시각화를 위한 노드(Node)와 링크(Link) 구조로 변환합니다.
4.  **렌더링 (Rendering):** D3.js가 GeoJSON 데이터를 기반으로 지도를 그리고, 그 위에 여행 경로를 오버레이합니다.
5.  **출력 (Output):** 사용자는 인터랙티브 지도를 확인하고, 필요 시 이미지로 다운로드합니다.

---

## 🚀 시작하기

### **사전 요구사항**
- Node.js 18.0.0 이상
- npm 또는 yarn
- Google Gemini API Key

### **설치 및 실행**

1. **저장소 클론**
   ```bash
   git clone https://github.com/yoonzzan/travel-journey-map.git
   cd travel-journey-map
   ```

2. **의존성 설치**
   ```bash
   npm install
   ```

3. **환경 변수 설정**
   프로젝트 루트에 `.env.local` 파일을 생성하고 API 키를 입력합니다.
   ```env
   VITE_GEMINI_API_KEY=your_api_key_here
   ```

4. **개발 서버 실행**
   ```bash
   npm run dev
   ```

---

## 📁 프로젝트 구조

```
travel-journey-map/
├── src/
│   ├── api/                 # 외부 API 연동 (Gemini, HanaTour)
│   ├── components/          # React 컴포넌트
│   │   ├── itinerary/       # 일정 편집 관련 컴포넌트
│   │   ├── SchematicMap.tsx # 지도 시각화 핵심 컴포넌트
│   │   └── ...
│   ├── services/            # 비즈니스 로직 및 서비스 계층
│   ├── utils/               # 유틸리티 함수 (데이터 변환 등)
│   ├── types.ts             # TypeScript 타입 정의
│   └── App.tsx              # 메인 애플리케이션 진입점
├── public/                  # 정적 리소스 (이미지, GeoJSON 등)
└── ...
```

---

---

## © Copyright

Copyright 2025. **yoonzzan** All rights reserved.
