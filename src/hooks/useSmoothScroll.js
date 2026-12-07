import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

// 이 훅을 쓰는 페이지가 떠 있는 동안 휠 스크롤에 관성을 준다.
// 움직임 줄이기를 켠 사용자에게는 Lenis가 스스로 효과를 끈다.
export default function useSmoothScroll() {
    useEffect(() => {
        const lenis = new Lenis({ autoRaf: true });
        return () => lenis.destroy();
    }, []);
}
