import { ItineraryInput, ProcessedResponse, TransportType, StayType } from "../types";
import { GoogleGenAI, Type } from "@google/genai";

/**
 * 개선된 Gemini 서비스
 * - 개발 환경: 클라이언트에서 직접 API 호출 (로컬 테스트용)
 * - 프로덕션: 백엔드 API 프록시 사용 (보안)
 */
export const processItineraryWithGemini = async (inputs: ItineraryInput[]): Promise<ProcessedResponse> => {
  // 입력 검증
  if (!inputs || inputs.length === 0) {
    throw new Error("여행 일정을 최소 1개 이상 입력해주세요.");
  }

  const isDevelopment = import.meta.env.DEV;

  // 개발 환경: 클라이언트에서 직접 호출
  if (isDevelopment) {
    console.log('🔧 개발 모드: 클라이언트에서 직접 Gemini API 호출');

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('⚠️ VITE_GEMINI_API_KEY 환경 변수가 설정되지 않았습니다.\n.env.local 파일에 VITE_GEMINI_API_KEY=your_key 를 추가하세요.');
    }

    const ai = new GoogleGenAI({ apiKey });

    const simplifiedInput = inputs.map(item => ({
      city: item.cityName,
      transport: item.transport,
      duration: item.duration,
      stay: item.isStay
    }));

    const prompt = `
      You are a professional geolocation expert specializing in worldwide travel itineraries.
      I will provide a list of travel itinerary items with city names.
      
      CRITICAL RULES:
      1. CONTEXT: This is a GLOBAL travel itinerary. Cities can be from ANY continent or country.
      2. AMBIGUITY RESOLUTION: 
         - If a city name exists in multiple locations (e.g., "Paris" in France vs Texas, "London" in UK vs Ontario):
           * Prioritize the MOST FAMOUS/POPULOUS city with that name
           * For common tourist destinations, choose the well-known one
           * Example: "Paris" → Paris, France (NOT Paris, Texas)
           * Example: "London" → London, UK (NOT London, Ontario)
         - If the user provides country context (e.g., "파리, 프랑스"), use that information
      3. LANGUAGE: You MUST provide BOTH Korean and English names for every city
         - Korean name should be the standard Korean transliteration (e.g., '파리', '뉴욕', '도쿄', '시드니')
         - English name should be the official English name (e.g., 'Paris', 'New York', 'Tokyo', 'Sydney')
      4. COORDINATES: Provide precise latitude and longitude for the city center or main tourist area
      5. COUNTRY: Provide the full country name in English
      
      Your task is to:
      1. Identify the correct city worldwide (prioritize famous tourist destinations)
      2. Provide precise Latitude and Longitude (city center coordinates)
      3. Identify the Country (full English name)
      4. Provide the standardized English name (e.g., 'Paris', 'New York', 'Tokyo', 'Bangkok')
      5. Provide the standard Korean name (e.g., '파리', '뉴욕', '도쿄', '방콕')
      
      Input Data:
      ${JSON.stringify(simplifiedInput)}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            itinerary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  cityNameKor: { type: Type.STRING },
                  cityNameEn: { type: Type.STRING },
                  country: { type: Type.STRING },
                  transport: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  isStay: { type: Type.STRING },
                  coordinates: {
                    type: Type.OBJECT,
                    properties: {
                      lat: { type: Type.NUMBER },
                      lng: { type: Type.NUMBER }
                    },
                    required: ["lat", "lng"]
                  }
                },
                required: ["cityNameKor", "cityNameEn", "coordinates", "transport", "duration", "isStay"]
              }
            }
          }
        }
      }
    });

    if (!response.text) {
      throw new Error("Gemini API로부터 응답을 받지 못했습니다.");
    }

    const data = JSON.parse(response.text);
    return data as ProcessedResponse;
  }

  // 프로덕션 환경: 백엔드 API 프록시 사용
  try {
    const apiUrl = '/api/gemini';

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: '알 수 없는 오류' }));

      if (response.status === 429) {
        throw new Error('⏱️ API 할당량 초과. 잠시 후 다시 시도하세요.');
      } else if (response.status === 401 || response.status === 403) {
        throw new Error('🔑 API 인증 실패. 관리자에게 문의하세요.');
      } else if (response.status === 504) {
        throw new Error('⏰ 서버 응답 시간 초과. 다시 시도하세요.');
      } else if (response.status === 400) {
        throw new Error(`❌ 잘못된 요청: ${errorData.error || '입력 데이터를 확인하세요.'}`);
      }

      throw new Error(errorData.error || `서버 오류 (${response.status})`);
    }

    const data = await response.json();

    if (!data || !data.itinerary || !Array.isArray(data.itinerary)) {
      throw new Error('서버로부터 올바른 데이터를 받지 못했습니다.');
    }

    return data as ProcessedResponse;

  } catch (error: any) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('🌐 네트워크 연결을 확인하세요.');
    }

    throw error;
  }
};

/**
 * 하나투어 패키지 일정 텍스트를 파싱하여 구조화된 데이터로 변환
 */
export const parsePackageScheduleWithGemini = async (scheduleText: string): Promise<ItineraryInput[]> => {
  const isDevelopment = import.meta.env.DEV;
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('API Key가 설정되지 않았습니다.');
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    You are a travel data parser. I will provide a raw text of a travel itinerary.
    Your task is to extract a sequential list of cities visited, along with transportation details if available.

    CRITICAL RULES:
    1. Extract ONLY the cities where the traveler physically visits or stays.
    2. Ignore "Incheon", "Airport", or home country departure/arrival cities unless they are part of the tour.
    3. Look for transportation details like "move to [City] (Transport: [Type], approx [Time])".
       - Example: "Istanbul-Kayseri (Transport: Flight, approx 1h 40m)"
       - Extract "Flight" as transport, "1h 40m" as duration.
    4. If no specific transport is mentioned, default to "bus" or null.
    5. Return a JSON array.

    Input Text:
    """
    ${scheduleText}
    """

    Output JSON Schema:
    Array of objects:
    {
      "cityName": string (English or Korean),
      "transport": string (e.g., "flight", "train", "bus", "ferry") OR null,
      "duration": string (e.g., "1h 40m", "2 hours") OR null,
      "isStay": boolean (true if it's a stay/hotel, false if just passing/moving)
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    if (!response.text) {
      throw new Error("AI 응답이 비어있습니다.");
    }

    const parsedData = JSON.parse(response.text);

    // 데이터 타입 보정
    return parsedData.map((item: any) => ({
      cityName: item.cityName,
      transport: mapTransportType(item.transport),
      duration: item.duration || '',
      isStay: item.isStay ? StayType.STAY : StayType.IN
    }));

  } catch (error) {
    console.error("Schedule Parsing Error:", error);
    throw new Error("일정 파싱에 실패했습니다.");
  }
};

// 교통수단 매핑 헬퍼
function mapTransportType(type: string | null): TransportType {
  if (!type) return TransportType.BUS;
  const t = type.toLowerCase();
  if (t.includes('flight') || t.includes('air') || t.includes('plane') || t.includes('항공')) return TransportType.AIR;
  if (t.includes('train') || t.includes('rail') || t.includes('ktx') || t.includes('기차')) return TransportType.TRAIN;
  if (t.includes('ferry') || t.includes('boat') || t.includes('ship') || t.includes('배')) return TransportType.SHIP;
  return TransportType.BUS;
}