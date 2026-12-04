import { render, screen, fireEvent, within, act, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import Home from './Home';
import { RentDealsProvider } from '../../components/RentDeals/RentDealsContext';
import rooms from '../../assets/data/logements.json';

// 월세 추이는 RentTrend.test.jsx에서 따로 확인한다. 여기서는 따로 정하지 않으면 응답이 오지 않는 상태로 둔다.
jest.mock('axios', () => ({ __esModule: true, default: { get: jest.fn() } }));
const pending = () => new Promise(() => {});
// 부드러운 스크롤은 실제 브라우저의 화면 크기 측정이 필요해서 테스트에서는 끈다.
jest.mock('lenis', () => ({ __esModule: true, default: class { destroy() {} } }));

const renderAt = (url) => render(<MemoryRouter initialEntries={[url]}><Home /></MemoryRouter>);
const results = () => within(screen.getByRole('region', { name: '검색 결과' }));
const cards = () => results().queryAllByRole('article');
const count = (fn) => rooms.filter(fn).length;
const zoneLinks = () => within(screen.getByRole('group', { name: '동네로 바로 가기' }));
const openMoreFilters = () => fireEvent.click(results().getByRole('button', { name: /조건 더 보기/ }));

beforeAll(() => { window.HTMLMediaElement.prototype.pause = () => {}; });
beforeEach(() => {
    window.localStorage.clear();
    axios.get.mockImplementation(pending);
});

test('선택이 없으면 전체 방을 보여준다', () => {
    renderAt('/');
    expect(cards()).toHaveLength(rooms.length);
    expect(results().getByText(`${rooms.length}`)).toBeInTheDocument();
});

test('방마다 이름, 금액, 상세 페이지 링크가 있다', () => {
    renderAt('/');
    const [room] = rooms;
    const card = within(cards()[0]);
    expect(card.getByRole('link', { name: room.title })).toHaveAttribute('href', `/lodgement/${room.id}`);
    expect(cards()[0]).toHaveTextContent(`보증금 ${room.deposit} / 월세 ${room.monthlyRent}`);
    expect(card.getByRole('link', { name: '자세히 보기' })).toHaveAttribute('href', `/lodgement/${room.id}`);
});

test('지역을 여러 개 고르면 해당 지역의 방만 보이고 해제하면 다시 늘어난다', () => {
    renderAt('/');
    fireEvent.click(results().getByLabelText('양덕동'));
    fireEvent.click(results().getByLabelText('장성동'));
    expect(cards()).toHaveLength(count((r) => ['양덕동', '장성동'].includes(r.zone)));
    fireEvent.click(results().getByLabelText('양덕동'));
    cards().forEach((card) => expect(card).toHaveTextContent('장성동'));
});

test('소개 구역에서 동네를 누르면 그 동네의 방만 보인다', () => {
    renderAt('/?zone=' + encodeURIComponent('장성동'));
    fireEvent.click(zoneLinks().getByRole('button', { name: '양덕동' }));
    expect(cards()).toHaveLength(count((r) => r.zone === '양덕동'));
    expect(results().getByLabelText('양덕동')).toBeChecked();
    fireEvent.click(zoneLinks().getByRole('button', { name: '전체 보기' }));
    expect(cards()).toHaveLength(rooms.length);
});

test('종류, 보증금, 월세, 옵션 조건을 함께 적용한다', () => {
    renderAt('/?type=' + encodeURIComponent('원룸') + '&maxDeposit=500&maxRent=45&opt=' + encodeURIComponent('인덕션'));
    const expected = count((r) => r.tags[0] === '원룸' && r.deposit <= 500 && r.monthlyRent <= 45 && r.options.includes('인덕션'));
    expect(expected).toBeGreaterThan(0);
    expect(cards()).toHaveLength(expected);
    // 접혀 있어도 적용된 조건의 개수를 알려 준다.
    expect(results().getByRole('button', { name: '조건 더 보기 (4)' })).toBeInTheDocument();
    openMoreFilters();
    expect(results().getByLabelText('종류')).toHaveValue('원룸');
    expect(results().getByLabelText('인덕션')).toBeChecked();
});

test('조건 더 보기에서 종류를 고르면 바로 적용된다', () => {
    renderAt('/');
    openMoreFilters();
    fireEvent.change(results().getByLabelText('종류'), { target: { value: '투룸' } });
    expect(cards()).toHaveLength(count((r) => r.tags[0] === '투룸'));
});

test('관리비 포함 스위치는 월세 상한과 표시 금액 모두에 적용된다', () => {
    renderAt('/?maxRent=45');
    const before = cards().length;
    openMoreFilters();
    fireEvent.click(results().getByRole('switch'));
    expect(cards()).toHaveLength(count((r) => r.monthlyRent + r.maintenanceFee <= 45));
    expect(cards().length).toBeLessThan(before);
    cards().forEach((card) => expect(card).toHaveTextContent('월세+관리비'));
});

test('잘못된 URL 값은 무시한다', () => {
    renderAt('/?zone=nowhere&type=x&maxDeposit=abc&maxRent=-3&opt=none');
    expect(cards()).toHaveLength(rooms.length);
});

test('결과가 없으면 안내하고 초기화할 수 있다', () => {
    renderAt('/?maxRent=1');
    expect(results().getByText('조건에 맞는 방이 없습니다.')).toBeInTheDocument();
    fireEvent.click(results().getByRole('button', { name: '조건 초기화' }));
    expect(cards()).toHaveLength(rooms.length);
});

test('지도 링크에 조건을 전달한다', () => {
    renderAt('/?maxRent=45&fee=1');
    const href = results().getByRole('link', { name: '지도' }).getAttribute('href');
    expect(href).toContain('maxRent=45');
    expect(href).toContain('fee=1');
});

test('찜하면 저장되고 헤더 개수가 바뀐다', () => {
    renderAt('/');
    const button = results().getByRole('button', { name: `${rooms[0].title} 찜` });
    act(() => { fireEvent.click(button); });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(window.localStorage.getItem('homez:favorites'))).toEqual([rooms[0].id]);
    expect(screen.getByRole('link', { name: /찜 1/ })).toBeInTheDocument();
});

test('깨진 찜 저장값이 있어도 화면이 동작한다', () => {
    window.localStorage.setItem('homez:favorites', '{not json');
    renderAt('/');
    expect(cards()).toHaveLength(rooms.length);
});

test('월세 추이 구역이 있다', () => {
    renderAt('/');
    expect(screen.getByRole('group', { name: '월세 추이를 볼 지역' })).toBeInTheDocument();
});

// ---- 월세 범위 입력 폼
const typeRent = (label, value) => fireEvent.change(results().getByLabelText(label), { target: { value } });
const applyRent = () => fireEvent.click(results().getByRole('button', { name: '적용' }));

test('월세 범위를 입력하고 적용하면 그 범위의 방만 보인다', () => {
    renderAt('/');
    openMoreFilters();
    typeRent('최소 월세', '40');
    typeRent('최대 월세', '50');
    applyRent();

    const expected = count((r) => r.monthlyRent >= 40 && r.monthlyRent <= 50);
    expect(expected).toBeGreaterThan(0);
    expect(expected).toBeLessThan(rooms.length);
    expect(cards()).toHaveLength(expected);
    expect(results().queryByRole('alert')).not.toBeInTheDocument();
    expect(results().getByRole('button', { name: '조건 더 보기 (2)' })).toBeInTheDocument();
});

test('최소가 최대보다 크면 이유를 알려 주고 조건을 바꾸지 않는다', () => {
    renderAt('/');
    openMoreFilters();
    typeRent('최소 월세', '50');
    typeRent('최대 월세', '40');
    applyRent();

    expect(results().getByRole('alert')).toHaveTextContent('최소 금액이 최대 금액보다 클 수 없습니다.');
    expect(results().getByLabelText('최소 월세')).toHaveAttribute('aria-invalid', 'true');
    expect(cards()).toHaveLength(rooms.length);

    // 고쳐서 다시 적용하면 안내가 사라진다.
    typeRent('최소 월세', '30');
    applyRent();
    expect(results().queryByRole('alert')).not.toBeInTheDocument();
    expect(cards()).toHaveLength(count((r) => r.monthlyRent >= 30 && r.monthlyRent <= 40));
});

test('숫자가 아닌 값을 넣으면 이유를 알려 준다', () => {
    renderAt('/');
    openMoreFilters();
    typeRent('최대 월세', '45만원');
    applyRent();
    expect(results().getByRole('alert')).toHaveTextContent('금액은 숫자만 입력해 주세요.');
    expect(cards()).toHaveLength(rooms.length);
});

test('주소의 월세 조건이 입력칸에 보이고, 초기화하면 비워진다', () => {
    renderAt('/?minRent=40&maxRent=50');
    openMoreFilters();
    expect(results().getByLabelText('최소 월세')).toHaveValue('40');
    expect(results().getByLabelText('최대 월세')).toHaveValue('50');

    fireEvent.click(results().getByRole('button', { name: '초기화' }));
    expect(results().getByLabelText('최소 월세')).toHaveValue('');
    expect(results().getByLabelText('최대 월세')).toHaveValue('');
    expect(cards()).toHaveLength(rooms.length);
});

// ---- 동네 실거래 월세 (국토교통부 실거래가 API)
const DEALS = {
    from: '2026-09',
    to: '2026-11',
    months: 3,
    zones: {
        '한동대 앞': { count: 9, medianRent: 38, medianDeposit: 500 },
        '양덕동': { count: 56, medianRent: 37.5, medianDeposit: 500 },
        '장성동': { count: 0, medianRent: null, medianDeposit: null },
    },
};
const renderWithDeals = () => render(<MemoryRouter><RentDealsProvider><Home /></RentDealsProvider></MemoryRouter>);
const cardsIn = (zone) => cards().filter((card) => card.textContent.includes(`${zone} ·`));

test('방마다 그 동네의 실거래 월세를 보여 주고, 거래가 없는 동네에는 표시하지 않는다', async () => {
    axios.get.mockImplementation((url) => (url === '/api/rent-deals' ? Promise.resolve({ data: DEALS }) : pending()));
    renderWithDeals();

    const handong = cardsIn('한동대 앞');
    expect(await within(handong[0]).findByText('한동대 앞 실거래 월세 중앙값 38만원 · 최근 3개월 9건')).toBeInTheDocument();
    cardsIn('양덕동').forEach((card) => expect(card).toHaveTextContent('양덕동 실거래 월세 중앙값 37.5만원 · 최근 3개월 56건'));
    cardsIn('장성동').forEach((card) => expect(card).not.toHaveTextContent('실거래'));
    // 방이 12개여도 요청은 한 번만 보낸다.
    expect(axios.get.mock.calls.filter(([url]) => url === '/api/rent-deals')).toHaveLength(1);
});

test('실거래 정보를 받지 못해도 방 목록은 그대로 보인다', async () => {
    axios.get.mockImplementation((url) => (url === '/api/rent-deals' ? Promise.reject(new Error('503')) : pending()));
    renderWithDeals();

    await waitFor(() => expect(axios.get).toHaveBeenCalledWith('/api/rent-deals'));
    expect(cards()).toHaveLength(rooms.length);
    cards().forEach((card) => expect(card).not.toHaveTextContent('실거래'));
});
