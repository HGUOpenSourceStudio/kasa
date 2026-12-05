import { render, screen, fireEvent, within, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Lodgement from './Lodgement';
import rooms from '../../assets/data/logements.json';

// 부드러운 스크롤은 실제 브라우저의 화면 크기 측정이 필요해서 테스트에서는 끈다.
jest.mock('lenis', () => ({ __esModule: true, default: class { destroy() {} } }));

const [room] = rooms;

const renderAt = (url) => render(
    <MemoryRouter initialEntries={[url]}>
        <Routes>
            <Route path="/lodgement/:id" element={<Lodgement />} />
            <Route path="/404" element={<p>찾을 수 없는 페이지</p>} />
        </Routes>
    </MemoryRouter>,
);

beforeAll(() => { window.scrollTo = jest.fn(); });
beforeEach(() => window.localStorage.clear());

test('방 이름, 금액, 주소를 보여 준다', () => {
    renderAt(`/lodgement/${room.id}`);
    expect(screen.getByRole('heading', { level: 1, name: room.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: new RegExp(`보증금 ${room.deposit}만원.*월세 ${room.monthlyRent}만원`) })).toBeInTheDocument();
    expect(screen.getByText(`${room.maintenanceFee}만원`)).toBeInTheDocument();
    expect(screen.getByText(room.address)).toBeInTheDocument();
    expect(screen.getByText(room.description)).toBeInTheDocument();
});

test('옵션을 모두 보여 준다', () => {
    renderAt(`/lodgement/${room.id}`);
    const list = within(screen.getByRole('list', { name: '옵션' }));
    expect(list.getAllByRole('listitem')).toHaveLength(room.options.length);
    room.options.forEach((option) => expect(list.getByText(option)).toBeInTheDocument());
});

test('사진을 모두 보여 준다', () => {
    renderAt(`/lodgement/${room.id}`);
    // 내부 사진들과 건물 사진 한 장
    expect(screen.getAllByRole('img', { name: new RegExp(room.title) })).toHaveLength(room.pictures.length + 1);
});

test('찜할 수 있다', () => {
    renderAt(`/lodgement/${room.id}`);
    const button = screen.getByRole('button', { name: `${room.title} 찜` });
    act(() => { fireEvent.click(button); });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(window.localStorage.getItem('homez:favorites'))).toEqual([room.id]);
});

test('그 동네의 지도와 방 목록으로 가는 링크가 있다', () => {
    renderAt(`/lodgement/${room.id}`);
    expect(screen.getByRole('link', { name: `${room.zone} 지도 보기` })).toHaveAttribute('href', `/map?zone=${encodeURIComponent(room.zone)}`);
    expect(screen.getByRole('link', { name: '다른 방 보기' })).toHaveAttribute('href', '/');
});

test('없는 방이면 404 페이지로 보낸다', () => {
    renderAt('/lodgement/nothing');
    expect(screen.getByText('찾을 수 없는 페이지')).toBeInTheDocument();
});
