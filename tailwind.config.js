/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./src/**/*.{js,jsx}', './public/index.html'],
    // 기존 스타일이 브라우저 기본값을 전제로 쓰여 있어서, Tailwind의 초기화(Preflight)는 켜지 않는다.
    corePlugins: { preflight: false },
    theme: {
        extend: {
            // 색과 글꼴의 실제 값은 src/theme.css의 변수 한 곳에서 관리한다.
            colors: {
                bg: 'var(--bg)',
                paper: 'var(--paper)',
                ink: 'var(--ink)',
                muted: 'var(--muted)',
                navy: 'var(--navy)',
                line: 'var(--line)',
                heart: 'var(--heart)',
                danger: 'var(--danger)',
                'navy-muted': '#a9a493',
            },
            fontFamily: {
                serif: 'var(--serif)',
                sans: 'var(--sans)',
            },
            borderRadius: {
                DEFAULT: 'var(--radius)',
            },
        },
    },
    plugins: [],
};
