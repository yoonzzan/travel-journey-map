import { GoogleGenAI, Type } from "@google/genai";

// Vercel Serverless Function
export default async function handler(req: any, res: any) {
    // CORS 헤더 설정
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    // OPTIONS 요청 처리 (CORS preflight)
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    // POST 요청만 허용
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { inputs } = req.body;

        // 입력 검증
        if (!inputs || !Array.isArray(inputs) || inputs.length === 0) {
            return res.status(400).json({ error: 'Invalid input: inputs array is required' });
        }

        // 환경 변수에서 API 키 가져오기 (서버 사이드에서만 접근 가능)
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error('GEMINI_API_KEY is not set');
            return res.status(500).json({ error: 'Server configuration error' });
        }

        const ai = new GoogleGenAI({ apiKey });

        // 입력 데이터 간소화
        const simplifiedInput = inputs.map((item: any) => ({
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
                                    cityNameKor: { type: Type.STRING, description: "City Name in Korean (e.g., '파리')" },
                                    cityNameEn: { type: Type.STRING, description: "City Name in English (e.g., 'Paris')" },
                                    country: { type: Type.STRING, description: "Country Name" },
                                    transport: { type: Type.STRING },
                                    duration: { type: Type.STRING },
                                    isStay: { type: Type.STRING },
                                    coordinates: {
                                        type: Type.OBJECT,
                                        properties: {
                                            lat: { type: Type.NUMBER, description: "Latitude" },
                                            lng: { type: Type.NUMBER, description: "Longitude" }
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
            throw new Error("Empty response from Gemini API");
        }

        const data = JSON.parse(response.text);
        return res.status(200).json(data);

    } catch (error: any) {
        console.error('Gemini API Error:', error);

        // 구체적인 에러 메시지 반환
        if (error.status === 429) {
            return res.status(429).json({
                error: 'API 할당량 초과. 잠시 후 다시 시도하세요.'
            });
        } else if (error.status === 401 || error.status === 403) {
            return res.status(401).json({
                error: 'API 키가 유효하지 않습니다.'
            });
        } else if (error.message?.includes('timeout')) {
            return res.status(504).json({
                error: 'API 응답 시간 초과. 다시 시도하세요.'
            });
        }

        return res.status(500).json({
            error: error.message || '알 수 없는 오류가 발생했습니다.'
        });
    }
}
