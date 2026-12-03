import { useEffect, useState } from 'react';
import axios from 'axios';
import './RentTrend.css';

const REGIONS = [
    { id: 'bukgu', label: '포항시 북구' },
    { id: 'namgu', label: '포항시 남구' },
];

// '2026-10' → '10월', '2026년 10월'
const shortMonth = (month) => `${Number(month.slice(5))}월`;
const fullMonth = (month) => `${month.slice(0, 4)}년 ${Number(month.slice(5))}월`;

// 첫 달과 마지막 달을 비교해 한 문장으로 설명한다.
function describeChange(items) {
    if (items.length < 2) return null;
    const first = items[0];
    const last = items[items.length - 1];
    const percent = ((last.value - first.value) / first.value) * 100;

    if (Math.abs(percent) < 0.05) return `${fullMonth(first.month)}과 거의 같습니다.`;
    return `${fullMonth(first.month)}보다 ${Math.abs(percent).toFixed(2)}% ${percent < 0 ? '낮습니다' : '높습니다'}.`;
}

const CHART = { width: 320, height: 150, top: 30, right: 28, bottom: 28, left: 28 };

// 값이 몇 개 안 되는 한 줄짜리 선 그래프. 처음과 마지막 값만 숫자로 적고, 나머지는 올려놓으면 보인다.
function TrendChart({ items }) {
    const [activeIndex, setActiveIndex] = useState(null);

    const values = items.map((item) => item.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    // 변화가 작아도 선이 평평하게 뭉치지 않도록 위아래에 여유를 둔다.
    const padding = (max - min) * 0.2 || 0.5;
    const low = min - padding;
    const high = max + padding;

    const plotWidth = CHART.width - CHART.left - CHART.right;
    const plotHeight = CHART.height - CHART.top - CHART.bottom;
    const step = items.length > 1 ? plotWidth / (items.length - 1) : 0;
    const baseline = CHART.height - CHART.bottom;

    const points = items.map((item, index) => ({
        ...item,
        x: items.length > 1 ? CHART.left + step * index : CHART.left + plotWidth / 2,
        y: CHART.top + ((high - item.value) / (high - low)) * plotHeight,
    }));
    const lastIndex = points.length - 1;
    const showsLabel = (index) => index === 0 || index === lastIndex || index === activeIndex;

    return (
        <svg
            className="rent-trend-chart"
            viewBox={`0 0 ${CHART.width} ${CHART.height}`}
            role="img"
            aria-label={`${fullMonth(items[0].month)}부터 ${fullMonth(items[lastIndex].month)}까지의 월세가격지수 추이`}
        >
            <line className="rent-trend-axis" x1={CHART.left - 12} x2={CHART.width - CHART.right + 12} y1={baseline} y2={baseline} />
            <polyline className="rent-trend-line" points={points.map((point) => `${point.x},${point.y}`).join(' ')} />

            {points.map((point, index) => (
                <g key={point.month}>
                    <circle className="rent-trend-dot" cx={point.x} cy={point.y} r={index === activeIndex ? 6 : 4} />
                    {showsLabel(index) && (
                        <text className="rent-trend-value" x={point.x} y={point.y - 12} textAnchor="middle">
                            {point.value.toFixed(2)}
                        </text>
                    )}
                    <text className="rent-trend-month" x={point.x} y={baseline + 18} textAnchor="middle">
                        {shortMonth(point.month)}
                    </text>
                    {/* 점보다 넓은 투명한 영역으로 마우스와 키보드 입력을 받는다. */}
                    <rect
                        className="rent-trend-hit"
                        x={point.x - Math.max(step, 40) / 2}
                        y={0}
                        width={Math.max(step, 40)}
                        height={CHART.height}
                        tabIndex={0}
                        aria-label={`${fullMonth(point.month)} ${point.value.toFixed(2)}`}
                        onMouseEnter={() => setActiveIndex(index)}
                        onMouseLeave={() => setActiveIndex(null)}
                        onFocus={() => setActiveIndex(index)}
                        onBlur={() => setActiveIndex(null)}
                    />
                </g>
            ))}
        </svg>
    );
}

function TrendResult({ items }) {
    if (items.length === 0) return <p role="status">표시할 통계가 없습니다.</p>;

    const last = items[items.length - 1];
    const change = describeChange(items);

    return (
        <div className="rent-trend-result">
            <div className="rent-trend-summary">
                <p className="rent-trend-number">
                    <strong>{last.value.toFixed(2)}</strong>
                    <span>{fullMonth(last.month)} 월세가격지수</span>
                </p>
                {change && <p className="rent-trend-change">{change}</p>}
                <details className="rent-trend-table">
                    <summary>표로 보기</summary>
                    <table>
                        <thead>
                            <tr><th scope="col">월</th><th scope="col">지수</th></tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.month}>
                                    <td>{fullMonth(item.month)}</td>
                                    <td>{item.value.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </details>
            </div>
            <TrendChart items={items} />
        </div>
    );
}

// 한국부동산원 월세가격지수를 서버 함수(/api/rent-index)에서 받아 와 보여 준다.
function RentTrend() {
    const [region, setRegion] = useState(REGIONS[0].id);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        // 응답이 오기 전에 지역을 바꾸면, 늦게 도착한 이전 응답은 버린다.
        let ignore = false;
        setLoading(true);
        setError(false);

        axios.get('/api/rent-index', { params: { region } })
            .then((response) => {
                if (ignore) return;
                if (!Array.isArray(response.data?.items)) throw new Error('unexpected response');
                setData(response.data);
            })
            .catch(() => {
                if (ignore) return;
                setData(null);
                setError(true);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [region, attempt]);

    return (
        <div className="rent-trend">
            <div className="rent-trend-head">
                <div>
                    <p className="eyebrow">공식 통계</p>
                    <h3>포항 월세, 요즘 오르고 있을까요?</h3>
                </div>
                <div className="rent-trend-regions" role="group" aria-label="월세 추이를 볼 지역">
                    {REGIONS.map(({ id, label }) => (
                        <button
                            type="button"
                            key={id}
                            className={id === region ? 'pill' : 'pill ghost'}
                            aria-pressed={id === region}
                            onClick={() => setRegion(id)}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {loading && <p role="status">월세 통계를 불러오는 중입니다…</p>}
            {!loading && error && (
                <div role="alert" className="rent-trend-error">
                    <p>월세 통계를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
                    <button type="button" className="pill ghost" onClick={() => setAttempt(attempt + 1)}>다시 시도</button>
                </div>
            )}
            {!loading && data && <TrendResult items={data.items} />}

            <p className="rent-trend-source">
                출처: 한국부동산원 부동산통계정보시스템(R-ONE) 월세가격지수. 지수는 월세 수준의 변화를 나타내며 금액이 아닙니다.
            </p>
        </div>
    );
}

export default RentTrend;
