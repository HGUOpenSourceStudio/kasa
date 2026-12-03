import { useEffect, useState } from 'react';

// 아래로 내리는 동안 true, 위로 올리거나 맨 위 근처에 있으면 false.
export default function useHiddenOnScrollDown(offset = 200) {
    const [hidden, setHidden] = useState(false);

    useEffect(() => {
        let lastY = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            // 손떨림 같은 작은 움직임에는 반응하지 않는다.
            if (Math.abs(y - lastY) < 6) return;
            setHidden(y > lastY && y > offset);
            lastY = y;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [offset]);

    return hidden;
}
