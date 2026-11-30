import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRentResponse, redact } from './rent-api.mjs';

const ok = (items, total) => `<?xml version="1.0" encoding="UTF-8"?><response>
<header><resultCode>000</resultCode><resultMsg>OK</resultMsg></header>
<body><items>${items}</items><numOfRows>3</numOfRows><pageNo>1</pageNo><totalCount>${total}</totalCount></body></response>`;

const gatewayError = (code, message) => `<OpenAPI_ServiceResponse><cmmMsgHeader>
<errMsg>${message}</errMsg><returnAuthMsg>설명</returnAuthMsg><returnReasonCode>${code}</returnReasonCode>
</cmmMsgHeader></OpenAPI_ServiceResponse>`;

test('성공 응답에서 건수와 항목을 읽는다', () => {
    const item = '<item><umdNm>양덕동</umdNm><deposit>1,000</deposit><monthlyRent>45</monthlyRent></item>';
    const result = parseRentResponse(ok(item, 12));
    assert.equal(result.ok, true);
    assert.equal(result.code, '000');
    assert.equal(result.totalCount, 12);
    assert.deepEqual(result.items, [{ umdNm: '양덕동', deposit: '1,000', monthlyRent: '45' }]);
});

test('지번은 결과에서 뺀다', () => {
    const item = '<item><jibun>123-4</jibun><umdNm> 장성동 </umdNm><mhouseNm>A&amp;B</mhouseNm></item>';
    assert.deepEqual(parseRentResponse(ok(item, 1)).items, [{ umdNm: '장성동', mhouseNm: 'A&B' }]);
});

test('거래가 없어도 성공으로 본다', () => {
    const result = parseRentResponse(ok('', 0));
    assert.equal(result.ok, true);
    assert.equal(result.totalCount, 0);
    assert.deepEqual(result.items, []);
});

test('등록되지 않은 키(30)는 실패', () => {
    const result = parseRentResponse(gatewayError('30', 'SERVICE_KEY_IS_NOT_REGISTERED_ERROR'));
    assert.equal(result.ok, false);
    assert.equal(result.code, '30');
    assert.equal(result.message, 'SERVICE_KEY_IS_NOT_REGISTERED_ERROR');
});

test('HTTP_ERROR(04)는 실패', () => {
    const result = parseRentResponse(gatewayError('04', 'HTTP_ERROR'));
    assert.equal(result.ok, false);
    assert.equal(result.code, '04');
});

test('XML이 아닌 응답은 실패', () => {
    for (const body of ['', 'Unexpected errors', '<html></html>', undefined]) {
        assert.equal(parseRentResponse(body).ok, false);
    }
});

test('출력 문자열에서 키를 원문과 인코딩 형태 모두 가린다', () => {
    const key = 'ab+c/d=';
    assert.equal(redact(`k=${key}&e=${encodeURIComponent(key)}`, key), 'k={인증키}&e={인증키}');
    assert.equal(redact('그대로', ''), '그대로');
});
