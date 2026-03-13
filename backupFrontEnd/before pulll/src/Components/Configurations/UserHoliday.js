import React, { useState } from "react";
import AdminHolidayConfiguration from "./AdminHolidayConfiguration";
import AdminViewOptionalHolidays from "./AdminViewOptionalHolidays";
import { Card, Tab, Tabs } from "react-bootstrap";
import AdminViewMandatoryHolidayConfiguration from "./AdminViewMandatoryHolidayConfiguration";
import UploadHoliday from "./UploadHoliday";
import UserViewHolidays from "./UserViewHolidays";
import UserOptionalHolidaySelection from "./UserOptionalHolidaySelection";

function UserHoliday() {
  const [activeTab, setActiveTab] = useState("viewHoliday");

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
  };

  return (
    <div>
      <Card className="mt-1 me-2 mb-8">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">Holiday</div>
        </Card.Header>
        <Tabs
          activeKey={activeTab}
          onSelect={handleTabChange}
          id="fill-tab-example"
          className="mb-2 tabs"
          fill
        >
          <Tab eventKey="viewHoliday" title="Holiday">
            {activeTab === "viewHoliday" && <UserViewHolidays />}
          </Tab>
          <Tab eventKey="optionaHoliday" title="Optional Holiday">
            {activeTab === "optionaHoliday" && <UserOptionalHolidaySelection />}
          </Tab>
        </Tabs>
      </Card>
    </div>
  );
}

export default UserHoliday;
