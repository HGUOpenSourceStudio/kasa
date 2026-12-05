import './Statement.css';
import Reveal from '../Reveal/Reveal';

// 글은 화면 가운데에 붙어 있고, 그 뒤로 세로 사진이 두 줄로 엇갈려 지나간다.
function Statement({ photos, children }) {
    const leftPhotos = photos.filter((_, index) => index % 2 === 0);
    const rightPhotos = photos.filter((_, index) => index % 2 === 1);

    const column = (list, className) => (
        <div className={className}>
            {list.map((photo) => (
                <Reveal className="statement-photo" key={photo}>
                    <img src={photo} alt="" loading="lazy" />
                </Reveal>
            ))}
        </div>
    );

    return (
        <section className="statement">
            <div className="statement-pin">
                <h1 className="title">{children}</h1>
            </div>
            {/* 사진은 분위기를 위한 것이라 보조 기술에는 알리지 않는다. */}
            <div className="statement-wall" aria-hidden="true">
                {column(leftPhotos, 'statement-column')}
                {column(rightPhotos, 'statement-column offset')}
            </div>
        </section>
    );
}

export default Statement;
