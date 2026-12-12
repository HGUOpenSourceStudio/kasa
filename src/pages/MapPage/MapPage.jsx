import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle, CircleMarker, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import RegionFilter from '../../components/RegionFilter/RegionFilter';
import { formatPrice, useRoomFilter } from '../../utils/rooms';
import useCctv from '../../hooks/useCctv';

// 방이 하나도 없을 때 보여줄 포항 중심
const DEFAULT_VIEW = { center: [36.085, 129.39], zoom: 13 };

// CRA 번들에서는 기본 마커 이미지 경로가 깨지므로 직접 지정한다.
const markerPin = L.icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});

// CCTV는 방 마커를 가리지 않도록 작은 점으로 그린다.
const CCTV_DOT = { radius: 5, color: '#ffffff', weight: 1.5, fillColor: '#c2410c', fillOpacity: 0.85 };

// 정확한 위치를 모르는 실제 매물은 핀 대신 대략적인 범위를 원으로 그린다.
const APPROX_AREA = { color: '#2563eb', weight: 2, fillColor: '#2563eb', fillOpacity: 0.15 };

function RoomPopup({ room, includeFee }) {
    return (
        <Popup>
            <strong>{room.title}</strong>
            <br />
            {formatPrice(room, includeFee)}
            {room.approx && (
                <>
                    <br />
                    대략적인 위치: {room.approx.near} 근처 약 {room.approx.radiusM}m
                </>
            )}
            <br />
            <Link to={`/lodgement/${room.id}`}>상세 보기 →</Link>
        </Popup>
    );
}

// CCTV 레이어를 켰을 때 지도 위에 보여 줄 안내
function CctvStatus({ cctv }) {
    if (cctv.status === 'loading') return <p role="status" className="m-0 text-[14px] text-muted">CCTV 위치를 불러오는 중…</p>;
    if (cctv.status === 'error') {
        return (
            <p role="alert" className="m-0 flex items-center gap-3 text-[14px] text-danger">
                CCTV 위치를 불러오지 못했습니다.
                <button type="button" className="pill ghost" onClick={cctv.retry}>다시 시도</button>
            </p>
        );
    }
    if (cctv.status !== 'ready') return null;
    return (
        <p className="m-0 text-[14px] text-muted">
            <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-[#c2410c] align-middle" aria-hidden="true"></span>
            CCTV {cctv.items.length}곳 (카메라 {cctv.cameras}대) · 출처: 행정안전부 CCTV정보 조회서비스 · 기관이 등록한 좌표라 실제 위치와 다를 수 있습니다
        </p>
    );
}

function MapPage() {
    const { filters, setFilters, filteredRooms, query } = useRoomFilter();
    // 원으로 그리는 방은 원 전체가 보이도록 반지름만큼 넓힌 두 점을 넣는다(위도 1도 ≈ 111km).
    const positions = filteredRooms.flatMap((room) => {
        if (!room.approx) return [[room.lat, room.lng]];
        const dLat = room.approx.radiusM / 111000;
        const dLng = dLat / Math.cos((room.lat * Math.PI) / 180);
        return [[room.lat - dLat, room.lng - dLng], [room.lat + dLat, room.lng + dLng]];
    });
    // 방이 있으면 모두 보이게 맞추고, 없으면 기본 위치를 보여준다.
    const mapView = positions.length > 0 ? { bounds: positions } : DEFAULT_VIEW;
    const [showCctv, setShowCctv] = useState(false);
    const cctv = useCctv(showCctv);

    return (
        <div className="App-page">
            <header>
                <Navbar />
            </header>
            <main>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <RegionFilter selectedZones={filters.zones} onChange={(zones) => setFilters({ zones })} />
                    <Link className="font-medium text-ink" to={{ pathname: '/', search: query }}>목록으로</Link>
                </div>
                <div className="my-3.5 flex flex-wrap items-center gap-x-6 gap-y-2">
                    <p className="m-0 text-[14px] text-muted">{filteredRooms.length}개의 방 · 핀은 예시 좌표, 파란 원은 다방 매물의 대략적인 위치입니다</p>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[14px]">
                        <input className="accent-ink" type="checkbox" checked={showCctv} onChange={(event) => setShowCctv(event.target.checked)} />
                        CCTV 위치 보기
                    </label>
                    {showCctv && <CctvStatus cctv={cctv} />}
                </div>
                {/* key: 필터가 바뀌면 지도를 새로 만들어 화면 범위를 다시 맞춘다. */}
                <MapContainer key={query} className="mb-[30px] h-[65vh] min-h-[360px]" boundsOptions={{ padding: [40, 40] }} {...mapView}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {showCctv && cctv.status === 'ready' && cctv.items.map((item) => (
                        <CircleMarker key={`${item.lat},${item.lng}`} center={[item.lat, item.lng]} pathOptions={CCTV_DOT}>
                            <Tooltip>{item.purpose} CCTV · 카메라 {item.cameras}대</Tooltip>
                        </CircleMarker>
                    ))}
                    {filteredRooms.map((room) => (room.approx ? (
                        <Circle key={room.id} center={[room.lat, room.lng]} radius={room.approx.radiusM} pathOptions={APPROX_AREA}>
                            <RoomPopup room={room} includeFee={filters.includeFee} />
                        </Circle>
                    ) : (
                        <Marker key={room.id} position={[room.lat, room.lng]} icon={markerPin} title={room.title}>
                            <RoomPopup room={room} includeFee={filters.includeFee} />
                        </Marker>
                    )))}
                </MapContainer>
            </main>
            <Footer />
        </div>
    );
}

export default MapPage;
