import { Link, useLocation } from 'react-router-dom';

const BASE = 'inline-flex items-center gap-2 text-ink no-underline';
const BOXED = 'rounded border border-solid border-ink px-4 py-2 text-[13px] font-medium';
const PLAIN = 'py-1.5';

// 현재 필터(?zone=)를 유지한 채 지도 페이지로 이동한다.
// plain이면 테두리 없는 글자 링크로 보여 준다(필터 줄 안에서 사용).
function MapIcon({ plain = false }) {
    const { search } = useLocation();

    return (
        <Link className={`${BASE} ${plain ? PLAIN : BOXED}`} to={`/map${search}`}>
            <i className="fa-solid fa-map-location-dot" aria-hidden="true"></i>
            지도
        </Link>
    );
}

export default MapIcon;
