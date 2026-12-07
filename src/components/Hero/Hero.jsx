import { useRef, useState } from 'react';
import './Hero.css';
import { prefersReducedMotion } from '../../utils/motion';
import { uiImage } from '../../utils/images';
import useOnScroll, { setScrollAway } from '../../hooks/useOnScroll';

// 첫 화면은 영상만 보여 준다. 글은 다음 구역에서 시작한다.
function Hero() {
    const hero = useRef(null);
    const video = useRef(null);
    const [paused, setPaused] = useState(false);
    const [videoFailed, setVideoFailed] = useState(false);
    const showVideo = !prefersReducedMotion() && !videoFailed;
    // 첫 화면을 지나는 동안 영상이 스크롤의 절반 속도로 내려가며 사라진다.
    useOnScroll(hero, setScrollAway);

    const togglePlay = () => {
        if (paused) {
            // 브라우저가 재생을 막아도 오류가 나지 않게 한다.
            video.current?.play()?.catch?.(() => {});
        } else {
            video.current?.pause();
        }
        setPaused(!paused);
    };

    return (
        <section className="hero" ref={hero} aria-label="Homez 소개 영상">
            <div className="hero-media" style={uiImage('hero', '#6b5a4a', '#1f1e1c')}>
                {showVideo && (
                    <video ref={video} className="hero-video" autoPlay loop muted playsInline aria-hidden="true"
                        poster="/images/ui/hero.jpg" src="/videos/hero.mp4" onError={() => setVideoFailed(true)} />
                )}
                <div className="hero-shade"></div>
            </div>
            <span className="hero-credit">AI 생성 예시 영상</span>
            {showVideo && (
                <button type="button" className="hero-toggle" onClick={togglePlay}>
                    <i className={`fa-solid ${paused ? 'fa-play' : 'fa-pause'}`} aria-hidden="true"></i>
                    {paused ? '영상 재생' : '영상 정지'}
                </button>
            )}
        </section>
    );
}

export default Hero;
