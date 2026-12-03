// 한국부동산원 R-ONE 월세가격지수 API를 호출하고 응답을 읽는 함수들.
// 문서: https://www.reb.or.kr/r-one/portal/openapi/openApiDevPage.do

export const RENT_INDEX_URL = 'https://www.reb.or.kr/r-one/openapi/SttsApiTblData.do';

// CLS_ID는 R-ONE이 지역마다 붙인 번호다.
export const REGIONS = {
    bukgu: { id: '520158', name: '포항시 북구' },
    namgu: { id: '520157', name: '포항시 남구' },
};

const TABLE_ID = 'A_2024_00021'; // 월세가격지수 통계표
const INDEX_ITEM_ID = '100001'; // 항목: 지수
const MONTHS_WITHOUT_KEY = 5; // 인증키 없이 호출하면 5건까지만 온다.
const MONTHS_WITH_KEY = 24;

// 기준 날짜에서 monthsAgo개월 전의 연월을 'YYYYMM'으로 돌려준다.
function yearMonth(now, monthsAgo) {
    const date = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
    return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function buildRentIndexQuery(regionId, { now = new Date(), key } = {}) {
    const query = new URLSearchParams({
        STATBL_ID: TABLE_ID,
        DTACYCLE_CD: 'MM',
        CLS_ID: regionId,
        ITM_ID: INDEX_ITEM_ID,
        START_WRTTIME: yearMonth(now, key ? MONTHS_WITH_KEY : MONTHS_WITHOUT_KEY),
        END_WRTTIME: yearMonth(now, 0),
        Type: 'json',
        pSize: '100',
    });
    if (key) query.set('KEY', key);
    return query;
}

const round2 = (value) => Math.round(value * 100) / 100;

// 정상 응답은 SttsApiTblData 안에, 오류와 "데이터 없음"은 맨 위 RESULT에 결과 코드가 온다.
export function parseRentIndex(body) {
    let data = body;
    if (typeof body === 'string') {
        try {
            data = JSON.parse(body);
        } catch {
            data = null;
        }
    }

    const table = data?.SttsApiTblData;
    const result = table?.[0]?.head?.[1]?.RESULT ?? data?.RESULT;
    const code = result?.CODE ?? '';
    const noData = code === 'INFO-200';
    const ok = code === 'INFO-000' || noData;
    const rows = ok && !noData ? table?.[1]?.row ?? [] : [];

    const items = rows
        .filter((row) => /^\d{6}$/.test(row.WRTTIME_IDTFR_ID) && Number.isFinite(row.DTA_VAL))
        .map((row) => ({
            month: `${row.WRTTIME_IDTFR_ID.slice(0, 4)}-${row.WRTTIME_IDTFR_ID.slice(4)}`,
            value: round2(row.DTA_VAL),
        }))
        .sort((a, b) => a.month.localeCompare(b.month));

    return { ok, code, message: result?.MESSAGE ?? (code ? '' : '알 수 없는 응답 형식'), items };
}

// R-ONE을 실제로 호출한다. HTTP 200이어도 결과 코드로 성공을 판단한다.
export async function requestRentIndex(regionId, { key, now, fetchImpl = fetch } = {}) {
    const url = `${RENT_INDEX_URL}?${buildRentIndexQuery(regionId, { key, now })}`;
    const response = await fetchImpl(url, { signal: AbortSignal.timeout(15000) });
    return { status: response.status, ...parseRentIndex(await response.text()) };
}
