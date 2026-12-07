import { useSearchParams } from 'react-router-dom';
import rooms from '../assets/data/logements.json';

export { rooms };

// 필터 선택지는 매물 데이터에서 중복을 없애 만든다.
export const ZONES = [...new Set(rooms.map((room) => room.zone))];
export const TYPES = [...new Set(rooms.map((room) => room.tags[0]))];
export const OPTIONS = [...new Set(rooms.flatMap((room) => room.options))];

export const monthlyCost = (room, includeFee) => {
    if (includeFee) {
        return room.monthlyRent + room.maintenanceFee;
    }
    return room.monthlyRent;
};

export const formatPrice = (room, includeFee = false) => {
    const label = includeFee ? '월세+관리비' : '월세';
    return `보증금 ${room.deposit} / ${label} ${monthlyCost(room, includeFee)}`;
};

// 0보다 큰 숫자만 인정하고, 나머지는 "조건 없음(null)"으로 본다.
const toPositiveNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : null;
};

// URL에서 검색 조건을 읽는다. 알 수 없는 값은 무시한다.
export function parseFilters(params) {
    const type = params.get('type');

    return {
        zones: params.getAll('zone').filter((zone) => ZONES.includes(zone)),
        type: TYPES.includes(type) ? type : '',
        maxDeposit: toPositiveNumber(params.get('maxDeposit')),
        minRent: toPositiveNumber(params.get('minRent')),
        maxRent: toPositiveNumber(params.get('maxRent')),
        options: params.getAll('opt').filter((option) => OPTIONS.includes(option)),
        includeFee: params.get('fee') === '1',
    };
}

// 검색 조건을 URL로 바꾼다. 선택하지 않은 조건은 넣지 않는다.
export function toSearchParams(filters) {
    const { zones, type, maxDeposit, minRent, maxRent, options, includeFee } = filters;
    const params = new URLSearchParams();

    zones.forEach((zone) => params.append('zone', zone));
    if (type) params.append('type', type);
    if (maxDeposit) params.append('maxDeposit', String(maxDeposit));
    if (minRent) params.append('minRent', String(minRent));
    if (maxRent) params.append('maxRent', String(maxRent));
    options.forEach((option) => params.append('opt', option));
    if (includeFee) params.append('fee', '1');

    return params;
}

// 모든 조건을 만족하는 방만 남긴다. 선택하지 않은 조건은 통과시킨다.
export function filterRooms(list, filters) {
    const { zones, type, maxDeposit, minRent, maxRent, options, includeFee } = filters;

    return list.filter((room) => {
        const matchesZone = zones.length === 0 || zones.includes(room.zone);
        const matchesType = !type || room.tags[0] === type;
        const matchesDeposit = !maxDeposit || room.deposit <= maxDeposit;
        const cost = monthlyCost(room, includeFee);
        const matchesRent = (!minRent || cost >= minRent) && (!maxRent || cost <= maxRent);
        const hasAllOptions = options.every((option) => room.options.includes(option));

        return matchesZone && matchesType && matchesDeposit && matchesRent && hasAllOptions;
    });
}

const RENT_LIMIT = 500; // 만원. 이보다 큰 월세는 잘못 입력한 것으로 본다.

// 입력칸의 글자를 금액으로 읽는다. 빈칸은 null, 숫자가 아니면 NaN.
const readAmount = (text) => {
    const trimmed = String(text ?? '').trim();
    if (trimmed === '') return null;
    return /^\d+$/.test(trimmed) ? Number(trimmed) : NaN;
};

// 사용자가 입력한 월세 범위를 검사한다.
// 문제가 없으면 { min, max }(제한 없음은 null), 있으면 { error: 이유 }를 돌려준다.
export function validateRentRange(minText, maxText) {
    const min = readAmount(minText);
    const max = readAmount(maxText);

    if (Number.isNaN(min) || Number.isNaN(max)) return { error: '금액은 숫자만 입력해 주세요.' };
    if (min > RENT_LIMIT || max > RENT_LIMIT) return { error: `금액은 ${RENT_LIMIT}만원 이하로 입력해 주세요.` };
    if (min !== null && max !== null && min > max) return { error: '최소 금액이 최대 금액보다 클 수 없습니다.' };

    // 0은 조건이 없는 것과 같다.
    return { min: min || null, max: max || null };
}

// 검색 조건은 state가 아니라 URL에 저장한다.
export function useRoomFilter() {
    const [searchParams, setSearchParams] = useSearchParams();
    const filters = parseFilters(searchParams);

    // changes에 담긴 조건만 바꾸고 나머지는 유지한다.
    const setFilters = (changes) => {
        const nextFilters = { ...filters, ...changes };
        setSearchParams(toSearchParams(nextFilters), { replace: true });
    };

    const resetFilters = () => setSearchParams({}, { replace: true });

    return {
        filters,
        setFilters,
        resetFilters,
        filteredRooms: filterRooms(rooms, filters),
        query: toSearchParams(filters).toString(),
    };
}
