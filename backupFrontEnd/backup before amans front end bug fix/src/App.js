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
import Attendance from "./Components/Attendance/Attendance";
import LTSSupport from "./Components/Support/LTSSupport";
import ResourceAvailability from "./Components/Support/ResourceAvailability";
import AccountWiseWorkAreaEntry from "./Components/Admin Menu/AccountWiseWorkAreaEntry";
import AttendanceEntry from "./Components/Admin Menu/AttendanceEntry";
import AttendanceReport from "./Components/Admin Menu/AttendanceReport";
import UpdateWomenEmployeeLateStay from "./Components/Admin Menu/UpdateWomenEmployeeLateStay";
import WorkAreasEntry from "./Components/Admin Menu/WorkAreasEntry";
import EmployeesLeaveStatus from "./Components/Admin-2/Reports/EmployeesLeaveStatus";
import EmployeeLeaveBalance from "./Components/Admin-2/Reports/EmployeeLeaveBalance";
import ResourceLeaveHistoryDetails from "./Components/Admin-2/Reports/ResourceLeaveHistoryDetails";
import HRCompOff from "./Components/Admin-2/Reports/HRCompOff";
import ResourceLeaveReport from "./Components/Admin-2/Reports/ResourceLeaveReport";
import EmployeeMedicalDocuments from "./Components/Admin-2/Reports/EmployeeMedicalDocuments";
import Delegate from "./Components/Delegation/Delegate";
import HolidayList from "./Components/Support/HolidayList";
import HolidayConfiguration from "./Components/Configurations/HolidayConfiguration";
import TravelConfiguration from "./Components/Configurations/TravelConfiguration";
import ApprovalConfiguration from "./Components/Configurations/ApprovalConfiguration";
import LeaveConfiguration from "./Components/Configurations/LeaveConfiguration";
import AssignDelegate from "./Components/Delegation/AssignDelegate";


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
              <Route path="/attendance/swipe-in-time-hours" element={<Attendance/>} />
              <Route path="/support/lts-support" element={<LTSSupport />} />
              <Route path="/support/holiday-list" element={<HolidayList />} />
              <Route path="/support/galaxe-employee-details" element={<ResourceAvailability />} />
              <Route path="/admin/attendance-entry" element={<AttendanceEntry />} />
              <Route path="/admin/attendance-report" element={<AttendanceReport />} />
              <Route path="/admin/update-woman-employees-late-stayed" element={<UpdateWomenEmployeeLateStay/>} />
              <Route path="/admin/work-area-entry" element={<WorkAreasEntry/>} />
              <Route path="/admin/account-wise-work-area-entry" element={<AccountWiseWorkAreaEntry/>} />
              <Route path="/admin/employees-leave-status" element={<EmployeesLeaveStatus />} />
              <Route path="/admin/employee-leave-balance" element={<EmployeeLeaveBalance />} />
              <Route path="/admin/resource-leave-history-details" element={<ResourceLeaveHistoryDetails />} />
              <Route path="/admin/hr-comp-off" element={<HRCompOff />} />
              <Route path="/admin/resource-leave-report" element={<ResourceLeaveReport />} />
              <Route path="/admin/employee-medical-documents" element={<EmployeeMedicalDocuments />} />
              <Route path="/delegation/delegate" element={<Delegate />} />
              <Route path="/configuration/holiday-configuration" element={<HolidayConfiguration />} />
              <Route path="/configuration/travel-configuration" element={<TravelConfiguration />} />
              <Route path="/configuration/approval-configuration" element={<ApprovalConfiguration />} />
              <Route path="/configuration/leave-configuration" element={<LeaveConfiguration />} />
              <Route path="/delegation/assign-delegate" element={<AssignDelegate />} />
            </Routes>
          </Container>
        </div>
        <Footer />
      </ProSidebarProvider>
    </>
  );
}

export default App;
