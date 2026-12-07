# Homez — 대학가 자취방 찾기

포항 대학가의 자취방을 지역과 조건으로 비교하는 React 웹앱입니다. 서버와 DB 없이 동작합니다.
팀 "구해줘 홈즈": 송준선, 임규민

## 배포 주소

https://kasa-92qg.vercel.app

## 실행 방법

Node.js 22가 필요합니다

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Open API

홈의 "포항 월세 추이" 구역은 한국부동산원 R-ONE **월세가격지수** API에서 받아 옵니다.
브라우저가 직접 호출하지 않고 서버 함수(`api/rent-index.mjs`)가 대신 호출합니다.

- `npm run dev`만 실행하면 `/api/rent-index`도 함께 동작합니다.
- 인증키는 선택입니다. 없으면 최근 5건까지만 받습니다. 더 긴 기간이 필요하면 R-ONE에서 발급받은 키를 `RONE_API_KEY`로 넣습니다(로컬은 `.env.local`, 배포는 Vercel 환경변수). 이 파일은 커밋하지 않습니다.

방 화면과 상세 페이지의 "동네 실거래 월세"는 국토교통부 **전월세 실거래가** API(단독·다가구, 연립·다세대, 오피스텔)에서 받아 옵니다.
서버 함수(`api/rent-deals.mjs`)가 최근 석 달의 월세 계약을 모아 동네별 건수와 중앙값만 돌려주며, 개별 거래 내역은 내보내지 않습니다.

- 이 API는 인증키가 반드시 필요합니다. 공공데이터포털에서 발급받은 Decoding 키를 `DATA_GO_KR_SERVICE_KEY`로 넣습니다(로컬은 `.env.local`, 배포는 Vercel 환경변수).
- 키가 없으면 이 정보만 빠지고 나머지 화면은 그대로 동작합니다.
- 응답을 직접 확인하려면 `node --env-file=.env.local scripts/test-rent-api.mjs`를 실행합니다.

## 주요 변경 사항

- 프랑스 숙소 앱을 한국어 자취방 앱으로 변경
- 지역 다중 선택과 조건 필터 (URL에 유지)
- 지도 페이지 `/map`, 찜 목록
- 포항 북구·남구 월세가격지수 추이 (R-ONE Open API)
- 동네별 실거래 월세 중앙값 (국토교통부 전월세 실거래가 Open API)
- 홈과 상세 페이지 디자인 개편 (화면을 채우는 사진과 영상, 스크롤 연출)

매물은 **예시 데이터**이며 실제 정보가 아닙니다. 영상과 방 사진은 생성형 AI로 만들었습니다.

## 출처와 라이선스

[m4thieugit/kasa.openclassrooms](https://github.com/m4thieugit/kasa.openclassrooms) (Copyright (c) 2024 Mathieu)의 fork이며 [MIT License](LICENSE)를 따릅니다.

화면 구성과 스크롤 연출은 [Velaa Private Island](https://www.velaaprivateisland.com/) 웹사이트를 참고해 직접 구현했습니다. 부드러운 스크롤에는 [Lenis](https://github.com/darkroomengineering/lenis)(MIT)를 사용합니다.

기여 방법은 [CONTRIBUTING.md](CONTRIBUTING.md)를 읽어 주세요.
