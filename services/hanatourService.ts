import { ItineraryInput } from '../types';

interface HanaTourResponse {
    result?: any;
    error?: any;
}

export const fetchPackageSchedule = async (productCode: string): Promise<any> => {
    const response = await fetch('/api/hanatour', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json, text/event-stream', // 서버 요구사항 반영
            'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
            jsonrpc: "2.0",
            method: "tools/call",
            params: {
                name: "get_package_product_schedule",
                arguments: {
                    productCode: productCode
                }
            },
            id: 1
        }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `서버 오류 (${response.status})`;

        try {
            const errorJson = JSON.parse(errorText);
            // 에러 메시지가 객체인 경우 처리
            if (errorJson.error) {
                errorMessage = typeof errorJson.error === 'string'
                    ? errorJson.error
                    : JSON.stringify(errorJson.error);
            }
        } catch (e) {
            // JSON 파싱 실패 시 원본 텍스트 사용 (HTML일 수 있음)
            console.error('Non-JSON error response:', errorText);
            if (response.status === 406) {
                errorMessage = '서버가 요청을 거부했습니다 (406). 헤더 설정을 확인하세요.';
            } else if (response.status === 404) {
                errorMessage = '서버를 찾을 수 없습니다 (404).';
            }
        }
        throw new Error(errorMessage);
    }

    return await response.json();
};
