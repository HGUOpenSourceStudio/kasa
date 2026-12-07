function Banner({ backgroundImage, textTitle }) {
    return (
        <div className="relative h-[150px] bg-cover bg-center bg-no-repeat md:h-[220px]" style={{ backgroundImage: `url(${backgroundImage})` }}>
            <div className="absolute inset-0 bg-[#0000009e]"></div>
            <div className="relative z-[1] m-[15px] h-full">
                <h2 className="flex h-full max-w-[400px] items-center justify-center text-balance text-left text-[32px] text-white md:max-w-none md:text-center md:text-[40px]">{textTitle}</h2>
            </div>
        </div>
    );
}

export default Banner;
