import { useEffect } from 'react';
import { prefersReducedMotion } from '../utils/motion';

// 요소마다 갱신 함수를 등록해 두고, 스크롤 이벤트 하나로 한 프레임에 한 번씩만 부른다.
const watchers = new Map();
let frame = null;

function runWatchers() {
    frame = null;
    const viewportHeight = window.innerHeight;
    watchers.forEach((update, element) => update(element, viewportHeight));
}

function schedule() {
    if (frame === null) frame = window.requestAnimationFrame(runWatchers);
}

// 스크롤할 때마다 update(element, viewportHeight)를 부른다.
// update는 컴포넌트 밖에 정의한 함수여야 한다. 움직임 줄이기를 켠 사용자에게는 동작하지 않는다.
export default function useOnScroll(ref, update) {
    useEffect(() => {
        const element = ref.current;
        if (!element || prefersReducedMotion()) return undefined;

        if (watchers.size === 0) {
            window.addEventListener('scroll', schedule, { passive: true });
            window.addEventListener('resize', schedule);
        }
        watchers.set(element, update);
        update(element, window.innerHeight);

        return () => {
            watchers.delete(element);
            if (watchers.size === 0) {
                window.removeEventListener('scroll', schedule);
                window.removeEventListener('resize', schedule);
            }
        };
    }, [ref, update]);
}

const clamp = (value) => Math.min(Math.max(value, 0), 1);

// 첫 화면을 지나는 동안의 진행도로 --hero-shift(스크롤의 절반만큼 이동)와 --hero-fade(1에서 0)를 적는다.
export function setScrollAway(element, viewportHeight) {
    const progress = clamp(window.scrollY / viewportHeight);
    element.style.setProperty('--hero-shift', `${(progress * viewportHeight * 0.5).toFixed(1)}px`);
    element.style.setProperty('--hero-fade', (1 - progress).toFixed(3));
}

// 요소가 화면 아래에서 올라오는 정도를 0~1로 --enter에 적는다. 윗변이 화면 위쪽 15%에 닿으면 1이다.
export function setEnterProgress(element, viewportHeight) {
    const { top } = element.getBoundingClientRect();
    const progress = clamp((viewportHeight - top) / (viewportHeight * 0.85));
    element.style.setProperty('--enter', progress.toFixed(3));
}
