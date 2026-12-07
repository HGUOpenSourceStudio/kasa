// Vercel Function: 브라우저 대신 국토교통부 전월세 실거래가 API를 호출해 구역별 요약만 돌려준다.
// 인증키를 브라우저에 두지 않기 위해서이고, 개별 거래 내역은 내보내지 않는다.
import { requestDeals, summarizeDeals } from '../scripts/rent-deals.mjs';

// '202609' → '2026-09'
const dashed = (month) => `${month.slice(0, 4)}-${month.slice(4)}`;

export function createRentDealsHandler({
    getKey = () => process.env.DATA_GO_KR_SERVICE_KEY,
    lookup = requestDeals,
} = {}) {
    return async function rentDeals(request, response) {
        if (request.method !== 'GET') {
            response.setHeader('Allow', 'GET');
            return response.status(405).json({ code: 'METHOD_NOT_ALLOWED' });
        }

        // 이 API는 인증키가 반드시 필요하다. 없으면 화면은 이 정보를 빼고 보여 준다.
        const key = getKey()?.trim();
        if (!key) return response.status(503).json({ code: 'NO_KEY' });

        try {
            const result = await lookup({ key });
            if (!result.ok) {
                return response.status(502).json({ code: 'UPSTREAM_ERROR', upstreamCode: result.code || null });
            }

            // 실거래 신고는 하루에 몇 건씩 늘 뿐이라, 하루 동안 같은 응답을 재사용한다.
            response.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=3600');
            return response.status(200).json({
                from: dashed(result.months[0]),
                to: dashed(result.months[result.months.length - 1]),
                months: result.months.length,
                zones: summarizeDeals(result.items),
            });
        } catch {
            // 오류 내용에는 요청 주소(인증키 포함)가 들어 있을 수 있어 그대로 내보내지 않는다.
            return response.status(502).json({ code: 'UPSTREAM_ERROR', upstreamCode: null });
        }
    };
}

export default createRentDealsHandler();
