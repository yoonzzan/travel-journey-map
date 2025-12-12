import { useState, useEffect } from 'react';

/**
 * 다국어 지원 (i18n) 기본 구조
 * 현재는 한국어와 영어만 지원
 */

export type Language = 'ko' | 'en';

export interface Translations {
    // 헤더
    header: {
        title: string;
        subtitle: string;
        poweredBy: string;
    };

    // 여행 일정 폼
    itineraryForm: {
        title: string;
        subtitle: string;
        addCityPlaceholder: string;
        addButton: string;
        generateButton: string;
        generating: string;
        minCitiesWarning: string;
        transportLabel: string;
        durationLabel: string;
        hoursLabel: string;
        minutesLabel: string;
        cityTypeLabel: string;
    };

    // 도시 유형
    stayTypes: {
        IN: string;
        STAY: string;
        OUT: string;
        IN_OUT: string;
    };

    // 이동 수단
    transportTypes: {
        AIR: string;
        TRAIN: string;
        BUS: string;
        SHIP: string;
        WALK: string;
    };

    // 지도
    map: {
        visualMap: string;
        jsonData: string;
        loading: string;
        loadingSubtitle: string;
        errorTitle: string;
        closeButton: string;
        noData: string;
        downloadButton: string;
        debugMode: string;
        debugModeOff: string;
        calibration: string;
        legend: string;
        copyToClipboard: string;
    };

    // 검증 메시지
    validation: {
        cityNameRequired: string;
        cityNameTooLong: string;
        cityNameInvalidChars: string;
        duplicateCity: string;
        duplicateCityConfirm: string;
    };

    // 에러 메시지
    errors: {
        apiQuotaExceeded: string;
        apiAuthFailed: string;
        apiTimeout: string;
        invalidRequest: string;
        networkError: string;
        unknownError: string;
        emptyResponse: string;
    };
}

export const translations: Record<Language, Translations> = {
    ko: {
        header: {
            title: '하나 루트맵',
            subtitle: 'Hana RouteMap · AI 여행 경로 시각화',
            poweredBy: 'Powered by Gemini 2.5',
        },
        itineraryForm: {
            title: '여행 일정 계획',
            subtitle: '도시를 순서대로 추가하고, 도시 사이의 이동편을 설정하세요.',
            addCityPlaceholder: '예: 파리, 뉴욕, 도쿄',
            addButton: '추가',
            generateButton: '데이터 및 좌표 생성',
            generating: 'Gemini가 분석 중...',
            minCitiesWarning: '* 최소 2개 이상의 도시를 입력해야 지도를 생성할 수 있습니다.',
            transportLabel: '이동 수단',
            durationLabel: '소요 시간',
            hoursLabel: '시간',
            minutesLabel: '분',
            cityTypeLabel: '유형',
        },
        stayTypes: {
            IN: '입국 (IN)',
            STAY: '체류 (STAY)',
            OUT: '출국 (OUT)',
            IN_OUT: '입출국 (IN/OUT)',
        },
        transportTypes: {
            AIR: '항공 (Air)',
            TRAIN: '기차 (Train)',
            BUS: '버스 (Bus)',
            SHIP: '선박 (Ship)',
            WALK: '도보 (Walk)',
        },
        map: {
            visualMap: '시각적 지도',
            jsonData: 'JSON 데이터',
            loading: 'Gemini에서 좌표 정보를 받아오는 중...',
            loadingSubtitle: '개 도시의 위도/경도를 계산하고 있습니다',
            errorTitle: '생성 실패',
            closeButton: '닫기',
            noData: '여행 데이터를 입력하면 지도가 생성됩니다.',
            downloadButton: '이미지 저장',
            debugMode: '검증',
            debugModeOff: '검증 끄기',
            calibration: '지도 보정',
            legend: '이동수단 범례',
            copyToClipboard: '클립보드 복사',
        },
        validation: {
            cityNameRequired: '⚠️ 도시명을 입력해주세요.',
            cityNameTooLong: '⚠️ 도시명은 50자 이내로 입력해주세요.',
            cityNameInvalidChars: '⚠️ 도시명에는 한글, 영문, 공백, 하이픈, 아포스트로피만 사용할 수 있습니다.\n(특수문자 및 숫자는 사용할 수 없습니다)',
            duplicateCity: '은(는) 이미 추가된 도시입니다.',
            duplicateCityConfirm: '그래도 추가하시겠습니까?',
        },
        errors: {
            apiQuotaExceeded: '⏱️ API 할당량 초과. 잠시 후 다시 시도하세요.',
            apiAuthFailed: '🔑 API 인증 실패. 관리자에게 문의하세요.',
            apiTimeout: '⏰ 서버 응답 시간 초과. 다시 시도하세요.',
            invalidRequest: '❌ 잘못된 요청',
            networkError: '🌐 네트워크 연결을 확인하세요.',
            unknownError: '알 수 없는 오류가 발생했습니다.',
            emptyResponse: '서버로부터 올바른 데이터를 받지 못했습니다.',
        },
    },
    en: {
        header: {
            title: 'Hana RouteMap',
            subtitle: 'AI-Powered Travel Route Visualizer',
            poweredBy: 'Powered by Gemini 2.5',
        },
        itineraryForm: {
            title: 'Travel Itinerary Planning',
            subtitle: 'Add cities in order and set transportation between them.',
            addCityPlaceholder: 'e.g., Paris, New York, Tokyo',
            addButton: 'Add',
            generateButton: 'Generate Data & Coordinates',
            generating: 'Gemini is analyzing...',
            minCitiesWarning: '* At least 2 cities are required to generate a map.',
            transportLabel: 'Transport',
            durationLabel: 'Duration',
            hoursLabel: 'Hours',
            minutesLabel: 'Minutes',
            cityTypeLabel: 'Type',
        },
        stayTypes: {
            IN: 'Entry (IN)',
            STAY: 'Stay (STAY)',
            OUT: 'Exit (OUT)',
            IN_OUT: 'Entry/Exit (IN/OUT)',
        },
        transportTypes: {
            AIR: 'Air',
            TRAIN: 'Train',
            BUS: 'Bus',
            SHIP: 'Ship',
            WALK: 'Walk',
        },
        map: {
            visualMap: 'Visual Map',
            jsonData: 'JSON Data',
            loading: 'Fetching coordinates from Gemini...',
            loadingSubtitle: 'cities are being calculated',
            errorTitle: 'Generation Failed',
            closeButton: 'Close',
            noData: 'Enter travel data to generate a map.',
            downloadButton: 'Save Image',
            debugMode: 'Debug',
            debugModeOff: 'Debug Off',
            calibration: 'Map Calibration',
            legend: 'Transport Legend',
            copyToClipboard: 'Copy to Clipboard',
        },
        validation: {
            cityNameRequired: '⚠️ Please enter a city name.',
            cityNameTooLong: '⚠️ City name must be 50 characters or less.',
            cityNameInvalidChars: '⚠️ City name can only contain letters, spaces, hyphens, and apostrophes.\n(Special characters and numbers are not allowed)',
            duplicateCity: 'is already added.',
            duplicateCityConfirm: 'Do you still want to add it?',
        },
        errors: {
            apiQuotaExceeded: '⏱️ API quota exceeded. Please try again later.',
            apiAuthFailed: '🔑 API authentication failed. Please contact administrator.',
            apiTimeout: '⏰ Server response timeout. Please try again.',
            invalidRequest: '❌ Invalid request',
            networkError: '🌐 Please check your network connection.',
            unknownError: 'An unknown error occurred.',
            emptyResponse: 'Did not receive valid data from server.',
        },
    },
};

// 현재 언어 상태 관리
let currentLanguage: Language = 'ko';
const listeners = new Set<(lang: Language) => void>();

export const setLanguage = (lang: Language) => {
    currentLanguage = lang;
    listeners.forEach(listener => listener(lang));
};

export const getLanguage = (): Language => {
    return currentLanguage;
};

// 기존 t 함수 유지 (하위 호환성)
export const t = (key: string): any => {
    const keys = key.split('.');
    let value: any = translations[currentLanguage];
    for (const k of keys) {
        value = value?.[k];
    }
    return value || key;
};

// React Hook
export const useTranslation = () => {
    const [lang, setLang] = useState<Language>(currentLanguage);

    useEffect(() => {
        const listener = (newLang: Language) => setLang(newLang);
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    }, []);

    return {
        t: (key: string) => {
            const keys = key.split('.');
            let value: any = translations[lang];
            for (const k of keys) {
                value = value?.[k];
            }
            return value || key;
        },
        lang,
        setLanguage
    };
};

export default { translations, setLanguage, getLanguage, t, useTranslation };
