import test from 'node:test';
import assert from 'node:assert/strict';
import { ZONE_AREAS, median, recentMonths, requestDeals, summarizeDeals } from './rent-deals.mjs';
import { createRentDealsHandler } from '../api/rent-deals.mjs';

const deal = (umdNm, deposit, monthlyRent) => ({ umdNm, deposit, monthlyRent });
const xml = (items, code = '000') => `<response><header><resultCode>${code}</resultCode><resultMsg>OK</resultMsg></header><body><items>${
    items.map((item) => `<item>${Object.entries(item).map(([name, value]) => `<${name}>${value}</${name}>`).join('')}</item>`).join('')
}</items><totalCount>${items.length}</totalCount></body></response>`;

test('이번 달을 뺀 최근 석 달을 오래된 순서로 돌려준다', () => {
    assert.deepEqual(recentMonths(new Date(2026, 11, 4)), ['202609', '202610', '202611']);
    assert.deepEqual(recentMonths(new Date(2027, 0, 15)), ['202610', '202611', '202612']);
    assert.deepEqual(recentMonths(new Date(2027, 1, 1), 2), ['202612', '202701']);
});

test('중앙값: 홀수 개는 가운데, 짝수 개는 가운데 둘의 평균, 없으면 null', () => {
    assert.equal(median([30, 50, 40]), 40);
    assert.equal(median([30, 45, 40, 50]), 42.5);
    assert.equal(median([]), null);
});

test('구역마다 월세 계약만 모아 건수와 중앙값을 낸다', () => {
    const summary = summarizeDeals([
        deal('양덕동', '500', '38'),
        deal('양덕동', '1,000', '45'),
        deal('양덕동', '300', '30'),
        deal('양덕동', '8,000', '0'), // 전세는 제외
        deal('장성동', '300', '35'),
        deal('대신동', '200', '26'), // 우리 구역이 아닌 동은 제외
    ]);
    assert.deepEqual(summary['양덕동'], { count: 3, medianRent: 38, medianDeposit: 500 });
    assert.deepEqual(summary['장성동'], { count: 1, medianRent: 35, medianDeposit: 300 });
});

test('읍 지역은 리 이름이 붙어 와도 같은 구역으로 묶는다', () => {
    assert.equal(ZONE_AREAS['한동대 앞'], '흥해읍');
    const summary = summarizeDeals([deal('흥해읍 학천리', '300', '35'), deal('흥해읍 이인리', '500', '40'), deal('흥해읍', '200', '30')]);
    assert.deepEqual(summary['한동대 앞'], { count: 3, medianRent: 35, medianDeposit: 300 });
});

test('거래가 없는 구역은 0건으로 알린다', () => {
    const summary = summarizeDeals([]);
    assert.deepEqual(Object.keys(summary), Object.keys(ZONE_AREAS));
    assert.deepEqual(summary['장성동'], { count: 0, medianRent: null, medianDeposit: null });
});

test('숫자로 읽을 수 없는 금액이 든 거래는 버린다', () => {
    const summary = summarizeDeals([deal('장성동', '', '35'), deal('장성동', '300', 'abc'), deal('장성동', '300', '40')]);
    assert.deepEqual(summary['장성동'], { count: 1, medianRent: 40, medianDeposit: 300 });
});

test('석 달 동안 세 종류의 주택을 모두 조회해 합친다', async () => {
    const urls = [];
    const fetchImpl = async (url, options) => {
        urls.push(new URL(url));
        assert.equal(options.headers.Accept, 'application/xml');
        return { status: 200, text: async () => xml([deal('양덕동', '500', '38')]) };
    };
    const result = await requestDeals({ key: 'test-key', now: new Date(2026, 11, 4), fetchImpl });

    assert.equal(result.ok, true);
    assert.equal(result.items.length, 9);
    assert.deepEqual(result.months, ['202609', '202610', '202611']);
    assert.equal(urls.length, 9);
    assert.deepEqual([...new Set(urls.map((url) => url.searchParams.get('DEAL_YMD')))].sort(), ['202609', '202610', '202611']);
    assert.equal(new Set(urls.map((url) => url.pathname)).size, 3);
    assert.ok(urls.every((url) => url.searchParams.get('serviceKey') === 'test-key' && url.searchParams.get('LAWD_CD') === '47113'));
});

test('하나라도 실패하면 실패로 돌려준다', async () => {
    let call = 0;
    const fetchImpl = async () => {
        call += 1;
        const body = call === 4 ? '<OpenAPI_ServiceResponse><cmmMsgHeader><errMsg>SERVICE ERROR</errMsg><returnReasonCode>04</returnReasonCode></cmmMsgHeader></OpenAPI_ServiceResponse>' : xml([]);
        return { status: 200, text: async () => body };
    };
    const result = await requestDeals({ key: 'k', fetchImpl });
    assert.equal(result.ok, false);
    assert.equal(result.code, '04');
});

// ---- 서버 함수
function fakeResponse() {
    const output = { headers: {} };
    const response = {
        setHeader(name, value) { output.headers[name] = value; return response; },
        status(code) { output.status = code; return response; },
        json(body) { output.body = body; return response; },
    };
    return { response, output };
}
const get = { method: 'GET', url: '/api/rent-deals' };

test('GET이 아니면 405', async () => {
    const { response, output } = fakeResponse();
    await createRentDealsHandler({ getKey: () => 'k', lookup: async () => assert.fail('호출하면 안 됨') })({ method: 'POST', url: '/api/rent-deals' }, response);
    assert.equal(output.status, 405);
    assert.equal(output.headers.Allow, 'GET');
});

test('인증키가 없으면 조회하지 않고 503', async () => {
    for (const key of [undefined, '', '   ']) {
        const { response, output } = fakeResponse();
        await createRentDealsHandler({ getKey: () => key, lookup: async () => assert.fail('호출하면 안 됨') })(get, response);
        assert.equal(output.status, 503);
        assert.deepEqual(output.body, { code: 'NO_KEY' });
    }
});

test('성공하면 기간과 구역별 요약만 돌려주고 하루 동안 재사용한다', async () => {
    const { response, output } = fakeResponse();
    const lookup = async ({ key }) => {
        assert.equal(key, 'my-key'); // 앞뒤 공백을 떼고 넘긴다
        return { ok: true, code: '000', months: ['202609', '202610', '202611'], items: [deal('양덕동', '500', '38'), deal('양덕동', '300', '30')] };
    };
    await createRentDealsHandler({ getKey: () => ' my-key ', lookup })(get, response);

    assert.equal(output.status, 200);
    assert.equal(output.body.from, '2026-09');
    assert.equal(output.body.to, '2026-11');
    assert.equal(output.body.months, 3);
    assert.deepEqual(output.body.zones['양덕동'], { count: 2, medianRent: 34, medianDeposit: 400 });
    assert.equal(output.body.items, undefined); // 개별 거래는 내보내지 않는다
    assert.match(output.headers['Cache-Control'], /s-maxage=86400/);
});

test('조회에 실패하면 502이고 인증키를 내보내지 않는다', async () => {
    const failed = fakeResponse();
    await createRentDealsHandler({ getKey: () => 'secret-key', lookup: async () => ({ ok: false, code: '04', months: [], items: [] }) })(get, failed.response);
    assert.equal(failed.output.status, 502);
    assert.deepEqual(failed.output.body, { code: 'UPSTREAM_ERROR', upstreamCode: '04' });

    const thrown = fakeResponse();
    await createRentDealsHandler({ getKey: () => 'secret-key', lookup: async () => { throw new Error('fetch failed: ...serviceKey=secret-key'); } })(get, thrown.response);
    assert.equal(thrown.output.status, 502);
    assert.ok(!JSON.stringify(thrown.output.body).includes('secret-key'));
});
