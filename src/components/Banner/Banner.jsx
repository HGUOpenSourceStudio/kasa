import './Banner.scss';

function Banner({ backgroundImage, textTitle }) {
    return (
        <div className="App-banner" style={{ backgroundImage: `url(${backgroundImage})` }}>
            <div className="App-banner-overlay"></div>
            <div className="App-banner-content">
                <h2 className="App-banner-title">{textTitle}</h2>
            </div>
        </div>
    );
}

export default Banner;
