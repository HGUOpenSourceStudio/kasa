import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import RegionFilter from '../../components/RegionFilter/RegionFilter';
import { formatPrice, useRoomFilter } from '../../utils/rooms';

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

function MapPage() {
    const { filters, setFilters, filteredRooms, query } = useRoomFilter();
    const positions = filteredRooms.map((room) => [room.lat, room.lng]);
    // 방이 있으면 모두 보이게 맞추고, 없으면 기본 위치를 보여준다.
    const mapView = positions.length > 0 ? { bounds: positions } : DEFAULT_VIEW;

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
                <p className="text-[14px] text-muted">{filteredRooms.length}개의 방 · 위치는 예시 좌표입니다</p>
                {/* key: 필터가 바뀌면 지도를 새로 만들어 화면 범위를 다시 맞춘다. */}
                <MapContainer key={query} className="mb-[30px] h-[65vh] min-h-[360px]" boundsOptions={{ padding: [40, 40] }} {...mapView}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {filteredRooms.map((room) => (
                        <Marker key={room.id} position={[room.lat, room.lng]} icon={markerPin} title={room.title}>
                            <Popup>
                                <strong>{room.title}</strong>
                                <br />
                                {formatPrice(room, filters.includeFee)}
                                <br />
                                <Link to={`/lodgement/${room.id}`}>상세 보기 →</Link>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </main>
            <Footer />
        </div>
    );
}

export default MapPage;
