// Vercel Function: 브라우저 대신 R-ONE 월세가격지수 API를 호출한다.
// R-ONE은 다른 도메인의 브라우저에서 직접 호출할 수 없고, 인증키도 브라우저에 두면 안 되기 때문이다.
import { REGIONS, requestRentIndex } from '../scripts/rent-index.mjs';

export function createRentIndexHandler({
    getKey = () => process.env.RONE_API_KEY,
    lookup = requestRentIndex,
} = {}) {
    return async function rentIndex(request, response) {
        if (request.method !== 'GET') {
            response.setHeader('Allow', 'GET');
            return response.status(405).json({ code: 'METHOD_NOT_ALLOWED' });
        }

        const { searchParams } = new URL(request.url, 'http://localhost');
        const regionKey = searchParams.get('region') ?? 'bukgu';
        if (!Object.hasOwn(REGIONS, regionKey)) {
            return response.status(400).json({ code: 'INVALID_QUERY' });
        }
        const region = REGIONS[regionKey];

        // 인증키는 선택이다. 없으면 R-ONE이 sample 모드로 최근 5건만 준다.
        const key = getKey()?.trim() || undefined;

        try {
            const result = await lookup(region.id, { key });
            if (result.status !== 200 || !result.ok) {
                return response.status(502).json({ code: 'UPSTREAM_ERROR', upstreamCode: result.code || null });
            }

            // 월 단위 통계라 자주 바뀌지 않는다. 한 시간 동안 같은 응답을 재사용한다.
            response.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=600');
            return response.status(200).json({ region: region.name, sample: !key, items: result.items });
        } catch {
            // 오류 내용에는 요청 주소(인증키 포함)가 들어 있을 수 있어 그대로 내보내지 않는다.
            return response.status(502).json({ code: 'UPSTREAM_ERROR', upstreamCode: null });
        }
    };
}

export default createRentIndexHandler();
