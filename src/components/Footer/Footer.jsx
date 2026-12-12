import { Link } from 'react-router-dom';
import { ZONES } from '../../utils/rooms';
import { ISSUES_URL, REPO_URL } from '../../utils/links';

// 묶음 제목과 링크는 여러 번 나오므로 클래스를 한 곳에 둔다.
const HEADING = 'm-0 mb-4 text-[13px] font-normal text-bg';
const LINK = 'block py-1 text-inherit no-underline hover:text-bg';

function Footer() {
    return (
        <footer className="w-full bg-navy pb-8 pt-24 text-navy-muted">
            <div className="wrap grid grid-cols-2 gap-8 md:grid-cols-[2fr_repeat(3,1fr)]">
                <div>
                    <span className="wordmark inline-block text-bg">HOMEZ</span>
                    <p>대학가 자취방을 한눈에 비교하는<br />학생 팀 프로젝트</p>
                </div>
                <div>
                    <h2 className={HEADING}>둘러보기</h2>
                    <Link className={LINK} to="/">전체 방</Link>
                    <Link className={LINK} to="/map">지도</Link>
                    <Link className={LINK} to="/favorites">찜한 방</Link>
                </div>
                <div>
                    <h2 className={HEADING}>지역</h2>
                    {ZONES.map((zone) => (
                        <Link className={LINK} key={zone} to={`/?zone=${encodeURIComponent(zone)}`}>{zone}</Link>
                    ))}
                </div>
                <div>
                    <h2 className={HEADING}>팀 구해줘 홈즈</h2>
                    <Link className={LINK} to="/about">소개</Link>
                    <a className={LINK} href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a>
                    <a className={LINK} href={ISSUES_URL} target="_blank" rel="noreferrer">문의하기</a>
                </div>
            </div>
            <p className="wrap mt-24 break-keep text-[13px]">© 2026 구해줘 홈즈 · Based on Kasa (MIT) · 매물 일부는 다방 등록 매물(2026년 12월 10일 기준), 나머지는 예시이며 배경 영상과 사진은 AI 생성 이미지입니다.</p>
        </footer>
    );
}

export default Footer;
