import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import './Lodgement.scss';
import './Lodgement.css';
import FavoriteButton from '../../components/FavoriteButton/FavoriteButton';
import Navbar from '../../components/Navbar/Navbar';
import Carousel from '../../components/Carousel/Carousel';
import Tag from '../../components/Tag/Tag';
import Collapse from '../../components/Collapse/Collapse';
import Footer from '../../components/Footer/Footer';
import { rooms } from '../../utils/rooms';

const MAX_RATING = 5;

// 별 5개 중 평점만큼 색을 칠한다.
function Rating({ rating }) {
    return Array.from({ length: MAX_RATING }, (_, index) => {
        const color = index < rating ? 'star-red' : 'star-grey';
        return <i className={`fa-solid fa-star star ${color}`} key={index}></i>;
    });
}

function Lodgement() {
    const navigate = useNavigate();
    const { id } = useParams();
    const room = rooms.find((candidate) => candidate.id === id);

    // 없는 방의 주소로 들어오면 404 페이지로 보낸다.
    useEffect(() => {
        if (!room) navigate('/404');
    }, [room, navigate]);

    if (!room) return null;

    return (
        <div className="App-page">
            <header>
                <Navbar />
                <Carousel pictures={room.pictures} />
            </header>
            <main>
                <div className="lodgement-main-content">
                    <div className="lodgement-title-description">
                        <div className="lodgement-heading">
                            <h1 className="lodgement-title">{room.title}</h1>
                            <FavoriteButton id={room.id} title={room.title} />
                        </div>
                        <p className="lodgement-location">{room.address}</p>
                        <dl className="lodgement-price">
                            <div><dt>보증금</dt><dd>{room.deposit}만원</dd></div>
                            <div><dt>월세</dt><dd>{room.monthlyRent}만원</dd></div>
                            <div><dt>관리비</dt><dd>{room.maintenanceFee}만원</dd></div>
                        </dl>
                        <div className="lodgement-tags">
                            {room.tags.map((tag, index) => <Tag key={index} name={tag} />)}
                        </div>
                    </div>
                    <div className="lodgement-description-host-notation">
                        <div className="lodgement-host">
                            <h4 className="lodgement-host-name">{room.host.name}</h4>
                            <img className="lodgement-host-image" src={room.host.picture} alt={room.host.name} />
                        </div>
                        <div className="lodgement-notation">
                            <Rating rating={room.rating} />
                        </div>
                    </div>
                </div>
                <div className="lodgement-description-collapses">
                    <Collapse title="상세 설명" text={room.description} />
                    <Collapse title="옵션" text={room.options.join('\n')} />
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default Lodgement;
