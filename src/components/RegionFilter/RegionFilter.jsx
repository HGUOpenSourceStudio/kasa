import { ZONES } from '../../utils/rooms';
import './RegionFilter.css';

function RegionFilter({ selectedZones, onChange }) {
    // 선택돼 있으면 빼고, 아니면 더한 새 배열을 부모에게 알린다.
    const toggleZone = (zone) => {
        const nextZones = selectedZones.includes(zone)
            ? selectedZones.filter((selected) => selected !== zone)
            : [...selectedZones, zone];
        onChange(nextZones);
    };

    return (
        <fieldset className="region-filter">
            <legend>지역 선택</legend>
            {ZONES.map((zone) => {
                const checked = selectedZones.includes(zone);

                return (
                    <label key={zone} className={checked ? 'region-chip checked' : 'region-chip'}>
                        <input type="checkbox" checked={checked} onChange={() => toggleZone(zone)} />
                        {zone}
                    </label>
                );
            })}
        </fieldset>
    );
}

export default RegionFilter;
