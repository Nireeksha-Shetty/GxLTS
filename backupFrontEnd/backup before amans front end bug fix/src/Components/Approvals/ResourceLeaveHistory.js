import React, { useState } from "react";
import { Card, Row, Col, Form, Button } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { appLables } from "../../LabelConfig";

function ResourceLeaveHistory() {
  const [employeeName, setEmployeeName] = useState("");

  const handleDelete = () => {
    // Handle delete logic for selected attendance records
    // Display a confirmation message
  };

  const handleExportToExcel = () => {
    // Handle export to Excel logic for selected attendance records
  };
  const handleGetDetails = () => {};

  const handleReset = () => {
    setEmployeeName("");
  };

  const columnDefs = [
    { headerName: appLables.generic.labels.resourceName, field: "name" },
    { headerName: appLables.generic.labels.empCode, field: "empCode" },
    { headerName: appLables.generic.labels.leaveType, field: "leaveType" },
    { headerName: appLables.generic.labels.fromDate, field: "fromDate" },
    { headerName: appLables.generic.labels.toDate, field: "toDate" },
    { headerName: appLables.generic.labels.noOfDays, field: "noOfDays" },
    { headerName: appLables.generic.labels.leaveStatus, field: "leaveStatus" },
    { headerName: appLables.resourceLeaveHistory.tableHeader.createdDate, field: "createdDate" },
    { headerName: appLables.generic.labels.managerName, field: "managerName" },
    { headerName: appLables.generic.labels.leaveDesc, field: "leaveDescription" },
  ];

  const rowData = [
    {
      name: "Susmitha",
      empCode: "3896",
      leaveType: "Earned Leave",
      fromDate: "2023-09-15",
      toDate: "2023-09-20",
      noOfDays: "5",
      leaveStatus: "Pending",
      createdDate: "2023-09-15",
      managerName: "Pankaj Sharma",
      leaveDescription: "Family Emergency",
    },
    {
      name: "Varsha",
      empCode: "3899",
      leaveType: "Medical Leave",
      fromDate: "2023-09-15",
      toDate: "2023-09-15",
      noOfDays: "1",
      leaveStatus: "Pending",
      createdDate: "2023-09-15",
      managerName: "Pankaj Sharma",
      leaveDescription: "No feeling well",
    },
  ];

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">{appLables.resourceLeaveHistory.headings.resourceLeaveHistory}</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form>
            <Row className="mb-2 mt-2">
              <Col md={6}>
                <Row>
                  <Col md={5}>
                    <label>
                      <b>
                      {appLables.generic.labels.empName}:
                        <span className="classification_star">*</span>
                      </b>
                    </label>
                  </Col>
                  <Col md={6}>
                    <SearchableDropDown
                      name="employeeName"
                      value={employeeName}
                      onChange={(e) => {
                        setEmployeeName(e.target.value);
                      }}
                    />
                  </Col>
                  </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                  <div>
                    <button
                      className="btn btn-primary btn-md"
                      onClick={handleGetDetails}
                    >
                      {appLables.generic.buttons.getDetails}
                    </button>
                    &emsp;
                    <button
                      className="btn btn-primary btn-md"
                      type="button"
                      onClick={handleReset}
                    >
                     {appLables.generic.buttons.reset}
                    </button>
                    &emsp;
                  </div>
                  </Row>
                  </Col>
                </Row>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>

      <div className="mt-3">
        <Card className="mt-2 me-2">
          <Card.Header className="cardHeader">
            <div className="cardHeading">{appLables.resourceLeaveHistory.headings.resourceLeaveHistory}</div>
          </Card.Header>
          <Card.Body>
            <AgGrid
              height={400}
              rows={rowData}
              columns={columnDefs}
              rowHeight={35}
              headerHeight={40}
              pagination={true}
              pageSize={5}
              defaultColDef={{
                filter: true,
                sortable: true,
                cellStyle: { wordBreak: "break-word" },
                resizable: true,
                flex: 1,
                minWidth: 100,
                wrapText: true,
              }}
            />

            <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
              <div>
                <button
                  className="btn btn-primary btn-md"
                  type="button"
                  onClick={handleExportToExcel}
                >
                  {appLables.generic.buttons.exportToExcel  }
                </button>
                &emsp;
              </div>
            </Row>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
}

export default ResourceLeaveHistory;
