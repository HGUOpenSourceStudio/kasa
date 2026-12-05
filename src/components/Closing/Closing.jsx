import { useState } from 'react';
import './Closing.css';
import Reveal from '../Reveal/Reveal';
import { ISSUES_URL } from '../../utils/links';
import { prefersReducedMotion } from '../../utils/motion';
import { uiImage } from '../../utils/images';

function Closing() {
    const [videoFailed, setVideoFailed] = useState(false);
    const showVideo = !videoFailed && !prefersReducedMotion();

    return (
        <section className="closing" style={uiImage('closing', '#3b4560', '#14131a')}>
            {showVideo && (
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="none"
                    aria-hidden="true"
                    poster="/images/ui/closing.jpg"
                    src="/videos/closing.mp4"
                    onError={() => setVideoFailed(true)}
                />
            )}
            <div className="closing-shade"></div>
            <Reveal className="closing-content">
                <h2>다음 방,<br />같이 찾아봐요.</h2>
                <a className="pill" href={ISSUES_URL} target="_blank" rel="noreferrer">문의하기</a>
            </Reveal>
        </section>
    );
}

export default Closing;
