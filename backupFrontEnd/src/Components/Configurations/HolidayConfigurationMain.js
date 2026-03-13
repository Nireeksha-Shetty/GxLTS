import React from "react";
import AdminHolidayConfiguration from "./AdminHolidayConfiguration";
import AdminViewOptionalHolidays from "./AdminViewOptionalHolidays";
import { Card, Tab, Tabs } from "react-bootstrap";
import AdminViewMandatoryHolidayConfiguration from "./AdminViewMandatoryHolidayConfiguration";

function HolidayConfigurationMain() {
  return (
    <div>
      <Card className="mt-1 me-2 mb-8">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">Holiday Configuration</div>
        </Card.Header>
        <Tabs
          defaultActiveKey="addHoliday"
          id="fill-tab-example"
          className="mb-2 tabs"
          fill
        >
          <Tab eventKey="addHoliday" title="Add Holiday">
            <AdminHolidayConfiguration />
          </Tab>
          <Tab eventKey="addOptionaHoliday" title="View Mandatory Holiday">
            <AdminViewMandatoryHolidayConfiguration />
          </Tab>
          <Tab eventKey="viewOptionaHoliday" title="View Optional Holiday">
            <AdminViewOptionalHolidays />
          </Tab>
        </Tabs>
      </Card>
    </div>
  );
}

export default HolidayConfigurationMain;
