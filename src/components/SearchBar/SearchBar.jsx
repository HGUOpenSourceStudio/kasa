import { useState } from 'react';
import './SearchBar.css';
import RegionFilter from '../RegionFilter/RegionFilter';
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

function SearchBar({ filters, onChange, onReset, onSearch, count }) {
    const [showOptions, setShowOptions] = useState(filters.options.length > 0);
    const selectedCount = filters.options.length;
    const rentLabel = filters.includeFee ? '월세+관리비 (만원)' : '월세 (만원)';

    const toggleOption = (option) => {
        const nextOptions = filters.options.includes(option)
            ? filters.options.filter((selected) => selected !== option)
            : [...filters.options, option];
        onChange({ options: nextOptions });
    };

    // select의 값은 문자열이라 금액은 숫자로 바꾼다. "전체"는 null이 된다.
    const changeAmount = (key) => (value) => onChange({ [key]: Number(value) || null });

    const handleSubmit = (event) => {
        event.preventDefault();
        onSearch();
    };

    return (
        <form className="search" onSubmit={handleSubmit}>
            <div className="search-zones">
                <RegionFilter selectedZones={filters.zones} onChange={(zones) => onChange({ zones })} />
            </div>

            <div className="search-bar">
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
                <button type="submit" className="search-submit">
                    <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i> {count}개 방 보기
                </button>
            </div>

            <div className="search-extra">
                <button type="button" className="link-button" aria-expanded={showOptions} onClick={() => setShowOptions(!showOptions)}>
                    <i className="fa-solid fa-sliders" aria-hidden="true"></i> 상세 검색{selectedCount > 0 && ` (${selectedCount})`}
                </button>
                <label className="switch">
                    <input
                        type="checkbox"
                        role="switch"
                        checked={filters.includeFee}
                        onChange={(event) => onChange({ includeFee: event.target.checked })}
                    />
                    관리비 포함 금액으로 보기
                </label>
                <button type="button" className="link-button" onClick={onReset}>초기화</button>
            </div>

            {showOptions && (
                <fieldset className="search-options">
                    <legend>선택한 옵션을 모두 갖춘 방</legend>
                    {OPTIONS.map((option) => (
                        <label key={option}>
                            <input type="checkbox" checked={filters.options.includes(option)} onChange={() => toggleOption(option)} /> {option}
                        </label>
                    ))}
                </fieldset>
            )}
        </form>
    );
}

export default SearchBar;
