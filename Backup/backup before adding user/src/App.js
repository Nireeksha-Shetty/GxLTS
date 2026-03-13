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
import ApproveRejectRequest from "./Components/Approvals/Approval";
import LeaveConfiguration from "./Components/Configurations/LeaveConfigurations";
import UserContactDetails from "./Components/User/UserProfile";
import LeaveHistory from "./Components/Leaves/LeaveHistory";
import ApplyWorkFromOffice from "./Components/WFO/ApplyWFO";
import WorkFromOfficeHistory from "./Components/WFO/WFOHistory";
import Home from "./Components/Home/Home";
import Holiday from "./Components/Configurations/HolidayConfiguration";
import ApplyWFH from "./Components/WFH/ApplyWFH";
import WorkFromHomeHistory from "./Components/WFH/WorkFromHomeHistory";
import CancelWFH from "./Components/WFH/CancelWFH";

function App() {
  return (
    <>
      <ProSidebarProvider>
      <div id="sidebar">
          <SideBar />
        </div>
      <Header />
    <div
          id="page-content"
          className="page-content"
          style={{ minHeight: window.innerHeight - 71 }}
        >
          <Container fluid>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/leaves/cancel-leave" element={<CancelLeave/>} />
              <Route path="/leaves/apply-leave" element={<ApplyLeaves/>} />
              <Route path="/leave/leave-history" element={<LeaveHistory />} />
              <Route path="/configurations/leave-configuration" element={<LeaveConfiguration/>} />
              <Route path="/user/user-profile" element={<UserContactDetails/>} />
              <Route path="/approvals/approval" element={<ApproveRejectRequest/>} />
              <Route path="/wfo/apply-wfo" element={<ApplyWorkFromOffice/>} />
              <Route path="/wfo/history" element={<WorkFromOfficeHistory/>} />
              <Route path="/configurations/holiday-configuration" element={<Holiday/>} />
              <Route path="/wfh/apply-wfh" element={<ApplyWFH />} />
              <Route path="/wfh/wfh-history" element={<WorkFromHomeHistory />} />
              <Route path="/wfh/cancel-wfh" element={<CancelWFH />} />
            </Routes>
          </Container>
        </div>
        <Footer />

      </ProSidebarProvider>
     
    </>
  );
}

export default App;
