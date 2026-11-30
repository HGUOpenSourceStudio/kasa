import { useEffect, useState } from 'react';
import rooms from '../assets/data/logements.json';

const STORAGE_KEY = 'homez:favorites';
const CHANGE_EVENT = 'homez:favorites-changed';

const roomExists = (id) => rooms.some((room) => room.id === id);

// 저장이 막혀 있거나 값이 깨져 있어도 빈 목록으로 동작한다.
export function readFavorites() {
    try {
        const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved.filter(roomExists) : [];
    } catch {
        return [];
    }
}

// localStorage에 저장할 수 없을 때만 메모리에 보관한다.
let memory = null;

const currentFavorites = () => memory ?? readFavorites();

function saveFavorites(ids) {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
        memory = null;
    } catch {
        memory = ids;
    }
    // 같은 목록을 쓰는 다른 컴포넌트에 변경을 알린다.
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useFavorites() {
    const [ids, setIds] = useState(currentFavorites);

    useEffect(() => {
        const sync = () => setIds(currentFavorites());
        window.addEventListener(CHANGE_EVENT, sync);
        return () => window.removeEventListener(CHANGE_EVENT, sync);
    }, []);

    const toggle = (id) => {
        const current = currentFavorites();
        const next = current.includes(id)
            ? current.filter((savedId) => savedId !== id)
            : [...current, id];
        saveFavorites(next);
    };

    return { ids, toggle };
}
