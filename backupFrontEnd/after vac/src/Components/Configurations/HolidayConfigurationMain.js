import React, { useState } from "react";
import AdminHolidayConfiguration from "./AdminHolidayConfiguration";
import AdminViewOptionalHolidays from "./AdminViewOptionalHolidays";
import { Card, Tab, Tabs } from "react-bootstrap";
import AdminViewMandatoryHolidayConfiguration from "./AdminViewMandatoryHolidayConfiguration";
import UploadHoliday from "./UploadHoliday";

function HolidayConfigurationMain() {
  const [activeTab, setActiveTab] = useState("addHoliday");

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
  };

  return (
    <div>
      <Card className="mt-1 me-2 mb-8">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">Holiday Configuration</div>
        </Card.Header>
        <Tabs
          activeKey={activeTab}
          onSelect={handleTabChange}
          id="fill-tab-example"
          className="mb-2 tabs"
          fill
        >
          <Tab eventKey="addHoliday" title="Add Holiday">
            {activeTab === "addHoliday" && <AdminHolidayConfiguration />}
          </Tab>
          {/* <Tab eventKey="addOptionaHoliday" title="View Mandatory Holiday">
            {activeTab === "addOptionaHoliday" && <AdminViewMandatoryHolidayConfiguration />}
          </Tab>
          <Tab eventKey="viewOptionaHoliday" title="View Optional Holiday">
            {activeTab === "viewOptionaHoliday" && <AdminViewOptionalHolidays />}
          </Tab> */}
          <Tab eventKey="uploadHoliday" title="Upload Holiday">
            {activeTab === "uploadHoliday" && <UploadHoliday />}
          </Tab>
        </Tabs>
      </Card>
    </div>
  );
}

export default HolidayConfigurationMain;
