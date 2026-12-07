import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

// 동네별 실거래 월세 요약(국토교통부 전월세 실거래가)은 방 목록과 상세 페이지가 함께 쓴다.
// 화면마다 따로 요청하지 않도록 한 번만 받아 Context로 나눠 준다.
// status: off(이 정보를 쓰지 않음) | loading | ready | error
const RentDealsContext = createContext({ status: 'off', zones: {}, months: 0, from: '', to: '' });

export function RentDealsProvider({ children }) {
    const [deals, setDeals] = useState({ status: 'loading', zones: {}, months: 0, from: '', to: '' });

    useEffect(() => {
        // 응답이 오기 전에 화면을 떠나면 결과를 버린다.
        let ignore = false;

        axios.get('/api/rent-deals')
            .then((response) => {
                if (ignore) return;
                const { zones, months, from, to } = response.data ?? {};
                if (!zones || typeof zones !== 'object') throw new Error('unexpected response');
                setDeals({ status: 'ready', zones, months, from, to });
            })
            .catch(() => {
                if (!ignore) setDeals((current) => ({ ...current, status: 'error' }));
            });

        return () => {
            ignore = true;
        };
    }, []);

    return <RentDealsContext.Provider value={deals}>{children}</RentDealsContext.Provider>;
}

// 한 구역의 요약을 꺼낸다. deal은 { count, medianRent, medianDeposit }이고, 아직 없으면 null이다.
export function useRentDeals(zone) {
    const { status, zones, months, from, to } = useContext(RentDealsContext);
    return { status, deal: zones[zone] ?? null, months, from, to };
}
