import React, { useState } from "react";
import {
  Card,
  Tabs,
  Tab,
} from "react-bootstrap";
import LeaveApproval from "./DelegateLeaveApproval";
import CancelLeaveApproval from "../Approvals/CancelLeaveApproval";
import { useLocation } from "react-router";
import DelegateLeaveApproval from "./DelegateLeaveApproval";
import CompOffApproval from "../Approvals/CompOffApproval";
import WFHApproval from "../Approvals/WFHApproval";
import WFOApproval from "../Approvals/WFOApproval";
import TravelApproval from "../Approvals/TravelApproval";
import ShiftApproval from "../Approvals/ShiftApproval";
import DelegateCancelLeaveApproval from "./DelegateCancelLeaveApproval";

function DelegateApproval() {
  const [activeTab, setActiveTab] = useState("LeavesApprove");
  const location = useLocation();
  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    location.state=null
  };

  return (
    <div>
      <Card className="mt-1 me-2 mb-8">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">Delegate Approvals</div>
        </Card.Header>
        <Tabs
          activeKey={activeTab}
          id="fill-tab-example"
          className="mb-2 tabs"
          fill
          onSelect={handleTabChange}
        >
          <Tab eventKey="LeavesApprove" title="Leave">
            {(activeTab)  === "LeavesApprove" && <DelegateLeaveApproval />}
          </Tab>
          <Tab eventKey="LeaveCancel" title="Leave Cancellation">
            {(activeTab)  === "LeaveCancel" && <DelegateCancelLeaveApproval />}
          </Tab>
          <Tab eventKey="CompOff" title="Comp-Off">
            {(activeTab)  === "CompOff" && <CompOffApproval />}
          </Tab>
          <Tab eventKey="WFH" title="Work From Home">
          {(activeTab) === "WFH" && <WFHApproval />}
          </Tab>
          <Tab eventKey="WFO" title="Work From Office">
          {(activeTab) === "WFO" && <WFOApproval />}
          </Tab>
          <Tab eventKey="Travel" title="Travel Request">
          {(activeTab) === "Travel" && <TravelApproval />}
          </Tab>
          <Tab eventKey="Shift" title="Shift Swap">
          {(activeTab) === "Shift" && <ShiftApproval />}
          </Tab>
        </Tabs>
      </Card>
    </div>
  );
}

export default DelegateApproval;
