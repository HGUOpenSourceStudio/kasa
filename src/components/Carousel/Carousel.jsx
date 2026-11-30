import { useState } from 'react';
import './Carousel.scss';

function Carousel({ pictures }) {
    const [position, setPosition] = useState(0);
    const total = pictures.length;
    const buttonStyle = { display: total > 1 ? 'block' : 'none' };

    // 처음과 끝은 서로 이어진다.
    const showPrevious = () => setPosition((current) => (current - 1 + total) % total);
    const showNext = () => setPosition((current) => (current + 1) % total);

    return (
        <div className="App-carousel" style={{ backgroundImage: `url(${pictures[position]})` }}>
            <div className="App-carousel-navigation">
                <div className="App-carousel-navigation-previous">
                    <i className="fa-solid fa-chevron-left" onClick={showPrevious} style={buttonStyle}></i>
                </div>
                <div className="App-carousel-navigation-next">
                    <i className="fa-solid fa-chevron-right" onClick={showNext} style={buttonStyle}></i>
                </div>
            </div>
            <div className="App-carousel-pagination">
                <p>{position + 1}/{total}</p>
            </div>
        </div>
    );
}

export default Carousel;
