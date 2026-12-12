import { useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';

import './Lodgement.css';
import FavoriteButton from '../../components/FavoriteButton/FavoriteButton';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import Reveal from '../../components/Reveal/Reveal';
import { rooms } from '../../utils/rooms';
import { useRentDeals } from '../../components/RentDeals/RentDealsContext';
import useOnScroll, { setEnterProgress, setScrollAway } from '../../hooks/useOnScroll';
import useSmoothScroll from '../../hooks/useSmoothScroll';

const MAX_RATING = 5;

// '2026-09' → 2026, 9
const yearOf = (month) => Number(month.slice(0, 4));
const monthOf = (month) => Number(month.slice(5));

// 실거래 요약을 불러오는 상태에 따라 정보 목록에 적을 글
function dealText(status, deal) {
    if (status === 'loading') return '불러오는 중…';
    if (status === 'error') return '불러오지 못했습니다';
    if (!deal || deal.count === 0) return '최근 거래 없음';
    return `중앙값 ${deal.medianRent}만원 · ${deal.count}건`;
}

// 별 5개 중 평점만큼 색을 칠한다.
function Rating({ rating }) {
    return Array.from({ length: MAX_RATING }, (_, index) => {
        const state = index < rating ? 'on' : 'off';
        return <i className={`fa-solid fa-star star ${state}`} key={index} aria-hidden="true"></i>;
    });
}

function Lodgement() {
    const navigate = useNavigate();
    const { id } = useParams();
    const room = rooms.find((candidate) => candidate.id === id);
    const { status: dealStatus, deal, from, to } = useRentDeals(room?.zone);

    const hero = useRef(null);
    const gallery = useRef(null);
    // 첫 사진은 스크롤의 절반 속도로 내려가며 사라지고, 사진 묶음은 화면에 들어오며 커진다.
    useOnScroll(hero, setScrollAway);
    useOnScroll(gallery, setEnterProgress);
    useSmoothScroll();

    // 없는 방의 주소로 들어오면 404 페이지로 보낸다.
    useEffect(() => {
        if (!room) navigate('/404');
    }, [room, navigate]);

    // 목록을 내려 보다가 들어와도 맨 위에서 시작한다.
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    if (!room) return null;

    const [mainPhoto, ...otherPhotos] = room.pictures;

    return (
        <div className="lodgement">
            <Navbar overlay />
            <main>
                <section className="lodgement-hero" ref={hero}>
                    <div className="lodgement-hero-media">
                        <img src={mainPhoto} alt={`${room.title} 내부 사진`} />
                    </div>
                    <div className="lodgement-hero-caption">
                        <div>
                            <p>{room.zone} · {room.tags[0]}</p>
                            <h1 className="title">{room.title}</h1>
                        </div>
                        <FavoriteButton id={room.id} title={room.title} />
                    </div>
                </section>

                <section className="lodgement-intro wrap">
                    <Reveal as="h2" className="title">보증금 {room.deposit}만원<br />월세 {room.monthlyRent}만원</Reveal>
                    <Reveal className="lodgement-intro-text">
                        <p className="lead">{room.description}</p>
                        <dl className="lodgement-facts">
                            <div><dt>관리비</dt><dd>{room.maintenanceFee}만원</dd></div>
                            {dealStatus !== 'off' && (
                                <div><dt>동네 실거래 월세</dt><dd>{dealText(dealStatus, deal)}</dd></div>
                            )}
                            <div><dt>준공</dt><dd>{room.builtYear}년</dd></div>
                            <div><dt>주소</dt><dd>{room.address}</dd></div>
                            <div><dt>임대인</dt><dd>{room.host.name}</dd></div>
                            {room.rating && (
                                <div>
                                    <dt>평점</dt>
                                    <dd aria-label={`${MAX_RATING}점 중 ${room.rating}점`}><Rating rating={room.rating} /></dd>
                                </div>
                            )}
                        </dl>
                        {dealStatus === 'ready' && (
                            <p className="-mt-6 mb-10 max-w-[30em] break-keep text-[13px] text-muted">
                                동네 실거래 월세는 국토교통부 전월세 실거래가에서 {yearOf(from)}년 {monthOf(from)}월부터 {monthOf(to)}월까지 {room.zone}의 월세 계약을 모은 값입니다. 이 방의 시세가 아닙니다.
                            </p>
                        )}
                        <div className="lodgement-links">
                            <Link className="arrow-link" to={`/map?zone=${encodeURIComponent(room.zone)}`}>{room.zone} 지도 보기</Link>
                            <Link className="arrow-link" to="/">다른 방 보기</Link>
                        </div>
                    </Reveal>
                </section>

                <section className="lodgement-gallery wrap" ref={gallery} aria-label="사진">
                    <div className="lodgement-photo">
                        <img src={room.cover} alt={`${room.title} 건물 사진`} loading="lazy" />
                    </div>
                    {otherPhotos.map((photo, index) => (
                        <div className="lodgement-photo" key={photo}>
                            <img src={photo} alt={`${room.title} 내부 사진 ${index + 2}`} loading="lazy" />
                        </div>
                    ))}
                </section>

                <section className="lodgement-options wrap">
                    <Reveal as="h2" className="title">갖춰진 것</Reveal>
                    <Reveal as="ul" className="lodgement-option-list" aria-label="옵션">
                        {room.options.map((option) => <li key={option}>{option}</li>)}
                    </Reveal>
                </section>
            </main>
            <Footer />
        </div>
    );
}

export default Lodgement;
