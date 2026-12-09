import { useEffect, useState } from 'react';
import axios from 'axios';

// 지도의 CCTV 위치(/api/cctv). 처음 켤 때 한 번만 받아 오고, 끄고 다시 켜면 받은 값을 그대로 쓴다.
// status: idle(아직 켜지 않음) | loading | ready | error
export default function useCctv(enabled) {
    const [cctv, setCctv] = useState({ status: 'idle', items: [], cameras: 0 });
    const [attempt, setAttempt] = useState(0);
    const needsFetch = enabled && cctv.status !== 'ready';

    useEffect(() => {
        if (!needsFetch) return undefined;
        // 응답이 오기 전에 끄거나 화면을 떠나면 결과를 버린다.
        let ignore = false;
        setCctv((current) => ({ ...current, status: 'loading' }));

        axios.get('/api/cctv')
            .then((response) => {
                if (ignore) return;
                const { items, cameras } = response.data ?? {};
                if (!Array.isArray(items)) throw new Error('unexpected response');
                setCctv({ status: 'ready', items, cameras });
            })
            .catch(() => {
                if (!ignore) setCctv((current) => ({ ...current, status: 'error' }));
            });

        return () => {
            ignore = true;
        };
    }, [needsFetch, attempt]);

    return { ...cctv, retry: () => setAttempt(attempt + 1) };
}
