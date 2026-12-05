import { useState } from 'react';

// 화살표를 누르면 본문이 펼쳐지고 접힌다.
function Collapse({ title, text }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="mx-auto w-full max-w-[1100px]">
            <div className="relative z-[1] flex items-center justify-between border-0 border-b border-solid border-line px-1 text-[15px] text-ink">
                <div>
                    <h2 className="font-serif font-light">{title}</h2>
                </div>
                <div className="cursor-pointer text-[18px]">
                    <i
                        className="fa-solid fa-chevron-left transition-transform duration-200 ease-in-out"
                        onClick={() => setOpen(!open)}
                        style={{ transform: open ? 'rotate(-90deg)' : 'rotate(90deg)' }}
                    ></i>
                </div>
            </div>
            <div className={`overflow-y-hidden whitespace-pre-wrap px-1 leading-[1.8] transition-all duration-300 ease-in-out ${open ? 'max-h-[400px] translate-y-0' : 'max-h-0 -translate-y-[50px]'}`}>
                <p>{text}</p>
            </div>
        </div>
    );
}

export default Collapse;
