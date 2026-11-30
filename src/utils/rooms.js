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
        maxRent: toPositiveNumber(params.get('maxRent')),
        options: params.getAll('opt').filter((option) => OPTIONS.includes(option)),
        includeFee: params.get('fee') === '1',
    };
}

// 검색 조건을 URL로 바꾼다. 선택하지 않은 조건은 넣지 않는다.
export function toSearchParams(filters) {
    const { zones, type, maxDeposit, maxRent, options, includeFee } = filters;
    const params = new URLSearchParams();

    zones.forEach((zone) => params.append('zone', zone));
    if (type) params.append('type', type);
    if (maxDeposit) params.append('maxDeposit', String(maxDeposit));
    if (maxRent) params.append('maxRent', String(maxRent));
    options.forEach((option) => params.append('opt', option));
    if (includeFee) params.append('fee', '1');

    return params;
}

// 모든 조건을 만족하는 방만 남긴다. 선택하지 않은 조건은 통과시킨다.
export function filterRooms(list, filters) {
    const { zones, type, maxDeposit, maxRent, options, includeFee } = filters;

    return list.filter((room) => {
        const matchesZone = zones.length === 0 || zones.includes(room.zone);
        const matchesType = !type || room.tags[0] === type;
        const matchesDeposit = !maxDeposit || room.deposit <= maxDeposit;
        const matchesRent = !maxRent || monthlyCost(room, includeFee) <= maxRent;
        const hasAllOptions = options.every((option) => room.options.includes(option));

        return matchesZone && matchesType && matchesDeposit && matchesRent && hasAllOptions;
    });
}

export function zoneAverages(zone) {
    const zoneRooms = rooms.filter((room) => room.zone === zone);
    const average = (key) => {
        const total = zoneRooms.reduce((sum, room) => sum + room[key], 0);
        return Math.round(total / zoneRooms.length);
    };

    return {
        count: zoneRooms.length,
        deposit: average('deposit'),
        monthlyRent: average('monthlyRent'),
        maintenanceFee: average('maintenanceFee'),
    };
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
