import { useEffect, useState } from "react"
import Footer from "../../components/Footer/Footer"
import GovernmentLinksSlider from "../../components/Footer/GovernmentLinksSlider"
import NoticeBoard from "../../components/Noticeboard/Noticeboard"
import Searchbox from "../../components/Search/Searchbox"
import type { Recruitment } from "../../types/recruitment"
import { recruitmentApi } from "../../api/recruitmentApi"
import PageLoader from "../../components/Common/pageLoader"

const Home: React.FC = () => {
    const [loading, setLoading] = useState<boolean>(true);

    const [recruitments, setRecruitments] = useState<Recruitment[]>([]);

    useEffect(() => {
        async function loadHome() {
            try {
                setLoading(true);
                // Future:
                // Promise.all([
                // getRecruitments(),
                // getNotices(),
                // getNews()
                // ])
                const recruitments = await recruitmentApi();
                setRecruitments(recruitments);
            }
            catch (error) {
                console.error(error);
            }
            finally {
                setLoading(false);
            }
        }

        loadHome();
    },[])

    if(loading){

        return <PageLoader/>;

    }
    
    return (
        <>
            <Searchbox />
            <NoticeBoard dummyRecruitments={recruitments} />
            <GovernmentLinksSlider />
            <Footer />
        </>
    )
}

export default Home