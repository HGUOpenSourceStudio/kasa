import { useState } from 'react';
import './Collapse.scss';

// 화살표를 누르면 본문이 펼쳐지고 접힌다.
function Collapse({ title, text }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="App-collapse">
            <div className="App-collapse-head">
                <div className="App-collapse-title">
                    <h2>{title}</h2>
                </div>
                <div className="App-collapse-button">
                    <i
                        className="fa-solid fa-chevron-left"
                        onClick={() => setOpen(!open)}
                        style={{ transform: open ? 'rotate(-90deg)' : 'rotate(90deg)' }}
                    ></i>
                </div>
            </div>
            <div className={open ? 'App-collapse-body show' : 'App-collapse-body'}>
                <p>{text}</p>
            </div>
        </div>
    );
}

export default Collapse;
