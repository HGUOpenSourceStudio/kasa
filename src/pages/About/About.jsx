import Navbar from '../../components/Navbar/Navbar';
import Banner from '../../components/Banner/Banner';
import Collapse from '../../components/Collapse/Collapse';
import Footer from '../../components/Footer/Footer';
import aboutBannerImage from '../../assets/img/about_banner.png';

const SECTIONS = [
    { title: '서비스 소개', text: '한동대 인근 자취방의 보증금, 월세, 관리비를 한눈에 비교하는 학생 팀 프로젝트입니다.' },
    { title: '지역 필터', text: '원하는 권역을 여러 개 골라 비교할 수 있습니다.' },
    { title: '지도 탐색', text: '지도에서 방의 위치를 확인하고 상세 페이지로 이동할 수 있습니다.' },
    { title: '주의', text: '양덕동·장성동 매물 7개는 다방에 등록된 실제 매물을 2026년 12월 10일 기준으로 옮긴 것으로, 지금은 거래가 끝났을 수 있습니다. 위치는 대략적인 범위만, 사진은 예시 이미지로 보여 줍니다. 한동대 앞 매물 4개는 과제용 예시 데이터입니다.' },
];

function About() {
    return (
        <div className="App-page">
            <header>
                <Navbar />
                <Banner backgroundImage={aboutBannerImage} textTitle="" />
            </header>
            <main>
                <div className="mb-5 mt-2.5 flex flex-col gap-5">
                    {SECTIONS.map(({ title, text }) => <Collapse key={title} title={title} text={text} />)}
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default About;
