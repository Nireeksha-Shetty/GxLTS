import "./App.css";
import { Container, ToastContainer } from "react-bootstrap";
import { Route, Routes } from "react-router-dom";
import Footer from "./Components/Footer/Footer";
import Header from "./Components/Header/Header";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { ProSidebarProvider } from "react-pro-sidebar";
import CancelLeave from "./Components/Leaves/CancelLeave";
import SideBar from "./Components/SideBar/SideBar";
import ApplyLeaves from "./Components/Leaves/ApplyLeaves";
import LeaveConfiguration from "./Components/Configurations/LeaveConfigurations";
function App() {
  return (
    <>
      <ProSidebarProvider>
      {/* <div id="sidebar">
          <SideBar />
        </div> */}
      <Header />
    <div
          id="page-content"
          className="page-content"
          style={{ minHeight: window.innerHeight - 71 }}
        >
          <Container fluid>
            <Routes>
              <Route path="/leaves/cancel-leave" element={<CancelLeave/>} />
              <Route path="/leaves/apply-leave" element={<ApplyLeaves/>} />
              <Route path="/configurations/leave-cofiguration" element={<LeaveConfiguration/>} />
            </Routes>
          </Container>
        </div>
        <Footer />

      </ProSidebarProvider>
     
    </>
  );
}

export default App;
