import { StrictMode } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from '../pages/Home/Home';
import About from '../pages/About/About';
import Lodgement from '../pages/Lodgement/Lodgement';
import Page404 from '../pages/Page404/Page404';
import ErrorPage from '../pages/Error/Error';
import MapPage from '../pages/MapPage/MapPage';
import Favorites from '../pages/Favorites/Favorites';

function RouterComponent() {
    return (
        <StrictMode>
            <Router>
                <Routes>
                    <Route path="/" element={<Home />} name="홈" errorElement={<ErrorPage />} />
                    <Route path="/map" element={<MapPage />} name="지도" errorElement={<ErrorPage />} />
                    <Route path="/favorites" element={<Favorites />} name="찜" errorElement={<ErrorPage />} />
                    <Route path="/about" element={<About />} name="소개" errorElement={<ErrorPage />} />
                    <Route path="/lodgement/:id" element={<Lodgement />} name="상세" errorElement={<ErrorPage />} />
                    <Route path="/error" element={<ErrorPage />} name="500" errorElement={<ErrorPage />} />
                    <Route path="*" element={<Page404 />} name="404" errorElement={<ErrorPage />} />
                </Routes>
            </Router>
        </StrictMode>
    );
}

export default RouterComponent;