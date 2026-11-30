# Homez — 대학가 자취방 찾기

포항 대학가의 자취방을 지역과 조건으로 비교하는 React 웹앱입니다. 서버와 DB 없이 동작합니다.
팀 "구해줘 홈즈": 송준선, 임규민

## 배포 주소

https://kasa-92qg.vercel.app

## 실행 방법

Node.js 22가 필요합니다.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Open API 호출 테스트

국토교통부 전월세 실거래가 API(공공데이터포털)를 호출합니다. `.env.local`에 `DATA_GO_KR_SERVICE_KEY=발급받은_Decoding_키`를 넣고 실행하세요. 이 파일은 커밋하지 않습니다.

```bash
node --env-file=.env.local scripts/test-rent-api.mjs 47113 202610
```

## 주요 변경 사항

- 프랑스 숙소 앱을 한국어 자취방 앱으로 변경
- 지역 다중 선택과 조건 필터 (URL에 유지)
- 지도 페이지 `/map`, 찜 목록
- 첫 화면 디자인 개편

매물, 지역 평균, 후기는 **예시 데이터**이며 실제 정보가 아닙니다. 영상과 이미지는 생성형 AI로 만들었습니다.

## 출처와 라이선스

[m4thieugit/kasa.openclassrooms](https://github.com/m4thieugit/kasa.openclassrooms) (Copyright (c) 2024 Mathieu)의 fork이며 [MIT License](LICENSE)를 따릅니다.

기여 방법은 [CONTRIBUTING.md](CONTRIBUTING.md)를 읽어 주세요.
