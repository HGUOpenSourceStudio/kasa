import test from 'node:test';
import assert from 'node:assert/strict';
import { AREA, parseCctvPage, requestCctv, toCctv } from './cctv.mjs';
import { createCctvHandler } from '../api/cctv.mjs';

// 실제 응답(2026-12-09 확인)과 같은 모양의 항목
const raw = (lat, lng, purpose = '생활방범', cameras = '2') => ({
    INSTL_PRPS_SE_NM: purpose,
    CAM_CNTOM: cameras,
    WGS84_LAT: String(lat),
    WGS84_LOT: String(lng),
    LCTN_ROAD_NM_ADDR: '경상북도 포항시 북구 천마로46번길 7 (양덕동)',
    MNG_INST_TELNO: '054-000-0000',
});
const page = (items, totalCount = items.length, resultCode = '0') => ({
    response: {
        header: { resultCode, resultMsg: resultCode === '0' ? '정상' : '오류' },
        body: { dataType: 'JSON', items: { item: items }, numOfRows: 100, pageNo: 1, totalCount },
    },
});
const INSIDE = [36.08, 129.39];
const OUTSIDE = [36.02, 129.37]; // 남구 해도동

test('정상 응답에서 전체 건수와 항목을 읽는다', () => {
    const result = parseCctvPage(page([raw(...INSIDE)], 1594));
    assert.equal(result.ok, true);
    assert.equal(result.total, 1594);
    assert.equal(result.items.length, 1);
});

test('문자열로 온 응답도 읽는다', () => {
    const result = parseCctvPage(JSON.stringify(page([raw(...INSIDE)])));
    assert.equal(result.ok, true);
    assert.equal(result.items.length, 1);
});

test('결과 코드가 0이 아니거나 형식이 다르면 실패', () => {
    assert.equal(parseCctvPage(page([], 0, '30')).ok, false);
    assert.equal(parseCctvPage('<html>오류</html>').ok, false);

    // 서비스가 없거나 키가 등록되지 않았을 때 오는 형식
    const gateway = { OpenAPI_ServiceResponse: { cmmMsgHeader: { errMsg: 'SERVICE_KEY_IS_NOT_REGISTERED_ERROR', returnReasonCode: '30' } } };
    const result = parseCctvPage(gateway);
    assert.equal(result.ok, false);
    assert.equal(result.code, '30');
});

test('항목은 좌표·설치 목적·카메라 수만 남기고 주소와 연락처는 버린다', () => {
    assert.deepEqual(toCctv(raw(36.0812, 129.3954, '어린이보호', '3')), { lat: 36.0812, lng: 129.3954, purpose: '어린이보호', cameras: 3 });
});

test('좌표가 없거나 숫자가 아니면 버린다', () => {
    assert.equal(toCctv(raw('', 129.39)), null);
    assert.equal(toCctv(raw(36.08, 'abc')), null);
    assert.equal(toCctv(raw(0, 0)), null);
});

test('카메라 수를 읽을 수 없으면 1대로 본다', () => {
    assert.equal(toCctv(raw(...INSIDE, '생활방범', '')).cameras, 1);
});

// 요청 주소를 기록하고 쪽 번호에 맞는 응답을 돌려주는 가짜 fetch
function fakeFetch(pages) {
    const calls = [];
    const fetchImpl = async (url) => {
        calls.push(new URL(url));
        const pageNo = Number(new URL(url).searchParams.get('pageNo'));
        return { text: async () => JSON.stringify(pages[pageNo - 1]) };
    };
    return { fetchImpl, calls };
}

test('포항시 코드로 모든 쪽을 받아 매물 주변 범위 안의 CCTV만 돌려준다', async () => {
    const { fetchImpl, calls } = fakeFetch([
        page([raw(...INSIDE), raw(...OUTSIDE)], 201),
        page([raw(36.1, 129.38, '차량방범', '1')], 201),
        page([raw(AREA.north + 0.01, 129.39)], 201),
    ]);
    const result = await requestCctv({ key: 'my-key', fetchImpl });

    assert.equal(calls.length, 3); // 201건 → 100건씩 3쪽
    assert.deepEqual(calls.map((url) => url.searchParams.get('pageNo')), ['1', '2', '3']);
    for (const url of calls) {
        assert.equal(url.origin + url.pathname, 'https://apis.data.go.kr/1741000/cctv_info/info');
        assert.equal(url.searchParams.get('cond[OPN_ATMY_GRP_CD::EQ]'), '5020000');
        assert.equal(url.searchParams.get('numOfRows'), '100');
        assert.equal(url.searchParams.get('returnType'), 'json');
        assert.equal(url.searchParams.get('serviceKey'), 'my-key');
    }
    assert.equal(result.ok, true);
    assert.equal(result.total, 201);
    assert.deepEqual(result.items.map((item) => [item.lat, item.lng]), [INSIDE, [36.1, 129.38]]);
});

test('한 쪽이라도 실패하면 실패로 돌려준다', async () => {
    const { fetchImpl } = fakeFetch([page([raw(...INSIDE)], 150), page([], 150, '22')]);
    const result = await requestCctv({ key: 'k', fetchImpl });
    assert.equal(result.ok, false);
    assert.equal(result.code, '22');
    assert.deepEqual(result.items, []);
});

test('첫 쪽이 실패하면 나머지는 요청하지 않는다', async () => {
    const { fetchImpl, calls } = fakeFetch([page([], 0, '30')]);
    const result = await requestCctv({ key: 'k', fetchImpl });
    assert.equal(result.ok, false);
    assert.equal(calls.length, 1);
});

function fakeResponse() {
    const output = { headers: {} };
    const response = {
        setHeader(name, value) { output.headers[name] = value; return response; },
        status(code) { output.status = code; return response; },
        json(body) { output.body = body; return response; },
    };
    return { response, output };
}
const get = { method: 'GET', url: '/api/cctv' };

test('GET이 아니면 405', async () => {
    const { response, output } = fakeResponse();
    await createCctvHandler({ getKey: () => 'k', lookup: async () => assert.fail('호출하면 안 됨') })({ method: 'POST', url: '/api/cctv' }, response);
    assert.equal(output.status, 405);
    assert.equal(output.headers.Allow, 'GET');
});

test('인증키가 없으면 조회하지 않고 503', async () => {
    for (const key of [undefined, '', '   ']) {
        const { response, output } = fakeResponse();
        await createCctvHandler({ getKey: () => key, lookup: async () => assert.fail('호출하면 안 됨') })(get, response);
        assert.equal(output.status, 503);
        assert.deepEqual(output.body, { code: 'NO_KEY' });
    }
});

test('성공하면 개수, 카메라 수, 위치 목록을 돌려주고 하루 동안 재사용한다', async () => {
    const { response, output } = fakeResponse();
    const items = [toCctv(raw(...INSIDE, '생활방범', '2')), toCctv(raw(36.1, 129.38, '어린이보호', '3'))];
    const lookup = async ({ key }) => {
        assert.equal(key, 'my-key'); // 앞뒤 공백을 떼고 넘긴다
        return { ok: true, code: '0', total: 1594, items };
    };
    await createCctvHandler({ getKey: () => ' my-key ', lookup })(get, response);

    assert.equal(output.status, 200);
    assert.deepEqual(output.body, { count: 2, cameras: 5, items });
    assert.match(output.headers['Cache-Control'], /s-maxage=86400/);
});

test('조회에 실패하면 502이고 인증키를 내보내지 않는다', async () => {
    const failed = fakeResponse();
    await createCctvHandler({ getKey: () => 'secret-key', lookup: async () => ({ ok: false, code: '30', items: [] }) })(get, failed.response);
    assert.equal(failed.output.status, 502);
    assert.deepEqual(failed.output.body, { code: 'UPSTREAM_ERROR', upstreamCode: '30' });

    const thrown = fakeResponse();
    await createCctvHandler({ getKey: () => 'secret-key', lookup: async () => { throw new Error('fetch failed: ...serviceKey=secret-key'); } })(get, thrown.response);
    assert.equal(thrown.output.status, 502);
    assert.ok(!JSON.stringify(thrown.output.body).includes('secret-key'));
});
