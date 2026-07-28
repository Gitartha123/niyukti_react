import { Outlet } from "react-router-dom";
import Baselayout from "./Baselayout";

const  MainLayout:React.FC = ()=> {
  return (
    <Baselayout>
        <Outlet />
    </Baselayout>
  );
}

export default MainLayout;