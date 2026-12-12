import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import MapPage from './MapPage';

jest.mock('axios', () => ({ __esModule: true, default: { get: jest.fn() } }));
jest.mock('leaflet', () => ({ __esModule: true, default: { icon: () => ({}) } }));
// 테스트 환경(jsdom)에서는 실제 지도를 그릴 수 없어서, 무엇을 그리는지만 확인할 수 있게 바꾼다.
jest.mock('react-leaflet', () => ({
    MapContainer: ({ children }) => <div data-testid="map">{children}</div>,
    TileLayer: () => null,
    Marker: ({ children, title }) => <div data-testid="room-marker" title={title}>{children}</div>,
    Circle: ({ children }) => <div data-testid="room-area">{children}</div>,
    Popup: ({ children }) => <div>{children}</div>,
    CircleMarker: ({ children }) => <span data-testid="cctv-dot">{children}</span>,
    Tooltip: ({ children }) => <span>{children}</span>,
}));

const CCTV = {
    count: 2,
    cameras: 5,
    items: [
        { lat: 36.08, lng: 129.39, purpose: '생활방범', cameras: 2 },
        { lat: 36.1, lng: 129.38, purpose: '어린이보호', cameras: 3 },
    ],
};

const renderMap = (path = '/map') => render(
    <MemoryRouter initialEntries={[path]}>
        <MapPage />
    </MemoryRouter>,
);
const cctvSwitch = () => screen.getByRole('checkbox', { name: 'CCTV 위치 보기' });

beforeEach(() => {
    axios.get.mockReset();
});

test('처음에는 CCTV를 부르지 않고 조건에 맞는 방만 표시한다', () => {
    renderMap('/map?zone=양덕동');
    // 양덕동은 모두 다방 매물이라 핀 대신 대략적인 위치 원으로 표시한다.
    expect(screen.queryByTestId('room-marker')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('room-area')).toHaveLength(4);
    expect(screen.getAllByText(/대략적인 위치: 양덕/)).toHaveLength(4);
    expect(screen.queryByTestId('cctv-dot')).not.toBeInTheDocument();
    expect(cctvSwitch()).not.toBeChecked();
    expect(axios.get).not.toHaveBeenCalled();
});

test('켜면 불러오는 동안 안내하고, 받으면 CCTV 위치와 개수, 출처를 보여 준다', async () => {
    axios.get.mockResolvedValue({ data: CCTV });
    renderMap();

    fireEvent.click(cctvSwitch());
    expect(screen.getByRole('status')).toHaveTextContent('CCTV 위치를 불러오는 중');
    expect(axios.get).toHaveBeenCalledWith('/api/cctv');

    expect(await screen.findByText(/CCTV 2곳 \(카메라 5대\)/)).toBeInTheDocument();
    expect(screen.getByText(/행정안전부 CCTV정보 조회서비스/)).toBeInTheDocument();
    const dots = screen.getAllByTestId('cctv-dot');
    expect(dots).toHaveLength(2);
    expect(within(dots[1]).getByText('어린이보호 CCTV · 카메라 3대')).toBeInTheDocument();
    // 방 표시는 그대로 있다. 예시 매물 4개는 핀, 다방 매물 7개는 원이다.
    expect(screen.getAllByTestId('room-marker')).toHaveLength(4);
    expect(screen.getAllByTestId('room-area')).toHaveLength(7);
});

test('불러오지 못하면 안내하고, 다시 시도하면 표시한다', async () => {
    axios.get.mockRejectedValueOnce(new Error('502')).mockResolvedValueOnce({ data: CCTV });
    renderMap();

    fireEvent.click(cctvSwitch());
    expect(await screen.findByRole('alert')).toHaveTextContent('CCTV 위치를 불러오지 못했습니다');
    expect(screen.queryByTestId('cctv-dot')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findAllByTestId('cctv-dot')).toHaveLength(2);
    expect(axios.get).toHaveBeenCalledTimes(2);
});

test('형식이 다른 응답은 오류로 처리한다', async () => {
    axios.get.mockResolvedValue({ data: { count: 1 } });
    renderMap();
    fireEvent.click(cctvSwitch());
    expect(await screen.findByRole('alert')).toHaveTextContent('불러오지 못했습니다');
});

test('끄면 CCTV가 사라지고, 다시 켜도 다시 요청하지 않는다', async () => {
    axios.get.mockResolvedValue({ data: CCTV });
    renderMap();

    fireEvent.click(cctvSwitch());
    await screen.findAllByTestId('cctv-dot');

    fireEvent.click(cctvSwitch());
    expect(screen.queryByTestId('cctv-dot')).not.toBeInTheDocument();
    expect(screen.queryByText(/CCTV 2곳/)).not.toBeInTheDocument();

    fireEvent.click(cctvSwitch());
    expect(screen.getAllByTestId('cctv-dot')).toHaveLength(2);
    expect(axios.get).toHaveBeenCalledTimes(1);
});
