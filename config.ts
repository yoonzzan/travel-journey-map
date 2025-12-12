/**
 * 애플리케이션 전역 설정 파일
 * 하드코딩된 값들을 중앙에서 관리하여 유지보수성 향상
 */

export const CONFIG = {
    // 지도 설정
    MAP: {
        WIDTH: 2560,
        HEIGHT: 1280,
        IMAGE_URL: '/world-map.png',
        MIN_VIEW_SIZE: 80,
        PADDING_RATIO: 0.2,
        DEBOUNCE_MS: 300,
    },

    // 서버 설정
    SERVER: {
        PORT: 3000,
        HOST: '0.0.0.0',
    },

    // API 설정
    API: {
        GEMINI_MODEL: 'gemini-2.5-flash',
        TIMEOUT_MS: 30000,
    },

    // 입력 검증
    VALIDATION: {
        CITY_NAME_MAX_LENGTH: 50,
        CITY_NAME_MIN_LENGTH: 1,
        MIN_CITIES_REQUIRED: 2,
        CITY_NAME_PATTERN: /^[a-zA-Z가-힣\s\-'.]+$/,
    },

    // 색상 팔레트
    COLORS: {
        // 메인 지도 (빈티지)
        MAIN_SEA_BG: '#D5EBE1',
        MAIN_LAND_FILTER: 'invert(0.1) sepia(1) saturate(0.5) brightness(1.1) contrast(0.9)',

        // 미니맵 (표준)
        MINI_SEA_BG: '#38BDF8',
        MINI_LAND_FILTER: 'brightness(0) invert(1)',

        // 그리드 및 기타
        GRID_LINES: 'rgba(0, 0, 0, 0.1)',

        // 이동 수단별 색상
        TRANSPORT: {
            AIR: '#228BE6',
            TRAIN: '#343A40',
            BUS: '#40C057',
            SHIP: '#0B7285',
            WALK: '#FD7E14',
        },

        // 텍스트
        TEXT_MAIN: '#212529',
        TEXT_SUB: '#495057',
        TEXT_HALO: 'rgba(255, 255, 255, 0.9)',

        // 배지
        BADGE_IN_BG: '#DBE4FF',
        BADGE_IN_TEXT: '#364FC7',
        BADGE_OUT_BG: '#FFE3E3',
        BADGE_OUT_TEXT: '#C92A2A',
        BADGE_BOTH_BG: '#F3D9FA',
        BADGE_BOTH_TEXT: '#862E9C',

        // 미니맵 뷰포트
        MINIMAP_VIEWPORT: '#EF4444',
        DEBUG_CROSSHAIR: '#FF0000',
    },

    // 참조 지점 (디버그 모드) - 전세계 주요 도시
    REFERENCE_POINTS: [
        // 아시아
        { name: '서울', lat: 37.5665, lng: 126.9780 },
        { name: '도쿄', lat: 35.6762, lng: 139.6503 },
        { name: '방콕', lat: 13.7563, lng: 100.5018 },
        { name: '싱가포르', lat: 1.3521, lng: 103.8198 },

        // 유럽
        { name: '런던', lat: 51.5074, lng: -0.1278 },
        { name: '파리', lat: 48.8566, lng: 2.3522 },
        { name: '로마', lat: 41.9028, lng: 12.4964 },

        // 북미
        { name: '뉴욕', lat: 40.7128, lng: -74.0060 },
        { name: '로스앤젤레스', lat: 34.0522, lng: -118.2437 },
        { name: '토론토', lat: 43.6532, lng: -79.3832 },

        // 남미
        { name: '상파울루', lat: -23.5505, lng: -46.6333 },
        { name: '리우데자네이루', lat: -22.9068, lng: -43.1729 },

        // 오세아니아
        { name: '시드니', lat: -33.8688, lng: 151.2093 },
        { name: '오클랜드', lat: -36.8485, lng: 174.7633 },

        // 아프리카
        { name: '카이로', lat: 30.0444, lng: 31.2357 },
        { name: '케이프타운', lat: -33.9249, lng: 18.4241 },
    ],

    // 이미지 다운로드 설정
    EXPORT: {
        WIDTH: 1920,
        HEIGHT: 1080,
        FORMAT: 'image/png',
        FILENAME: 'itinerary_map.png',
    },
};

export default CONFIG;
