# Homez — 대학가 자취방 찾기

포항 대학가의 자취방을 동네와 조건으로 비교하고, 공공 Open API의 실거래 월세·월세가격지수·CCTV 위치를 함께 보여 주는 React 웹앱입니다.
DB 없이 동작하며, Open API는 Vercel 서버 함수가 대신 호출합니다.
팀 "구해줘 홈즈"(11조): 송준선, 임규민

## 배포 주소

https://kasa-92qg.vercel.app

`main` 브랜치에 병합되면 Vercel이 자동으로 배포합니다. PR마다 미리보기 주소도 만들어집니다.

## 주요 기능

| 기능 | 내용 | 주소 |
|---|---|---|
| 방 목록과 상세 | 예시 매물 12건의 보증금·월세·관리비·옵션. 없는 방 주소로 들어오면 404 | `/`, `/lodgement/:id` |
| 동네 다중 선택 필터 | 한동대 앞·양덕동·장성동을 여러 개 골라 비교 | `/?zone=양덕동&zone=장성동` |
| 조건 필터 | 종류, 보증금 상한, 월세 범위(직접 입력, 입력 검증), 옵션, 관리비 포함 금액 보기 | `/?type=…&minRent=…` |
| 지도 | Leaflet과 OpenStreetMap으로 필터 결과를 마커로 표시, 팝업에서 상세로 이동 | `/map` |
| 찜 | 하트로 저장, 브라우저(localStorage)에만 보관 | `/favorites` |
| 동네 실거래 월세 | 국토교통부 전월세 실거래가 Open API로 최근 3개월 월세 계약의 동네별 중앙값과 건수 | 방 목록, 상세 |
| 포항 월세 추이 | 한국부동산원 R-ONE 월세가격지수 Open API로 포항 북구·남구 추이 그래프 | 홈 |
| 지도 CCTV 레이어 | 행정안전부 CCTV정보 조회서비스 Open API로 매물 주변 CCTV 위치를 켜고 끄며 확인 | `/map` |

## 차별성

- **한동대 주변 자취방에 맞춘 정보**: 보증금·월세·관리비를 만원 단위로 나란히 보여 주고, "관리비 포함"을 켜면 금액과 필터가 모두 월세+관리비 기준으로 바뀝니다.
- **예시 가격 옆에 실제 시세**: 방마다 그 동네의 실제 월세 계약 중앙값을 함께 보여 줘, 가격이 동네 수준에 비해 어떤지 판단할 수 있습니다. 개별 거래 내역은 내보내지 않고 중앙값과 건수만 씁니다.
- **공유할 수 있는 검색 조건**: 모든 필터가 주소(URL)에 저장되어 새로고침, 뒤로 가기, 링크 공유에도 그대로 유지되고, 목록과 지도가 항상 같은 결과를 보여 줍니다.
- **가입 없이 사용**: 로그인 없이 찜 목록을 쓸 수 있습니다.

## 사용 기술

| 구분 | 기술 |
|---|---|
| 화면 | React 18, React Router 6, Create React App 5 |
| CSS Framework | **Tailwind CSS 3** (유틸리티 클래스, 색·글꼴은 `src/theme.css`의 CSS 변수와 연결), Sass(원본 스타일 일부) |
| 지도 | Leaflet 1.9, react-leaflet 4, OpenStreetMap 타일 |
| API 호출 | Axios, Vercel Functions(`api/`) |
| 기타 | Lenis(부드러운 스크롤), Font Awesome 아이콘 |
| 테스트·CI | Jest, React Testing Library, Node.js test runner, GitHub Actions |

## 실행 방법

Node.js 22가 필요합니다

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm test -- --watchAll=false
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

지도 페이지의 "CCTV 위치 보기"는 행정안전부 **CCTV정보 조회서비스** API에서 받아 옵니다.
서버 함수(`api/cctv.mjs`)가 포항시(개방자치단체코드 5020000) CCTV를 모두 조회한 뒤, 매물 주변 범위 안의 좌표·설치 목적·카메라 수만 돌려줍니다. 주소와 관리기관 연락처는 내보내지 않습니다.

- 실거래가와 같은 `DATA_GO_KR_SERVICE_KEY`를 씁니다. 공공데이터포털에서 이 API도 활용신청해야 합니다.
- 좌표는 기관이 등록한 값이라 실제 위치와 다를 수 있습니다.

인증키는 저장소에 올리지 않습니다. `.env.local`은 `.gitignore`에 들어 있습니다.

## 원본에서 바뀐 점

- 프랑스 숙소 앱을 한국어 자취방 앱으로 변경
- 클래스 컴포넌트를 함수 컴포넌트로 전환
- 지역 다중 선택과 조건 필터 (URL에 유지)
- 지도 페이지 `/map`, 찜 목록
- 포항 북구·남구 월세가격지수 추이 (R-ONE Open API)
- 동네별 실거래 월세 중앙값 (국토교통부 전월세 실거래가 Open API)
- 지도 CCTV 위치 레이어 (행정안전부 CCTV정보 조회서비스 Open API)
- Tailwind CSS 도입, 홈과 상세 페이지 디자인 개편 (화면을 채우는 사진과 영상, 스크롤 연출)
- 휴대폰 접이식 메뉴, 태블릿·휴대폰 화면 대응

매물은 **예시 데이터**이며 실제 정보가 아닙니다. 영상과 방 사진은 생성형 AI로 만들었습니다.

## 팀원별 담당

| 팀원 | 담당 |
|---|---|
| 송준선 | 기능 범위와 설계, 목록 구조 개선(함수 컴포넌트 전환), 한국형 데이터, 지역·조건 필터, 지도 페이지와 CCTV 레이어 구현, Open API 3종 연동(서버 함수 포함), Tailwind CSS 도입, 월세 입력 검증, 디자인 개편, 테스트와 CI, 협업 규칙, PR 작성 |
| 임규민 | 지도 링크 수정, 방·건물 이미지 생성과 교체, Vercel 프로젝트와 환경변수 관리, PR 리뷰·승인·병합, 발표 |

## 출처와 라이선스

[m4thieugit/kasa.openclassrooms](https://github.com/m4thieugit/kasa.openclassrooms) (Copyright (c) 2024 Mathieu)의 fork이며 [MIT License](LICENSE)를 따릅니다.

화면 구성과 스크롤 연출은 [Velaa Private Island](https://www.velaaprivateisland.com/) 웹사이트를 참고해 직접 구현했습니다. 부드러운 스크롤에는 [Lenis](https://github.com/darkroomengineering/lenis)(MIT)를 사용합니다.
지도 데이터는 © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors(ODbL)입니다.

기여 방법은 [CONTRIBUTING.md](CONTRIBUTING.md)를 읽어 주세요.
