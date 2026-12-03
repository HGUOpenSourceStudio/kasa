// 개발 서버(npm run dev)에서도 /api/rent-index가 동작하게 한다.
// 배포 환경에서는 Vercel이 api/ 폴더의 함수를 직접 실행하므로 이 파일은 쓰이지 않는다.
module.exports = (app) => {
    app.all('/api/rent-index', async (request, response, next) => {
        try {
            const { default: handler } = await import('../api/rent-index.mjs');
            await handler(request, response);
        } catch (error) {
            next(error);
        }
    });
};
