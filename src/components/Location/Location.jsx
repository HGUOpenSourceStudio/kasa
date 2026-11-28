import { Link } from 'react-router-dom';
import './Location.scss';
import './Location.css';
import FavoriteButton from '../FavoriteButton/FavoriteButton';
import { formatPrice } from '../../utils/rooms';

// room-N.jpg가 있으면 그 사진을, 없으면 아래 겹의 기본 그림을 보여준다.
export const roomBackground = (room) => {
    const photoNumber = room.cover.match(/room-(\d+)/)?.[1];

    if (!photoNumber) return `url(${room.cover})`;
    return `url(/images/ui/room-${photoNumber}.jpg), url(${room.cover})`;
};

// 목록에 보이는 방 카드 한 장
function Location({ room, includeFee = false }) {
    return (
        <article className="room-card">
            <Link className="App-main-location" style={{ backgroundImage: roomBackground(room) }} to={`/lodgement/${room.id}`}>
                <div className="App-main-location-overlay"></div>
                <span className="badge room-type">{room.tags[0]}</span>
                <div className="location-info">
                    <h3>{room.title}</h3>
                    <p>{formatPrice(room, includeFee)}</p>
                </div>
            </Link>
            <FavoriteButton id={room.id} title={room.title} className="room-favorite" />
        </article>
    );
}

export default Location;
