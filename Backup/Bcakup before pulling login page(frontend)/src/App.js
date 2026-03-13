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
import CancelWorkFromOffice from "./Components/WFO/CancelWFO";
import Home from "./Components/Home/Home";
import Holiday from "./Components/Configurations/AdminHolidayConfiguration";
import ApplyWFH from "./Components/WFH/ApplyWFH";
import WorkFromHomeHistory from "./Components/WFH/WorkFromHomeHistory";
import CancelWFH from "./Components/WFH/CancelWFH";
import MainComponent from "./Components/Leaves/MainComponent";
import AdminHolidayConfiguration from "./Components/Configurations/AdminHolidayConfiguration";
import AdminOptionalHolidayConfiguration from "./Components/Configurations/AdminOptionalHolidayConfiguration";
import UserOptionalHolidaySelection from "./Components/Configurations/UserOptionalHolidaySelection";
import UserViewHolidays from "./Components/Configurations/UserViewHolidays";
import AdminViewOptionalHolidays from "./Components/Configurations/AdminViewOptionalHolidays";
import HolidayConfigurationMain from "./Components/Configurations/HolidayConfigurationMain";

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
              <Route path="/leaves/apply-leave-dynamic" element={<MainComponent/>} />
              <Route path="/leave/leave-history" element={<LeaveHistory />} />
              <Route path="/configurations/leave-configuration" element={<LeaveConfiguration/>} />
              <Route path="/user/user-profile" element={<UserContactDetails/>} />
              <Route path="/approvals/approval" element={<ApproveRejectRequest/>} />
              <Route path="/wfo/apply-wfo" element={<ApplyWorkFromOffice/>} />
              <Route path="/wfo/wfo-history" element={<WorkFromOfficeHistory/>} />
              <Route path="/wfo/cancel-wfo" element={<CancelWorkFromOffice/>} />
              <Route path="/wfo/history" element={<WorkFromOfficeHistory/>} />
              <Route path="/configurations/holiday-configuration" element={<HolidayConfigurationMain/>} />
              <Route path="/configurations/admin-holiday-configuration" element={<AdminHolidayConfiguration/>} />
              <Route path="/configurations/optional-holiday-configuration" element={<AdminOptionalHolidayConfiguration/>} />
              <Route path="/configurations/view-optional-holiday" element={<AdminViewOptionalHolidays/>} />
              <Route path="/holiday/select-optional-holiday" element={<UserOptionalHolidaySelection/>} />
              <Route path="/holiday/view-holiday" element={<UserViewHolidays/>} />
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
