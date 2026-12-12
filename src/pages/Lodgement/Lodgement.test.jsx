import { render, screen, fireEvent, within, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import axios from 'axios';
import Lodgement from './Lodgement';
import { RentDealsProvider } from '../../components/RentDeals/RentDealsContext';
import rooms from '../../assets/data/logements.json';

// 부드러운 스크롤은 실제 브라우저의 화면 크기 측정이 필요해서 테스트에서는 끈다.
jest.mock('lenis', () => ({ __esModule: true, default: class { destroy() {} } }));
jest.mock('axios', () => ({ __esModule: true, default: { get: jest.fn() } }));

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

test('다방 매물은 평점을 숨기고 설명에 출처를 보여 준다', () => {
    const dabang = rooms.find((candidate) => candidate.source?.site === '다방');
    renderAt(`/lodgement/${dabang.id}`);
    expect(screen.getByText('다방 등록 매물')).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`다방 매물번호 ${dabang.source.listingNo}`))).toBeInTheDocument();
    expect(screen.queryByText('평점')).not.toBeInTheDocument();
});

test('예시 매물은 평점을 보여 준다', () => {
    renderAt(`/lodgement/${room.id}`);
    expect(screen.getByText('평점')).toBeInTheDocument();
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

// ---- 동네 실거래 월세 (국토교통부 실거래가 API)
const deals = (zone) => ({ from: '2026-09', to: '2026-11', months: 3, zones: { [room.zone]: zone } });
const renderWithDeals = () => render(
    <MemoryRouter initialEntries={[`/lodgement/${room.id}`]}>
        <RentDealsProvider>
            <Routes>
                <Route path="/lodgement/:id" element={<Lodgement />} />
            </Routes>
        </RentDealsProvider>
    </MemoryRouter>,
);
const dealRow = () => screen.getByText('동네 실거래 월세').closest('div');

test('실거래 정보를 쓰지 않는 화면에서는 그 줄을 보여 주지 않는다', () => {
    renderAt(`/lodgement/${room.id}`);
    expect(screen.queryByText('동네 실거래 월세')).not.toBeInTheDocument();
});

test('불러오는 동안 안내하고, 받으면 중앙값과 건수, 기간과 출처를 보여 준다', async () => {
    axios.get.mockResolvedValue({ data: deals({ count: 9, medianRent: 38, medianDeposit: 500 }) });
    renderWithDeals();

    expect(dealRow()).toHaveTextContent('불러오는 중');
    expect(await screen.findByText('중앙값 38만원 · 9건')).toBeInTheDocument();
    expect(screen.getByText(/국토교통부 전월세 실거래가.*2026년 9월부터 11월까지/)).toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledWith('/api/rent-deals');
});

test('그 동네에 최근 거래가 없으면 없다고 알린다', async () => {
    axios.get.mockResolvedValue({ data: deals({ count: 0, medianRent: null, medianDeposit: null }) });
    renderWithDeals();
    expect(await screen.findByText('최근 거래 없음')).toBeInTheDocument();
});

test('받지 못하면 그 줄에만 안내하고 나머지 정보는 그대로 보여 준다', async () => {
    axios.get.mockRejectedValue(new Error('network'));
    renderWithDeals();
    expect(await screen.findByText('불러오지 못했습니다')).toBeInTheDocument();
    expect(screen.getByText(room.address)).toBeInTheDocument();
});
