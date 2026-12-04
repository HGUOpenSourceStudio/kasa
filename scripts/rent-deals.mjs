// 국토교통부 전월세 실거래가를 모아, 우리 서비스의 구역마다 월세 수준을 요약하는 함수들.
// 문서: https://www.data.go.kr (국토교통부_단독/다가구, 연립다세대, 오피스텔 전월세 실거래가 자료)
import { parseRentResponse } from './rent-api.mjs';

const BASE_URL = 'https://apis.data.go.kr/1613000';
// 자취방에 해당하는 세 종류: 단독·다가구, 연립·다세대, 오피스텔
const SERVICES = ['RTMSDataSvcSHRent', 'RTMSDataSvcRHRent', 'RTMSDataSvcOffiRent'];
const DISTRICT_CODE = '47113'; // 포항시 북구
const MONTHS = 3;

// 우리 구역 이름이 실거래 자료의 어느 법정동인지. 읍 지역은 '흥해읍 학천리'처럼 리 이름이 붙어 온다.
export const ZONE_AREAS = {
    '한동대 앞': '흥해읍',
    '양덕동': '양덕동',
    '장성동': '장성동',
};

// 이번 달은 신고가 덜 모였으므로 빼고, 그 앞의 count개월을 오래된 순서의 'YYYYMM'으로 돌려준다.
export function recentMonths(now = new Date(), count = MONTHS) {
    return Array.from({ length: count }, (_, index) => {
        const date = new Date(now.getFullYear(), now.getMonth() - (count - index), 1);
        return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
    });
}

export function median(values) {
    if (values.length === 0) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

// '1,000' 같은 금액 문자열을 숫자로 바꾼다. 읽을 수 없으면 null.
const toAmount = (text) => {
    const cleaned = String(text ?? '').replaceAll(',', '').trim();
    return /^\d+$/.test(cleaned) ? Number(cleaned) : null;
};

const inArea = (town, area) => town === area || town.startsWith(`${area} `);

// 구역마다 월세 계약(월세가 0보다 큰 거래)의 건수와 월세·보증금의 중앙값을 낸다.
export function summarizeDeals(items) {
    const deals = items
        .map((item) => ({ town: item.umdNm ?? '', deposit: toAmount(item.deposit), rent: toAmount(item.monthlyRent) }))
        .filter((deal) => deal.deposit !== null && deal.rent !== null && deal.rent > 0);

    return Object.fromEntries(Object.entries(ZONE_AREAS).map(([zone, area]) => {
        const zoneDeals = deals.filter((deal) => inArea(deal.town, area));
        return [zone, {
            count: zoneDeals.length,
            medianRent: median(zoneDeals.map((deal) => deal.rent)),
            medianDeposit: median(zoneDeals.map((deal) => deal.deposit)),
        }];
    }));
}

async function requestMonth(service, month, { key, fetchImpl }) {
    const query = new URLSearchParams({ serviceKey: key, LAWD_CD: DISTRICT_CODE, DEAL_YMD: month, numOfRows: '1000', pageNo: '1' });
    const response = await fetchImpl(`${BASE_URL}/${service}/get${service}?${query}`, {
        // 지정하지 않으면 서버가 JSON으로 응답할 수 있다.
        headers: { Accept: 'application/xml' },
        signal: AbortSignal.timeout(15000),
    });
    return parseRentResponse(await response.text());
}

// 최근 석 달 동안의 세 종류 주택 거래를 한꺼번에 조회한다. 하나라도 실패하면 실패로 본다.
export async function requestDeals({ key, now, fetchImpl = fetch } = {}) {
    const months = recentMonths(now);
    const requests = months.flatMap((month) => SERVICES.map((service) => requestMonth(service, month, { key, fetchImpl })));
    const results = await Promise.all(requests);
    const failed = results.find((result) => !result.ok);

    if (failed) return { ok: false, code: failed.code, months, items: [] };
    return { ok: true, code: '000', months, items: results.flatMap((result) => result.items) };
}
