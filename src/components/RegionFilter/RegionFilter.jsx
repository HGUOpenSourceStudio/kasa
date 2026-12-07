import { ZONES } from '../../utils/rooms';

// 모양 두 가지: chip은 테두리가 있는 네모(지도 페이지), text는 고른 지역에만 밑줄이 생기는 글자(필터 줄).
const STYLES = {
    chip: {
        list: 'gap-2.5',
        label: 'rounded border border-solid border-ink px-3.5 py-2',
        on: 'bg-ink text-bg',
        off: 'text-ink',
        input: 'accent-ink',
    },
    text: {
        list: 'gap-x-6 gap-y-1',
        label: 'relative border-0 border-b border-solid py-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-ink',
        on: 'border-ink text-ink',
        off: 'border-transparent text-muted',
        input: 'pointer-events-none absolute opacity-0',
    },
};

function RegionFilter({ selectedZones, onChange, variant = 'chip' }) {
    const style = STYLES[variant];

    // 선택돼 있으면 빼고, 아니면 더한 새 배열을 부모에게 알린다.
    const toggleZone = (zone) => {
        const nextZones = selectedZones.includes(zone)
            ? selectedZones.filter((selected) => selected !== zone)
            : [...selectedZones, zone];
        onChange(nextZones);
    };

    return (
        <fieldset className={`m-0 flex flex-wrap border-0 p-0 ${style.list}`}>
            <legend className="sr-only">지역 선택</legend>
            {ZONES.map((zone) => {
                const checked = selectedZones.includes(zone);

                return (
                    <label
                        key={zone}
                        className={`inline-flex cursor-pointer items-center gap-1.5 text-[13px] ${style.label} ${checked ? style.on : style.off}`}
                    >
                        <input className={style.input} type="checkbox" checked={checked} onChange={() => toggleZone(zone)} />
                        {zone}
                    </label>
                );
            })}
        </fieldset>
    );
}

export default RegionFilter;
