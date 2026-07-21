import Footer from "../../components/Footer/Footer"
import GovernmentLinksSlider from "../../components/Footer/GovernmentLinksSlider"
import NoticeBoard from "../../components/Noticeboard/Noticeboard"
import Searchbox from "../../components/Search/Searchbox"


const Home:React.FC = ()=>{
    return (
        <>
          <Searchbox/>
          <NoticeBoard/>
          <GovernmentLinksSlider/>
          <Footer/>
        </>
    )
}

export default Home