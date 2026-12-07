import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/Footer/Footer';

function ErrorPage() {
    return (
        <div className="App-page">
            <header>
                <Navbar />
            </header>
            <main>
                <div className="mb-[100px] mt-[50px] flex flex-col items-center justify-between gap-[50px]">
                    <h1 className="m-0 text-center font-serif text-[98px] font-extralight text-ink md:text-[200px]">500</h1>
                    <p className="text-balance text-center text-[18px] text-ink md:text-[36px]">오류가 발생했습니다.</p>
                    <a className="text-center text-[14px] font-medium text-ink underline md:text-[18px]" href="/">홈으로 돌아가기</a>
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default ErrorPage;
