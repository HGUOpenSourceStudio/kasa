import { Link } from 'react-router-dom';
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
        <article className="relative">
            <Link
                className="relative block h-[340px] overflow-hidden rounded bg-[#d9cfc4] bg-cover bg-center bg-no-repeat no-underline transition-transform duration-[250ms] hover:-translate-y-1"
                style={{ backgroundImage: roomBackground(room) }}
                to={`/lodgement/${room.id}`}
            >
                <span className="badge absolute left-3.5 top-3.5">{room.tags[0]}</span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-b from-transparent to-black/75 px-[22px] pb-5 pt-12 text-white">
                    <h3 className="m-0 mb-1 break-keep text-[19px]">{room.title}</h3>
                    <p className="m-0 font-semibold">{formatPrice(room, includeFee)}</p>
                </div>
            </Link>
            <FavoriteButton id={room.id} title={room.title} className="absolute right-2.5 top-2.5" />
        </article>
    );
}

export default Location;
