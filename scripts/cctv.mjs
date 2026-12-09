// 행정안전부 CCTV정보 조회서비스에서 포항시 CCTV를 받아, 매물 주변 범위만 남기는 함수들.
// 문서: https://www.data.go.kr/data/15155042/openapi.do

export const CCTV_URL = 'https://apis.data.go.kr/1741000/cctv_info/info';

const POHANG_CODE = '5020000'; // 개방자치단체코드: 경상북도 포항시
const PAGE_SIZE = 100; // 한 번에 받을 수 있는 최대 건수
const MAX_PAGES = 30; // 2026-12 기준 16쪽(1,594건). 이보다 많으면 앞의 30쪽만 받는다.

// 매물 12건(한동대 앞·양덕동·장성동)이 모두 들어가는 사각형에 1km 남짓 여백을 둔 범위.
// 서쪽은 한동대로 이어지는 흥해읍 한동로(경도 129.345 부근)까지 넓혔다.
export const AREA = { south: 36.058, north: 36.116, west: 129.34, east: 129.408 };

// 정상 응답은 response.header.resultCode가 '0'이다.
// 키가 등록되지 않았거나 서비스가 없으면 OpenAPI_ServiceResponse 안에 이유 코드가 온다.
export function parseCctvPage(body) {
    let data = body;
    if (typeof body === 'string') {
        try {
            data = JSON.parse(body);
        } catch {
            data = null;
        }
    }

    const header = data?.response?.header;
    const code = header?.resultCode ?? data?.OpenAPI_ServiceResponse?.cmmMsgHeader?.returnReasonCode ?? '';
    const ok = header?.resultCode === '0';
    const list = ok ? data.response.body?.items?.item ?? [] : [];

    return {
        ok,
        code: String(code),
        total: ok ? Number(data.response.body?.totalCount) || 0 : 0,
        items: Array.isArray(list) ? list : [list],
    };
}

// 지도에 필요한 값만 남긴다. 주소와 관리기관 연락처는 내보내지 않는다.
export function toCctv(item) {
    const lat = Number(item.WGS84_LAT);
    const lng = Number(item.WGS84_LOT);
    if (!item.WGS84_LAT || !item.WGS84_LOT || !Number.isFinite(lat) || !Number.isFinite(lng) || lat === 0 || lng === 0) {
        return null;
    }
    return {
        lat,
        lng,
        purpose: item.INSTL_PRPS_SE_NM || '기타',
        cameras: Number(item.CAM_CNTOM) || 1,
    };
}

const inArea = ({ lat, lng }, area = AREA) =>
    lat >= area.south && lat <= area.north && lng >= area.west && lng <= area.east;

async function requestPage(pageNo, { key, fetchImpl }) {
    const query = new URLSearchParams({
        serviceKey: key,
        pageNo: String(pageNo),
        numOfRows: String(PAGE_SIZE),
        returnType: 'json',
        'cond[OPN_ATMY_GRP_CD::EQ]': POHANG_CODE,
    });
    const response = await fetchImpl(`${CCTV_URL}?${query}`, { signal: AbortSignal.timeout(15000) });
    return parseCctvPage(await response.text());
}

// 첫 쪽으로 전체 건수를 알아낸 뒤 나머지 쪽을 한꺼번에 받는다. 하나라도 실패하면 실패로 본다.
export async function requestCctv({ key, fetchImpl = fetch } = {}) {
    const first = await requestPage(1, { key, fetchImpl });
    if (!first.ok) return { ok: false, code: first.code, total: 0, items: [] };

    const pageCount = Math.min(Math.ceil(first.total / PAGE_SIZE), MAX_PAGES);
    const rest = await Promise.all(
        Array.from({ length: Math.max(pageCount - 1, 0) }, (_, index) => requestPage(index + 2, { key, fetchImpl })),
    );
    const failed = rest.find((result) => !result.ok);
    if (failed) return { ok: false, code: failed.code, total: 0, items: [] };

    const items = [first, ...rest]
        .flatMap((result) => result.items)
        .map(toCctv)
        .filter((item) => item !== null && inArea(item));

    return { ok: true, code: '0', total: first.total, items };
}
