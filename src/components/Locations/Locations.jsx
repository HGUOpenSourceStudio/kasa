import Location from '../Location/Location';

// 휴대폰은 한 줄에 하나, 태블릿은 둘, 데스크톱은 셋.
function Locations({ rooms, includeFee }) {
    return (
        <div className="mx-auto mb-[30px] mt-2.5 grid grid-cols-1 gap-[30px] md:grid-cols-2 md:gap-10 md:bg-paper md:p-10 lg:grid-cols-3">
            {rooms.map((room) => (
                <Location key={room.id} room={room} includeFee={includeFee} />
            ))}
        </div>
    );
}

export default Locations;
