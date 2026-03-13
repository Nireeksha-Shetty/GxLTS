import "./App.css";
import { Container, ToastContainer } from "react-bootstrap";
import { Route, Routes, useNavigate } from "react-router-dom";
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
import { useEffect, useState } from "react";
import ApplyLeavesDynamic from "./Components/Leaves/ApplyLeavesDynamic";
import ApplyWorkFromOfficeDynamic from "./Components/WFO/ApplyWFODynamic";
import WorkFromOfficeConfiguration from "./Components/Configurations/WorkFromOfficeConfiguration";
import HolidayConfigurationMain from "./Components/Configurations/HolidayConfigurationMain";
import UserOptionalHolidaySelection from "./Components/Configurations/UserOptionalHolidaySelection";
import UserViewHolidays from "./Components/Configurations/UserViewHolidays";
import SystemConfiguration from "./Components/Configurations/SystemConfiguration";
import ApplyCompOff from "./Components/Leaves/ApplyCompOff";
import ApplyTravelRequest from "./Components/TravelRequest/ApplyTravelRequest";
import CancelTravelRequest from "./Components/TravelRequest/CancelTravelRequest";
import CompOffHistory from "./Components/Leaves/CompOffHistory";
import TravelRequestHistory from "./Components/TravelRequest/TravelRequestHistory";
import ApplyWFHDynamic from "./Components/WFH/ApplyWFHDynamic";
import LeaveHistoryDynamic from "./Components/Leaves/LeaveHistoryDynamic";
import WFHHistoryDynamic from "./Components/WFH/WFHHistoryDynamic";
import WFOHistoryDynamic from "./Components/WFO/WFOHistoryDynamic";
import UserHoliday from "./Components/Configurations/UserHoliday";

function App() {
  const navigate = useNavigate();
  const [isUserValid, setIsUserValid] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("isLoggedIn")) {
      setIsUserValid(sessionStorage.getItem("isLoggedIn"));
    } else {
      navigate("/login");
    }
  }, []);
  return (
    <>
      {isUserValid ?
        <ProSidebarProvider>
          <div id="sidebar">
            <SideBar />
          </div>
          <Header />
          <div
            id="page-content"
            className="page-content"
            // style={{ minHeight: window.innerHeight - 71 }}
          >
            <Container fluid>

              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/leaves/cancel-leave" element={<CancelLeave />} />
                <Route path="/leaves/apply-leave" element={<ApplyLeaves />} />
                <Route path="/leaves/apply-leave-dynamic" element={<ApplyLeavesDynamic />} />
                <Route path="/leave/leave-history" element={<LeaveHistory />} />
                <Route path="/configurations/leave-configuration" element={<LeaveConfiguration />} />
                <Route path="/user/user-profile" element={<UserContactDetails />} />
                <Route path="/approvals/approval" element={<ApproveRejectRequest />} />
                <Route path="/wfo/apply-wfo" element={<ApplyWorkFromOffice />} />
                <Route path="/wfo/apply-wfo-dynamic" element={<ApplyWorkFromOfficeDynamic />} />
                <Route path="/wfo/wfo-history" element={<WorkFromOfficeHistory />} />
                <Route path="/wfo/cancel-wfo" element={<CancelWorkFromOffice />} />
                <Route path="/wfo/history" element={<WorkFromOfficeHistory />} />
                <Route path="/configurations/holiday-configuration" element={<HolidayConfigurationMain />} />
                <Route path="/holiday/view-holiday" element={<UserHoliday />} />
                <Route path="/configurations/work-from-office-configuration" element={<WorkFromOfficeConfiguration />} />
                <Route path="/wfh/apply-wfh" element={<ApplyWFH />} />
                <Route path="/wfh/wfh-history" element={<WorkFromHomeHistory />} />
                <Route path="/wfh/cancel-wfh" element={<CancelWFH />} />
                <Route path="/configurations/system-configuration" element={<SystemConfiguration />} />
                <Route path="/leaves/register-comp-off" element={<ApplyCompOff />} />
                <Route path="/leaves/comp-off-history" element={<CompOffHistory />} />
                <Route path="/travel/apply-travel-history" element={<ApplyTravelRequest />} />
                <Route path="/travel/cancel-travel-request" element={<CancelTravelRequest />} />
                <Route path="/travel/travel-request-history" element={<TravelRequestHistory />} />
                <Route path="/leave/leave-history-dynamic" element={<LeaveHistoryDynamic />}/>
                <Route path="/wfo/wfo-history-dynamic" element={<WFOHistoryDynamic />}/>
                <Route path="/wfh/wfh-history-dynamic" element={<WFHHistoryDynamic />}/>
                <Route path="/wfh/apply-wfh-dynamic" element={<ApplyWFHDynamic />}/>
              </Routes>


            </Container>
          </div>
          <Footer />

        </ProSidebarProvider>
        : ""
      }

    </>
  );
}

export default App;
