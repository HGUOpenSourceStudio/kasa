import { useRef } from 'react';
import './Home.css';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import Intro from '../../components/Intro/Intro';
import Hero from '../../components/Hero/Hero';
import Reveal from '../../components/Reveal/Reveal';
import Statement from '../../components/Statement/Statement';
import FilterBar from '../../components/FilterBar/FilterBar';
import RoomSection from '../../components/RoomSection/RoomSection';
import RentTrend from '../../components/RentTrend/RentTrend';
import Closing from '../../components/Closing/Closing';
import { ZONES, rooms as allRooms, useRoomFilter } from '../../utils/rooms';
import { prefersReducedMotion } from '../../utils/motion';
import useSmoothScroll from '../../hooks/useSmoothScroll';

// 한마디 구역 뒤로 지나가는 사진: 목록에서 고르게 떨어진 방 네 곳에서 건물과 내부 사진을 번갈아 고른다.
const WALL_PHOTO_COUNT = 4;
const WALL_PHOTOS = Array.from({ length: WALL_PHOTO_COUNT }, (_, index) => {
    const room = allRooms[Math.floor((index * allRooms.length) / WALL_PHOTO_COUNT)];
    return index % 2 === 0 ? room.cover : room.pictures[0];
});

function RoomList({ rooms, includeFee, onReset }) {
    if (rooms.length === 0) {
        return (
            <div className="empty wrap">
                <p className="title">조건에 맞는 방이 없습니다.</p>
                <button type="button" className="arrow-link" onClick={onReset}>조건 초기화</button>
            </div>
        );
    }
    // 방마다 사진의 좌우를 번갈아 놓는다.
    return rooms.map((room, index) => (
        <RoomSection key={room.id} room={room} includeFee={includeFee} flip={index % 2 === 1} />
    ));
}

function Home() {
    const { filters, setFilters, resetFilters, filteredRooms } = useRoomFilter();
    const roomsSection = useRef(null);
    useSmoothScroll();

    // 동네를 고르면 그 동네만 남기고 방 목록으로 내려간다. 빈 배열은 전체를 뜻한다.
    const showZones = (zones) => {
        setFilters({ zones });
        const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
        roomsSection.current?.scrollIntoView?.({ behavior });
    };

    return (
        <div className="home">
            <Intro />
            <Navbar overlay />
            <main>
                <Hero />

                <Statement photos={WALL_PHOTOS}>
                    내 하루가 시작되는 곳.<br />한동대 가까이, 나에게 맞는 방.
                </Statement>

                <section className="home-intro wrap">
                    <Reveal as="h2" className="title">동네를 고르면<br />방이 보입니다</Reveal>
                    <Reveal className="home-intro-text">
                        <p className="lead">보증금, 월세, 관리비를 한눈에 비교해 보세요. 금액 단위는 만원입니다. 양덕동·장성동 7개는 다방 등록 매물(2026년 12월 10일 기준)이고, 한동대 앞 4개는 예시 매물입니다.</p>
                        <div className="home-intro-links" role="group" aria-label="동네로 바로 가기">
                            {ZONES.map((zone) => (
                                <button type="button" className="arrow-link" key={zone} onClick={() => showZones([zone])}>{zone}</button>
                            ))}
                            <button type="button" className="arrow-link" onClick={() => showZones([])}>전체 보기</button>
                        </div>
                    </Reveal>
                </section>

                <section className="rooms" ref={roomsSection} aria-label="검색 결과">
                    <FilterBar filters={filters} onChange={setFilters} onReset={resetFilters} count={filteredRooms.length} />
                    <div className="rooms-list wrap">
                        <RoomList rooms={filteredRooms} includeFee={filters.includeFee} onReset={resetFilters} />
                    </div>
                </section>

                <RentTrend />
                <Closing />
            </main>
            <Footer />
        </div>
    );
}

export default Home;
