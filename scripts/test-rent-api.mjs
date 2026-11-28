// 전월세 실거래가 API를 실제로 호출해 확인한다.
// 사용법: node --env-file=.env.local scripts/test-rent-api.mjs [LAWD_CD] [DEAL_YMD]
import axios from 'axios';
import { parseRentResponse, redact } from './rent-api.mjs';

const BASE_URL = 'https://apis.data.go.kr/1613000';
const SERVICES = [
    { id: 'SHRent', label: '단독/다가구' },
    { id: 'RHRent', label: '연립다세대' },
    { id: 'OffiRent', label: '오피스텔' },
];

const [lawdCode = '47113', dealMonth = '202610'] = process.argv.slice(2);
const key = (process.env.DATA_GO_KR_SERVICE_KEY ?? '').trim();
const print = (text) => console.log(redact(text, key));

if (!key) {
    console.error('DATA_GO_KR_SERVICE_KEY가 없습니다. .env.local에 Decoding 키를 넣고 --env-file로 실행하세요.');
    process.exit(1);
}
if (!/^\d{5}$/.test(lawdCode) || !/^\d{6}$/.test(dealMonth)) {
    console.error('LAWD_CD는 숫자 5자리, DEAL_YMD는 숫자 6자리(YYYYMM)여야 합니다.');
    process.exit(1);
}

async function callService({ id, label }) {
    const url = `${BASE_URL}/RTMSDataSvc${id}/getRTMSDataSvc${id}`;
    const params = { LAWD_CD: lawdCode, DEAL_YMD: dealMonth, numOfRows: 10, pageNo: 1 };

    print(`\n[${label}] GET ${url}?serviceKey={인증키}`);
    print(`Parameter: ${JSON.stringify(params)}`);

    try {
        const response = await axios.get(url, {
            params: { serviceKey: key, ...params },
            timeout: 30000,
            // 지정하지 않으면 Axios의 기본 Accept 때문에 서버가 JSON으로 응답한다.
            headers: { Accept: 'application/xml' },
            responseType: 'text',
            // 4xx, 5xx도 본문의 오류 코드를 읽기 위해 예외로 처리하지 않는다.
            validateStatus: () => true,
        });
        const result = parseRentResponse(response.data);

        print(`HTTP ${response.status} | 결과 코드 ${result.code || '-'} ${result.message}`);
        if (!result.ok) return false;

        print(`전체 ${result.totalCount}건, 앞의 2건 (XML을 JSON으로 변환, 지번 제외):`);
        print(JSON.stringify(result.items.slice(0, 2), null, 2));
        return true;
    } catch (error) {
        print(`요청 실패: ${error.code ?? ''} ${error.message}`);
        return false;
    }
}

print(`호출 시각: ${new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })} (KST)`);

let succeeded = 0;
for (const service of SERVICES) {
    if (await callService(service)) succeeded += 1;
}

print(`\n결과: ${SERVICES.length}개 중 ${succeeded}개 성공`);
process.exitCode = succeeded === SERVICES.length ? 0 : 1;
