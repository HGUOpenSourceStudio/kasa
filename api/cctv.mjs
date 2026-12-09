// Vercel Function: 브라우저 대신 행정안전부 CCTV정보 조회서비스를 호출해 매물 주변 CCTV 위치만 돌려준다.
// 인증키를 브라우저에 두지 않기 위해서다. 키는 실거래가와 같은 공공데이터포털 키를 쓴다.
import { requestCctv } from '../scripts/cctv.mjs';

export function createCctvHandler({
    getKey = () => process.env.DATA_GO_KR_SERVICE_KEY,
    lookup = requestCctv,
} = {}) {
    return async function cctv(request, response) {
        if (request.method !== 'GET') {
            response.setHeader('Allow', 'GET');
            return response.status(405).json({ code: 'METHOD_NOT_ALLOWED' });
        }

        const key = getKey()?.trim();
        if (!key) return response.status(503).json({ code: 'NO_KEY' });

        try {
            const result = await lookup({ key });
            if (!result.ok) {
                return response.status(502).json({ code: 'UPSTREAM_ERROR', upstreamCode: result.code || null });
            }

            // 원본 데이터가 하루에 한 번 갱신되므로 하루 동안 같은 응답을 재사용한다.
            response.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=3600');
            return response.status(200).json({
                count: result.items.length,
                cameras: result.items.reduce((sum, item) => sum + item.cameras, 0),
                items: result.items,
            });
        } catch {
            // 오류 내용에는 요청 주소(인증키 포함)가 들어 있을 수 있어 그대로 내보내지 않는다.
            return response.status(502).json({ code: 'UPSTREAM_ERROR', upstreamCode: null });
        }
    };
}

export default createCctvHandler();
