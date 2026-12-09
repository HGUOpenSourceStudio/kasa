// 개발 서버(npm run dev)에서도 /api/* 주소가 동작하게 한다.
// 배포 환경에서는 Vercel이 api/ 폴더의 함수를 직접 실행하므로 이 파일은 쓰이지 않는다.
const FUNCTIONS = ['rent-index', 'rent-deals', 'cctv'];

module.exports = (app) => {
    FUNCTIONS.forEach((name) => {
        app.all(`/api/${name}`, async (request, response, next) => {
            try {
                const { default: handler } = await import(`../api/${name}.mjs`);
                await handler(request, response);
            } catch (error) {
                next(error);
            }
        });
    });
};
