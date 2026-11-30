import { useEffect, useState } from 'react';
import './Intro.css';
import logoWhite from '../../assets/img/logo-white.svg';
import { prefersReducedMotion } from '../../utils/motion';

const STORAGE_KEY = 'homez:intro';
const DURATION_MS = 1500;

// 저장소를 읽을 수 없으면 본 것으로 간주해 인트로를 건너뛴다.
const hasSeenIntro = () => {
    try {
        return window.sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch {
        return true;
    }
};

// 브라우저 세션당 한 번, 1.5초. 클릭하면 건너뛴다.
function Intro() {
    const [show, setShow] = useState(() => !hasSeenIntro() && !prefersReducedMotion());

    useEffect(() => {
        if (!show) return undefined;
        const timer = setTimeout(() => setShow(false), DURATION_MS);
        return () => clearTimeout(timer);
    }, [show]);

    useEffect(() => {
        try {
            window.sessionStorage.setItem(STORAGE_KEY, '1');
        } catch {
            // 저장이 막혀도 동작한다.
        }
    }, []);

    if (!show) return null;
    return (
        <button type="button" className="intro" aria-label="인트로 건너뛰기" onClick={() => setShow(false)}>
            <img src={logoWhite} alt="Homez" />
            <span>대학가 자취방 탐색</span>
        </button>
    );
}

export default Intro;
