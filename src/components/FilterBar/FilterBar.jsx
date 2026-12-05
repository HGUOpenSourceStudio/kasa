import { useState } from 'react';
import './FilterBar.css';
import RegionFilter from '../RegionFilter/RegionFilter';
import MapIcon from '../MapIcon/MapIcon';
import { OPTIONS, TYPES } from '../../utils/rooms';

const DEPOSITS = [200, 300, 500, 700, 1000];
const RENTS = [35, 40, 45, 50, 60];

// URL에서 온 값이 목록에 없어도 선택된 상태로 보여준다.
const withCurrentValue = (items, current) => {
    if (!current || items.includes(current)) return items;
    return [...items, current];
};

function SelectField({ label, value, items, formatItem = (item) => item, onChange }) {
    return (
        <label className="field">
            <span>{label}</span>
            <select value={value || ''} onChange={(event) => onChange(event.target.value)}>
                <option value="">전체</option>
                {withCurrentValue(items, value).map((item) => (
                    <option key={item} value={item}>{formatItem(item)}</option>
                ))}
            </select>
        </label>
    );
}

// 방 목록 위에 붙어 다니는 얇은 필터 줄. 지역은 항상 보이고 나머지 조건은 펼쳐서 고른다.
function FilterBar({ filters, onChange, onReset, count }) {
    const [showMore, setShowMore] = useState(false);
    const rentLabel = filters.includeFee ? '월세+관리비 (만원)' : '월세 (만원)';

    // 지역 말고 적용 중인 조건의 개수
    const moreCount = [filters.type, filters.maxDeposit, filters.maxRent, filters.includeFee].filter(Boolean).length
        + filters.options.length;

    const toggleOption = (option) => {
        const nextOptions = filters.options.includes(option)
            ? filters.options.filter((selected) => selected !== option)
            : [...filters.options, option];
        onChange({ options: nextOptions });
    };

    // select의 값은 문자열이라 금액은 숫자로 바꾼다. "전체"는 null이 된다.
    const changeAmount = (key) => (value) => onChange({ [key]: Number(value) || null });

    return (
        <div className="filter-bar">
            <div className="wrap filter-row">
                <RegionFilter selectedZones={filters.zones} onChange={(zones) => onChange({ zones })} />
                <p className="filter-count"><b>{count}</b>개의 방</p>
                <button type="button" className="link-button" aria-expanded={showMore} onClick={() => setShowMore(!showMore)}>
                    조건 더 보기{moreCount > 0 && ` (${moreCount})`}
                </button>
                <MapIcon />
            </div>

            {showMore && (
                <div className="wrap filter-more">
                    <SelectField
                        label="종류"
                        value={filters.type}
                        items={TYPES}
                        onChange={(type) => onChange({ type })}
                    />
                    <SelectField
                        label="보증금 (만원)"
                        value={filters.maxDeposit}
                        items={DEPOSITS}
                        formatItem={(amount) => `${amount} 이하`}
                        onChange={changeAmount('maxDeposit')}
                    />
                    <SelectField
                        label={rentLabel}
                        value={filters.maxRent}
                        items={RENTS}
                        formatItem={(amount) => `${amount} 이하`}
                        onChange={changeAmount('maxRent')}
                    />
                    <fieldset className="filter-options">
                        <legend>선택한 옵션을 모두 갖춘 방</legend>
                        {OPTIONS.map((option) => (
                            <label key={option}>
                                <input type="checkbox" checked={filters.options.includes(option)} onChange={() => toggleOption(option)} /> {option}
                            </label>
                        ))}
                    </fieldset>
                    <label className="switch">
                        <input
                            type="checkbox"
                            role="switch"
                            checked={filters.includeFee}
                            onChange={(event) => onChange({ includeFee: event.target.checked })}
                        />
                        관리비 포함
                    </label>
                    <button type="button" className="link-button" onClick={onReset}>초기화</button>
                </div>
            )}
        </div>
    );
}

export default FilterBar;
