import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import './Navbar.scss';
import './Navbar.css';

import useScrolled from '../../hooks/useScrolled';
import useHiddenOnScrollDown from '../../hooks/useHiddenOnScrollDown';
import { useFavorites } from '../../utils/favorites';

// overlay: 홈에서만 사진 위에 투명하게 올라간다.
function Navbar({ overlay = false }) {
    const [open, setOpen] = useState(false);
    const scrolled = useScrolled();
    const { ids } = useFavorites();

    // 사진 위에 투명하게 보이는 상태
    const isTransparent = overlay && !scrolled && !open;
    // 홈에서는 아래로 내리는 동안 메뉴를 숨긴다. 메뉴를 펼친 동안에는 숨기지 않는다.
    const scrollingDown = useHiddenOnScrollDown();
    const isHidden = overlay && scrollingDown && !open;

    // 메뉴 아래에 붙는 필터 줄이 빈자리를 메울 수 있게 알려 준다.
    useEffect(() => {
        document.documentElement.classList.toggle('nav-hidden', isHidden);
        return () => document.documentElement.classList.remove('nav-hidden');
    }, [isHidden]);

    return (
        <div className={`site-header ${overlay ? 'overlay' : ''} ${isTransparent ? 'clear' : ''} ${isHidden ? 'hide' : ''}`}>
            <nav className="App-nav wrap">
                <button type="button" className="menu-toggle" aria-expanded={open} aria-label="메뉴" onClick={() => setOpen(!open)}>
                    <i className={`fa-solid ${open ? 'fa-xmark' : 'fa-bars'}`} aria-hidden="true"></i>
                </button>
                <ul className={`App-nav-list ${open ? 'open' : ''}`}>
                    <li className="App-nav-list-link"><NavLink to="/" end>방</NavLink></li>
                    <li className="App-nav-list-link"><NavLink to="/map">지도</NavLink></li>
                    <li className="App-nav-list-link"><NavLink to="/about">소개</NavLink></li>
                </ul>
                <Link className="App-nav-logo wordmark" to="/" aria-label="Homez 홈">HOMEZ</Link>
                <NavLink className="App-nav-favorites" to="/favorites">
                    <i className="fa-regular fa-heart" aria-hidden="true"></i> 찜 {ids.length > 0 && <b className="count">{ids.length}</b>}
                </NavLink>
            </nav>
        </div>
    );
}

export default Navbar;
