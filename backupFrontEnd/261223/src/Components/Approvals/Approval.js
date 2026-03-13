import React, { useEffect, useState } from "react";
import {
  Card,
  Row,
  Button,
  Form,
  Modal,
  ModalHeader,
  ModalBody,
  Table,
  Tabs,
  Tab,
} from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import END_POINT from "../../END_POINT";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { useForm } from "react-hook-form";
import { apiGet } from "../Util/Api";
import LeaveApproval from "./LeaveApproval";
import CancelLeaveApproval from "./CancelLeaveApproval";
import { useLocation } from "react-router";
import WFHApproval from "./WFHApproval";
import WFOApproval from "./WFOApproval";
import TravelApproval from "./TravelApproval";
import ShiftApproval from "./ShiftApproval";
import CompOffApproval from "./CompOffApproval";

function ApproveRejectRequest() {
  const [activeTab, setActiveTab] = useState("leavesApprove");
  const location = useLocation();
  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    location.state=null
  };

  return (
    <div>
      <Card className="mt-1 me-2 mb-8">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">Approvals</div>
        </Card.Header>
        <Tabs
          activeKey={location.state==null ? activeTab:location.state.tabName}
          id="fill-tab-example"
          className="mb-2 tabs"
          fill
          onSelect={handleTabChange}
        >
          <Tab eventKey="leavesApprove" title="Leave">
            {(location.state?.tabName || activeTab)  === "leavesApprove" && <LeaveApproval />}
          </Tab>
          <Tab eventKey="LeaveCancel" title="Leave Cancellation">
            {(location.state?.tabName || activeTab)  === "LeaveCancel" && <CancelLeaveApproval />}
          </Tab>
          <Tab eventKey="CompOff" title="Comp-Off">
            {(location.state?.tabName || activeTab)  === "CompOff" && <CompOffApproval />}
          </Tab>
          <Tab eventKey="WFH" title="Work From Home">
          {(location.state?.tabName || activeTab) === "WFH" && <WFHApproval />}
          </Tab>
          <Tab eventKey="WFO" title="Work From Office">
          {(location.state?.tabName || activeTab) === "WFO" && <WFOApproval />}
          </Tab>
          <Tab eventKey="Travel" title="Travel Request">
          {(location.state?.tabName || activeTab) === "Travel" && <TravelApproval />}
          </Tab>
          <Tab eventKey="Shift" title="Shift Swap">
          {(location.state?.tabName || activeTab) === "Shift" && <ShiftApproval />}
          </Tab>
        </Tabs>
      </Card>
    </div>
  );
}

export default ApproveRejectRequest;
