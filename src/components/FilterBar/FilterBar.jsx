import { useEffect, useState } from 'react';
import RegionFilter from '../RegionFilter/RegionFilter';
import MapIcon from '../MapIcon/MapIcon';
import { OPTIONS, TYPES, validateRentRange } from '../../utils/rooms';

const DEPOSITS = [200, 300, 500, 700, 1000];

const LINK_BUTTON = 'cursor-pointer border-0 bg-transparent px-0 py-1.5 text-inherit hover:underline hover:underline-offset-4';
const CHECK_LABEL = 'inline-flex cursor-pointer items-center gap-1.5';
const FIELD_LABEL = 'text-[12px] text-muted';
const AMOUNT_INPUT = 'w-[72px] rounded-none border-0 border-b border-solid border-line bg-transparent px-0 py-1.5 text-inherit placeholder:text-muted aria-[invalid=true]:border-danger';

// URL에서 온 값이 목록에 없어도 선택된 상태로 보여준다.
const withCurrentValue = (items, current) => {
    if (!current || items.includes(current)) return items;
    return [...items, current];
};

function SelectField({ label, value, items, formatItem = (item) => item, onChange }) {
    return (
        <label className="grid gap-0.5">
            <span className={FIELD_LABEL}>{label}</span>
            <select
                className="cursor-pointer rounded-none border-0 border-b border-solid border-line bg-transparent py-1.5 pl-0 pr-1 text-inherit"
                value={value || ''}
                onChange={(event) => onChange(event.target.value)}
            >
                <option value="">전체</option>
                {withCurrentValue(items, value).map((item) => (
                    <option key={item} value={item}>{formatItem(item)}</option>
                ))}
            </select>
        </label>
    );
}

// 월세 범위를 직접 입력하는 폼. [적용]을 누르면 값을 검사하고, 문제가 있으면 이유를 알려 준 뒤 조건을 바꾸지 않는다.
function RentRangeForm({ label, minRent, maxRent, onApply }) {
    const [draft, setDraft] = useState({ min: minRent ?? '', max: maxRent ?? '' });
    const [error, setError] = useState('');

    // 초기화하거나 주소가 바뀌어 조건이 달라지면 입력칸도 그 값을 따라간다.
    useEffect(() => {
        setDraft({ min: minRent ?? '', max: maxRent ?? '' });
        setError('');
    }, [minRent, maxRent]);

    const handleSubmit = (event) => {
        event.preventDefault();
        const result = validateRentRange(draft.min, draft.max);

        if (result.error) {
            setError(result.error);
            return;
        }
        setError('');
        onApply({ minRent: result.min, maxRent: result.max });
    };

    const amountInput = (name, text) => (
        <input
            className={AMOUNT_INPUT}
            type="text"
            inputMode="numeric"
            placeholder={text}
            aria-label={`${text} 월세`}
            aria-invalid={error !== ''}
            aria-describedby={error ? 'rent-range-error' : undefined}
            value={draft[name]}
            onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
        />
    );

    return (
        <form className="grid gap-0.5" onSubmit={handleSubmit} noValidate>
            <span className={FIELD_LABEL}>{label}</span>
            <div className="flex items-center gap-2">
                {amountInput('min', '최소')}
                <span aria-hidden="true">~</span>
                {amountInput('max', '최대')}
                <button type="submit" className="cursor-pointer rounded border-0 bg-ink px-3 py-1.5 text-[13px] text-bg">적용</button>
            </div>
            {error && <p id="rent-range-error" role="alert" className="m-0 mt-1 text-[12px] text-danger">{error}</p>}
        </form>
    );
}

// 방 목록 위에 붙어 다니는 얇은 필터 줄. 지역은 항상 보이고 나머지 조건은 펼쳐서 고른다.
function FilterBar({ filters, onChange, onReset, count }) {
    const [showMore, setShowMore] = useState(false);
    const rentLabel = filters.includeFee ? '월세+관리비 (만원)' : '월세 (만원)';

    // 지역 말고 적용 중인 조건의 개수
    const moreCount = [filters.type, filters.maxDeposit, filters.minRent, filters.maxRent, filters.includeFee].filter(Boolean).length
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
        // 메뉴 바로 아래에 붙어 다니고, 메뉴가 숨으면(.nav-hidden) 그 자리로 올라간다.
        <div className="sticky top-[var(--header-h,0px)] z-[1000] bg-bg text-[14px] transition-[top] duration-[450ms] [.nav-hidden_&]:top-0">
            <div className="wrap flex flex-wrap items-center gap-x-7 gap-y-1 py-3.5">
                <RegionFilter variant="text" selectedZones={filters.zones} onChange={(zones) => onChange({ zones })} />
                <p className="m-0 ml-auto text-muted"><b className="font-semibold text-ink">{count}</b>개의 방</p>
                <button type="button" className={LINK_BUTTON} aria-expanded={showMore} onClick={() => setShowMore(!showMore)}>
                    조건 더 보기{moreCount > 0 && ` (${moreCount})`}
                </button>
                <MapIcon plain />
            </div>

            {showMore && (
                <div className="wrap flex flex-wrap items-end gap-x-8 gap-y-3.5 pb-[18px] pt-1.5">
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
                    <RentRangeForm label={rentLabel} minRent={filters.minRent} maxRent={filters.maxRent} onApply={onChange} />
                    <fieldset className="m-0 flex flex-wrap gap-x-[18px] gap-y-1.5 border-0 p-0 pb-1.5">
                        <legend className="sr-only">선택한 옵션을 모두 갖춘 방</legend>
                        {OPTIONS.map((option) => (
                            <label key={option} className={CHECK_LABEL}>
                                <input className="accent-ink" type="checkbox" checked={filters.options.includes(option)} onChange={() => toggleOption(option)} /> {option}
                            </label>
                        ))}
                    </fieldset>
                    <label className={`${CHECK_LABEL} pb-1.5`}>
                        <input
                            className="accent-ink"
                            type="checkbox"
                            role="switch"
                            checked={filters.includeFee}
                            onChange={(event) => onChange({ includeFee: event.target.checked })}
                        />
                        관리비 포함
                    </label>
                    <button type="button" className={`${LINK_BUTTON} ml-auto`} onClick={onReset}>초기화</button>
                </div>
            )}
        </div>
    );
}

export default FilterBar;
