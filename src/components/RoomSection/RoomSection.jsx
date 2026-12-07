import { useRef } from 'react';
import { Link } from 'react-router-dom';
import './RoomSection.css';
import Reveal from '../Reveal/Reveal';
import FavoriteButton from '../FavoriteButton/FavoriteButton';
import { formatPrice } from '../../utils/rooms';
import { useRentDeals } from '../RentDeals/RentDealsContext';
import useOnScroll, { setEnterProgress } from '../../hooks/useOnScroll';

const SHOWN_OPTIONS = 4;

// 홈에서 방 하나가 한 화면을 차지한다. 내부 사진을 크게, 건물 사진을 옆에 엇갈리게 놓고
// 이름과 금액은 사진 위에 올린다. flip이면 좌우를 뒤집어 방마다 번갈아 보이게 한다.
function RoomSection({ room, includeFee = false, flip = false }) {
    const photos = useRef(null);
    // 화면에 들어오는 동안 사진 틀이 커진다.
    useOnScroll(photos, setEnterProgress);

    const detailPath = `/lodgement/${room.id}`;
    const [interiorPhoto] = room.pictures;
    const shownOptions = room.options.slice(0, SHOWN_OPTIONS);
    const hiddenCount = room.options.length - shownOptions.length;

    // 그 동네의 실제 월세 계약 수준. 받지 못했거나 거래가 없으면 보여 주지 않는다.
    const { status, deal, months } = useRentDeals(room.zone);
    const showDeal = status === 'ready' && deal !== null && deal.count > 0;

    return (
        <Reveal as="article" className={flip ? 'room flip' : 'room'} aria-label={room.title}>
            <div className="room-photos" ref={photos}>
                <div className="room-photo room-photo-main">
                    <img src={interiorPhoto} alt="" loading="lazy" />
                    <div className="room-caption">
                        <h2 className="room-title"><Link to={detailPath}>{room.title}</Link></h2>
                        <p className="room-price">
                            {formatPrice(room, includeFee)} <span>만원 · {room.zone} · {room.tags[0]}</span>
                        </p>
                        {showDeal && (
                            <p className="m-0 mt-1 text-[13px] opacity-85">
                                {room.zone} 실거래 월세 중앙값 {deal.medianRent}만원 · 최근 {months}개월 {deal.count}건
                            </p>
                        )}
                        <Link className="arrow-link on-photo" to={detailPath}>자세히 보기</Link>
                    </div>
                    <FavoriteButton id={room.id} title={room.title} className="room-favorite" />
                </div>
                <div className="room-photo room-photo-side">
                    <img src={room.cover} alt="" loading="lazy" />
                </div>
            </div>
            <p className="room-options">
                {shownOptions.join(' · ')}{hiddenCount > 0 && ` 외 ${hiddenCount}`}
                {!includeFee && ` · 관리비 ${room.maintenanceFee}만원 별도`}
            </p>
        </Reveal>
    );
}

export default RoomSection;
