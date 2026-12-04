import { filterRooms, parseFilters, toSearchParams, validateRentRange } from './rooms';

const filtersFrom = (query) => parseFilters(new URLSearchParams(query));
const room = (monthlyRent, maintenanceFee = 5) => ({ zone: '양덕동', tags: ['원룸'], deposit: 300, monthlyRent, maintenanceFee, options: [] });

describe('월세 범위 입력 검사', () => {
    test('숫자로 된 범위는 그대로 받아들인다', () => {
        expect(validateRentRange('30', '45')).toEqual({ min: 30, max: 45 });
        expect(validateRentRange(' 40 ', '40')).toEqual({ min: 40, max: 40 });
    });

    test('빈칸은 제한 없음이다', () => {
        expect(validateRentRange('', '45')).toEqual({ min: null, max: 45 });
        expect(validateRentRange('30', '')).toEqual({ min: 30, max: null });
        expect(validateRentRange('', '  ')).toEqual({ min: null, max: null });
    });

    test('0은 제한 없음으로 본다', () => {
        expect(validateRentRange('0', '0')).toEqual({ min: null, max: null });
    });

    test('숫자가 아니면 이유를 알려 준다', () => {
        for (const text of ['abc', '4o', '-5', '3.5', '45만원']) {
            expect(validateRentRange(text, '')).toEqual({ error: '금액은 숫자만 입력해 주세요.' });
            expect(validateRentRange('', text)).toEqual({ error: '금액은 숫자만 입력해 주세요.' });
        }
    });

    test('최소가 최대보다 크면 이유를 알려 준다', () => {
        expect(validateRentRange('50', '40')).toEqual({ error: '최소 금액이 최대 금액보다 클 수 없습니다.' });
    });

    test('터무니없이 큰 금액은 받지 않는다', () => {
        expect(validateRentRange('', '501')).toEqual({ error: '금액은 500만원 이하로 입력해 주세요.' });
        expect(validateRentRange('', '500')).toEqual({ min: null, max: 500 });
    });
});

describe('최소 월세 조건', () => {
    test('주소에서 읽고 다시 주소로 쓴다', () => {
        const filters = filtersFrom('minRent=40&maxRent=50');
        expect(filters.minRent).toBe(40);
        expect(toSearchParams(filters).toString()).toBe('minRent=40&maxRent=50');
        expect(filtersFrom('minRent=abc').minRent).toBeNull();
        expect(filtersFrom('').minRent).toBeNull();
    });

    test('범위 안의 방만 남기고, 관리비 포함이면 합친 금액으로 본다', () => {
        const list = [room(35), room(40), room(48), room(55)];
        expect(filterRooms(list, filtersFrom('minRent=40&maxRent=50')).map((r) => r.monthlyRent)).toEqual([40, 48]);
        expect(filterRooms(list, filtersFrom('minRent=40')).map((r) => r.monthlyRent)).toEqual([40, 48, 55]);
        // 관리비 5를 더하면 35 → 40이라 포함되고, 48 → 53이라 빠진다.
        expect(filterRooms(list, filtersFrom('minRent=40&maxRent=50&fee=1')).map((r) => r.monthlyRent)).toEqual([35, 40]);
    });
});
