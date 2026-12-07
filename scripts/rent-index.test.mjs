import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS, buildRentIndexQuery, parseRentIndex } from './rent-index.mjs';
import { createRentIndexHandler } from '../api/rent-index.mjs';

const row = (month, value) => ({ WRTTIME_IDTFR_ID: month, DTA_VAL: value, CLS_FULLNM: '경북>포항시>북구', ITM_NM: '지수' });
const success = (rows) => ({
    SttsApiTblData: [
        { head: [{ list_total_count: rows.length }, { RESULT: { CODE: 'INFO-000', MESSAGE: '정상 처리되었습니다.' } }] },
        { row: rows },
    ],
});

test('성공 응답에서 월과 지수 값을 날짜순으로 읽는다', () => {
    const result = parseRentIndex(success([row('202607', 99.595542753787), row('202606', 100)]));
    assert.equal(result.ok, true);
    assert.equal(result.code, 'INFO-000');
    assert.deepEqual(result.items, [{ month: '2026-06', value: 100 }, { month: '2026-07', value: 99.6 }]);
});

test('문자열로 온 응답도 읽는다', () => {
    assert.equal(parseRentIndex(JSON.stringify(success([row('202606', 100)]))).items.length, 1);
});

test('데이터가 없다는 응답(INFO-200)은 빈 목록으로 본다', () => {
    const result = parseRentIndex({ RESULT: { CODE: 'INFO-200', MESSAGE: '해당하는 데이터가 없습니다.' } });
    assert.equal(result.ok, true);
    assert.deepEqual(result.items, []);
});

test('그 밖의 결과 코드와 알 수 없는 형식은 실패', () => {
    assert.equal(parseRentIndex({ RESULT: { CODE: 'ERROR-300', MESSAGE: '필수 값 누락' } }).ok, false);
    for (const body of ['', '<html></html>', undefined, {}, { SttsApiTblData: [] }]) {
        assert.equal(parseRentIndex(body).ok, false);
    }
});

test('숫자가 아닌 값이 든 행은 버린다', () => {
    const result = parseRentIndex(success([row('202606', 100), row('202607', null), row('2026', 99)]));
    assert.deepEqual(result.items, [{ month: '2026-06', value: 100 }]);
});

test('인증키가 없으면 최근 5개월 범위만 요청한다 (sample 모드는 5건까지)', () => {
    const query = buildRentIndexQuery(REGIONS.bukgu.id, { now: new Date(2026, 11, 3) });
    assert.equal(query.get('CLS_ID'), '520158');
    assert.equal(query.get('START_WRTTIME'), '202607');
    assert.equal(query.get('END_WRTTIME'), '202612');
    assert.equal(query.get('Type'), 'json');
    assert.equal(query.has('KEY'), false);
});

test('인증키가 있으면 24개월 범위를 요청하고 연도 경계를 넘긴다', () => {
    const query = buildRentIndexQuery(REGIONS.namgu.id, { now: new Date(2026, 0, 15), key: 'abc' });
    assert.equal(query.get('CLS_ID'), '520157');
    assert.equal(query.get('START_WRTTIME'), '202401');
    assert.equal(query.get('END_WRTTIME'), '202601');
    assert.equal(query.get('KEY'), 'abc');
});

// 서버 함수: 가짜 조회 함수로 응답 모양만 확인한다.
function call(handler, url, method = 'GET') {
    const response = {
        statusCode: 200,
        headers: {},
        setHeader(name, value) { this.headers[name] = value; },
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; },
    };
    return handler({ method, url }, response).then(() => response);
}

test('서버 함수는 지역 이름과 지수 목록을 돌려준다', async () => {
    const calls = [];
    const handler = createRentIndexHandler({
        getKey: () => undefined,
        lookup: async (regionId, options) => {
            calls.push([regionId, options.key]);
            return { status: 200, ok: true, code: 'INFO-000', items: [{ month: '2026-06', value: 100 }] };
        },
    });
    const response = await call(handler, '/api/rent-index?region=namgu');
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body, { region: '포항시 남구', sample: true, items: [{ month: '2026-06', value: 100 }] });
    assert.deepEqual(calls, [['520157', undefined]]);
});

test('서버 함수는 region이 없으면 북구로, 모르는 지역이면 400으로 답한다', async () => {
    const handler = createRentIndexHandler({ getKey: () => ' key ', lookup: async () => ({ status: 200, ok: true, code: 'INFO-000', items: [] }) });
    const fallback = await call(handler, '/api/rent-index');
    assert.equal(fallback.body.region, '포항시 북구');
    assert.equal(fallback.body.sample, false);
    assert.equal((await call(handler, '/api/rent-index?region=seoul')).statusCode, 400);
    assert.equal((await call(handler, '/api/rent-index', 'POST')).statusCode, 405);
});

test('서버 함수는 R-ONE 오류와 연결 실패를 502로 바꾸고 인증키를 노출하지 않는다', async () => {
    const failing = createRentIndexHandler({ getKey: () => 'secret-key', lookup: async () => ({ status: 200, ok: false, code: 'ERROR-290', items: [] }) });
    const failed = await call(failing, '/api/rent-index');
    assert.equal(failed.statusCode, 502);
    assert.deepEqual(failed.body, { code: 'UPSTREAM_ERROR', upstreamCode: 'ERROR-290' });

    const throwing = createRentIndexHandler({ getKey: () => 'secret-key', lookup: async () => { throw new Error('connect failed secret-key'); } });
    const thrown = await call(throwing, '/api/rent-index');
    assert.equal(thrown.statusCode, 502);
    assert.equal(JSON.stringify(thrown.body).includes('secret-key'), false);
});
