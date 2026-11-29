// 국토교통부 전월세 실거래가 API의 XML 응답을 읽는 함수들.

// 지번은 특정 건물을 알 수 있는 정보라 출력하지 않는다.
const HIDDEN_FIELDS = new Set(['jibun']);
const SUCCESS_CODES = new Set(['00', '000']);

const decode = (text) => text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();

const readTag = (xml, name) => {
    const found = xml.match(new RegExp(`<${name}>([^<]*)</${name}>`));
    return found ? decode(found[1]) : '';
};

const readItem = (xml) => Object.fromEntries(
    [...xml.matchAll(/<(\w+)>([^<]*)<\/\1>/g)]
        .filter(([, name]) => !HIDDEN_FIELDS.has(name))
        .map(([, name, value]) => [name, decode(value)]),
);

// HTTP 200이어도 본문이 오류일 수 있어 결과 코드로 성공을 판단한다.
export function parseRentResponse(body) {
    const xml = String(body ?? '');
    // 게이트웨이 오류(키, 서버 문제)는 returnReasonCode, 정상 처리는 resultCode를 쓴다.
    const gatewayCode = readTag(xml, 'returnReasonCode');
    const code = gatewayCode || readTag(xml, 'resultCode');
    const ok = !gatewayCode && SUCCESS_CODES.has(code);

    return {
        ok,
        code,
        message: readTag(xml, gatewayCode ? 'errMsg' : 'resultMsg') || (code ? '' : '알 수 없는 응답 형식'),
        totalCount: ok ? Number(readTag(xml, 'totalCount')) : 0,
        items: ok ? [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => readItem(item)) : [],
    };
}

// 화면에 출력하기 전에 인증키를 가린다.
export function redact(text, key) {
    if (!key) return text;
    return text.replaceAll(key, '{인증키}').replaceAll(encodeURIComponent(key), '{인증키}');
}
