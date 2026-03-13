import React, { useState } from "react";
import { Card, Row, Col, Form, Button } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";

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
    { headerName: "Resource Name", field: "name" },
    { headerName: "Employee Code", field: "empCode" },
    { headerName: "Leave Type", field: "leaveType" },
    { headerName: "From Date", field: "fromDate" },
    { headerName: "To Date", field: "toDate" },
    { headerName: "No Of Days", field: "noOfDays" },
    { headerName: "Leave Status", field: "leaveStatus" },
    { headerName: "Created Date", field: "createdDate" },
    { headerName: "Manager Name", field: "managerName" },
    { headerName: "Leave Description", field: "leaveDescription" },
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
          <div className="cardHeading">Leave History Search</div>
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
                        Employee Name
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
                      Get Details
                    </button>
                    &emsp;
                    <button
                      className="btn btn-primary btn-md"
                      type="button"
                      onClick={handleReset}
                    >
                      Reset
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
            <div className="cardHeading">Leave History Report</div>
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
                  onClick={handleDelete}
                >
                  Delete
                </button>
                &emsp;
                <button
                  className="btn btn-primary btn-md"
                  type="button"
                  onClick={handleExportToExcel}
                >
                  Export to Excel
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
