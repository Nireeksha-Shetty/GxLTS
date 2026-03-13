import "./App.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./Components/LandingPage/Login";
import Dashboard from "./Components/Home/Home";
import Header from "./Components/Header/Header";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/css/bootstrap.min.css";
import SideBar from "./Components/SideBar/SideBar";
import Footer from "./Components/Footer/Footer";
import { ProSidebarProvider } from "react-pro-sidebar";
import { Container, ToastContainer } from "react-bootstrap";
import Home from "./Components/Home/Home";
import ApplyLeaves from "./Components/Leaves/ApplyLeaves";
import CancelLeaves from "./Components/Leaves/CancelLeaves";
import LeaveHistory from "./Components/Leaves/LeaveHistory";
import ApplyWFH from "./Components/WFH/ApplyWFH";
import WorkFromHomeHistory from "./Components/WFH/WorkFromHomeHistory";
import CancelWFH from "./Components/WFH/CancelWFH";
import RegisterCompOff from "./Components/Leaves/RegisterCompOff";
import CompOffHistory from "./Components/Leaves/CompOffHistory";
import ApplyTravelRequest from "./Components/TravelRequest/ApplyTravelRequest";
import CancelTravelRequest from "./Components/TravelRequest/CancelTravelRequest";
import TravelRequestHistory from "./Components/TravelRequest/TravelRequestHistory";
import ApplyWorkFromOffice from "./Components/WFO/ApplyWFO";
import CancelWFO from "./Components/WFO/CancelWFO";
import WFOHistory from "./Components/WFO/WFOHistory";
import ApproveRejectRequest from "./Components/Approvals/Approval";
import ShiftRosterAttendance from "./Components/Approvals/ShiftRosterAttendance";
import ResourceLeaveHistory from "./Components/Approvals/ResourceLeaveHistory";
import MedicalDocument from "./Components/Approvals/MedicalDocument";
import ResourceCompOffReports from "./Components/Reports/ResourceCompOffReport";
import ResourceWfhHistory from "./Components/Reports/ResourceWfhHistory";

function App() {
  return (
    <>
      <ProSidebarProvider>
        <Header />
        <div id="sidebar">
          <SideBar />
        </div>
        <div
          className="page-content"
          style={{ minHeight: window.innerHeight - 71 }}
        >
          <Container fluid>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/leaves/apply-leaves" element={<ApplyLeaves />} />
              <Route path="/leaves/cancel-leaves" element={<CancelLeaves />} />
              <Route path="/leaves/leaves-history" element={<LeaveHistory />} />
              <Route path="/leaves/register-comp-off" element={<RegisterCompOff />} />
              <Route path="/leaves/comp-off-history" element={<CompOffHistory />} />
              <Route path="/wfh/apply-wfh" element={<ApplyWFH />} />
              <Route path="/wfh/cancel-wfh" element={<CancelWFH />} />
              <Route path="/wfh/wfh-history" element={<WorkFromHomeHistory />} />
              <Route path="/travel/apply-travel-request" element={<ApplyTravelRequest />} />
              <Route path="/travel/cancel-travel-request" element={<CancelTravelRequest />} />
              <Route path="/travel/travel-request-history" element={<TravelRequestHistory />} />
              <Route path="/wfo/apply-wfo" element={<ApplyWorkFromOffice />} />
              <Route path="/wfo/cancel-wfo" element={<CancelWFO/>} />
              <Route path="/wfo/wfo-history" element={<WFOHistory />} />
              <Route path="/approvals/approval" element={<ApproveRejectRequest/>} />
              <Route path="/approvals/shift-roster-attendance" element={<ShiftRosterAttendance/>} />
              <Route path="/approvals/medical-document" element={<MedicalDocument/>} />
              <Route path="/approvals/resource-leave-history" element={<ResourceLeaveHistory/>} />
              <Route path="/reports/resource-comp-off" element={<ResourceCompOffReports/>} />
              <Route path="/reports/resource-wfh-history" element={<ResourceWfhHistory/>} />
            </Routes>
          </Container>
        </div>
        <Footer />
      </ProSidebarProvider>
    </>
  );
}

export default App;
