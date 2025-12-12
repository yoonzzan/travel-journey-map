import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    // CORS 설정
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    try {
        // MCP 서버 URL
        const mcpUrl = 'https://boilingly-nonimpressionable-earnest.ngrok-free.dev/mcp';

        // MCP 툴 호출 (JSON-RPC 2.0 스타일 가정)
        // 실제 MCP 구현체에 따라 요청 포맷이 다를 수 있으나, 
        // 일반적으로 tools/call 메서드를 사용하거나 직접 엔드포인트를 가질 수 있음.
        // 여기서는 유저가 제공한 URL로 직접 POST 요청을 보내는 방식으로 시도.

        // 1. MCP 표준 (Model Context Protocol)에 따른 요청 시도
        // 클라이언트에서 이미 JSON-RPC 포맷으로 보냈으므로 그대로 전달 (Relay)
        const response = await fetch(mcpUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(req.body), // 요청 본문 그대로 전달
        });

        if (!response.ok) {
            throw new Error(`MCP 서버 오류: ${response.status}`);
        }

        const data = await response.json();

        // MCP 응답 구조에 따라 데이터 추출
        // 보통 result.content 쪽에 데이터가 있음
        return res.status(200).json(data);

    } catch (error: any) {
        console.error('HanaTour API Error:', error);
        return res.status(500).json({ error: error.message || '일정 조회 중 오류가 발생했습니다.' });
    }
}
