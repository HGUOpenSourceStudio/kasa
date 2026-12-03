import { render, screen, fireEvent } from '@testing-library/react';
import axios from 'axios';
import RentTrend from './RentTrend';

jest.mock('axios', () => ({ __esModule: true, default: { get: jest.fn() } }));

const reply = (items) => ({ data: { region: '포항시 북구', sample: true, items } });
const ITEMS = [
    { month: '2026-07', value: 99.6 },
    { month: '2026-08', value: 99.22 },
    { month: '2026-10', value: 98.93 },
];

// 최신 값은 요약, 그래프, 표에 모두 나오므로 요약 영역에서 확인한다.
const latestLabel = () => screen.findByText('2026년 10월 월세가격지수');
const latestNumber = () => document.querySelector('.rent-trend-number strong');

test('불러오는 동안 안내를 보여 주고, 받은 지수와 변화율을 표시한다', async () => {
    axios.get.mockResolvedValue(reply(ITEMS));
    render(<RentTrend />);

    expect(screen.getByRole('status')).toHaveTextContent('불러오는 중');
    await latestLabel();
    expect(latestNumber()).toHaveTextContent('98.93');
    expect(screen.getByText(/2026년 7월보다 0\.67% 낮습니다/)).toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledWith('/api/rent-index', { params: { region: 'bukgu' } });
});

test('지역을 바꾸면 그 지역으로 다시 요청한다', async () => {
    axios.get.mockResolvedValue(reply(ITEMS));
    render(<RentTrend />);
    await latestLabel();

    fireEvent.click(screen.getByRole('button', { name: '포항시 남구' }));
    expect(axios.get).toHaveBeenLastCalledWith('/api/rent-index', { params: { region: 'namgu' } });
    expect(screen.getByRole('button', { name: '포항시 남구' })).toHaveAttribute('aria-pressed', 'true');
    await latestLabel();
});

test('요청이 실패하면 안내하고, 다시 시도하면 표시한다', async () => {
    axios.get.mockRejectedValueOnce(new Error('network'));
    axios.get.mockResolvedValue(reply(ITEMS));
    render(<RentTrend />);

    expect(await screen.findByRole('alert')).toHaveTextContent('불러오지 못했습니다');
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    await latestLabel();
    expect(latestNumber()).toHaveTextContent('98.93');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('형식이 다른 응답은 오류로 처리한다', async () => {
    axios.get.mockResolvedValue({ data: '<!doctype html><html></html>' });
    render(<RentTrend />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
});

test('통계가 없으면 없다고 알린다', async () => {
    axios.get.mockResolvedValue(reply([]));
    render(<RentTrend />);
    expect(await screen.findByText('표시할 통계가 없습니다.')).toBeInTheDocument();
});

test('표로 보기에 월별 값이 모두 들어 있다', async () => {
    axios.get.mockResolvedValue(reply(ITEMS));
    render(<RentTrend />);
    await latestLabel();
    expect(screen.getAllByRole('row', { hidden: true })).toHaveLength(ITEMS.length + 1);
});
