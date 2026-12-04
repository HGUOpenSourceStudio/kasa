import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';
import Locations from '../../components/Locations/Locations';
import { useFavorites } from '../../utils/favorites';
import { rooms } from '../../utils/rooms';

function Favorites() {
    const { ids } = useFavorites();
    const favoriteRooms = rooms.filter((room) => ids.includes(room.id));
    const hasFavorites = favoriteRooms.length > 0;

    return (
        <div className="App-page">
            <header><Navbar /></header>
            <main>
                <h1 className="title">찜한 방 <strong>{favoriteRooms.length}개</strong></h1>
                <p className="lead">찜 목록은 이 브라우저에만 저장됩니다.</p>
                {hasFavorites ? (
                    <Locations rooms={favoriteRooms} />
                ) : (
                    <div className="mb-[60px] mt-6 rounded bg-paper p-14 text-center">
                        <p>아직 찜한 방이 없습니다.</p>
                        <Link className="pill" to="/">방 둘러보기</Link>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}

export default Favorites;
