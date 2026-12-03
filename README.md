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

지역 비교 구역의 "포항 월세 추이"는 한국부동산원 R-ONE **월세가격지수** API에서 받아 옵니다.
브라우저가 직접 호출하지 않고 서버 함수(`api/rent-index.mjs`)가 대신 호출합니다.

- `npm run dev`만 실행하면 `/api/rent-index`도 함께 동작합니다.
- 인증키는 선택입니다. 없으면 최근 5건까지만 받습니다. 더 긴 기간이 필요하면 R-ONE에서 발급받은 키를 `RONE_API_KEY`로 넣습니다(로컬은 `.env.local`, 배포는 Vercel 환경변수). 이 파일은 커밋하지 않습니다.

국토교통부 전월세 실거래가 API는 후보로 테스트만 했습니다(`scripts/test-rent-api.mjs`).

## 주요 변경 사항

- 프랑스 숙소 앱을 한국어 자취방 앱으로 변경
- 지역 다중 선택과 조건 필터 (URL에 유지)
- 지도 페이지 `/map`, 찜 목록
- 포항 북구·남구 월세가격지수 추이 (R-ONE Open API)
- 첫 화면 디자인 개편

매물, 지역 평균, 후기는 **예시 데이터**이며 실제 정보가 아닙니다. 영상과 이미지는 생성형 AI로 만들었습니다.

## 출처와 라이선스

[m4thieugit/kasa.openclassrooms](https://github.com/m4thieugit/kasa.openclassrooms) (Copyright (c) 2024 Mathieu)의 fork이며 [MIT License](LICENSE)를 따릅니다.

기여 방법은 [CONTRIBUTING.md](CONTRIBUTING.md)를 읽어 주세요.
