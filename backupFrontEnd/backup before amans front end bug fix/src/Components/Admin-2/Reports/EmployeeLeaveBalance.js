import React, { useState } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import SearchableDropDown from "../../CommonComponents/SearchableDropDown";
import AgGrid from "../../AgGrid/AgGrid";
import { appLables } from "../../../LabelConfig";

const EmployeeLeaveBalance = () => {
  const [empCode, setEmpCode] = useState([]);
  const [empName, setEmpName] = useState([]);
  // const [leaveType, setLeaveType] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const handleTable = () => {
    setShowResults(true);
  };

  const columnDefs = [
    { 
      headerName: appLables.generic.labels.leaveType,
      field: "leaveType" 
    },
    {
      headerName: appLables.empLeaveBalance.tableHeaders.allocatedLeave,
      field: "allocatedLeave",
    },
    {
      headerName: appLables.empLeaveBalance.tableHeaders.leaveTaken,
      field: "leaveTaken",
    },
    {
      headerName: appLables.empLeaveBalance.tableHeaders.pendingLeave,
      field: "pendingLeave",
    },
    {
      headerName: appLables.empLeaveBalance.tableHeaders.availableLeaves,
      field: "availableLeave",
    },
    {
      headerName: appLables.empLeaveBalance.tableHeaders.leaveDeductions,
      field: "leaveDeductions",
    },
    {
      headerName: appLables.empLeaveBalance.tableHeaders.rewardsLeave,
      field: "rewardsLeave",
    },
  ];

  const rowData = [
    {
      leaveType: "Bereavement Leave",
      allocatedLeave: 3,
      leaveTaken: 0,
      pendingLeave: 0,
      availableLeave: 3,
      leaveDeductions: 0,
      rewardsLeave: "",
    },
    {
      leaveType: "Casual Leave",
      allocatedLeave: 6,
      leaveTaken: 1,
      pendingLeave: 0,
      availableLeave: 5,
      leaveDeductions: 0,
      rewardsLeave: "",
    },
    {
      leaveType: "Comp Off",
      allocatedLeave: 0,
      leaveTaken: 0,
      pendingLeave: 0,
      availableLeave: 0,
      leaveDeductions: 0,
      rewardsLeave: "",
    },
    {
      leaveType: "Earned Leave",
      allocatedLeave: 129,
      leaveTaken: 174,
      pendingLeave: 0,
      availableLeave: 10,
      leaveDeductions: 41,
      rewardsLeave: "",
    },
    {
      leaveType: "LOP",
      allocatedLeave: 0,
      leaveTaken: 0,
      pendingLeave: 0,
      availableLeave: 0,
      leaveDeductions: 0,
      rewardsLeave: "",
    },
    {
      leaveType: "Marriage Leave",
      allocatedLeave: 3,
      leaveTaken: 0,
      pendingLeave: 0,
      availableLeave: 3,
      leaveDeductions: 0,
      rewardsLeave: "",
    },
    {
      leaveType: "Maternity Leave",
      allocatedLeave: 3,
      leaveTaken: 0,
      pendingLeave: 0,
      availableLeave: 3,
      leaveDeductions: 0,
      rewardsLeave: "",
    },
    {
      leaveType: "Medical Leave",
      allocatedLeave: 6,
      leaveTaken: 4,
      pendingLeave: 0,
      availableLeave: 2,
      leaveDeductions: 0,
      rewardsLeave: "",
    },
    {
      leaveType: "Miscarriage Leave",
      allocatedLeave: 4,
      leaveTaken: 0,
      pendingLeave: 0,
      availableLeave: 4,
      leaveDeductions: 0,
      rewardsLeave: "",
    },
  ];

  return (
    <div>
      <Card className="mt-3 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.employeeLeaveBalance.headings.employementLeaveBalance}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Row className="mb-4">
              <Col md={5}>
                <Row>
                  <Col md={5}>
                    <label>
                      <b>{appLables.generic.labels.empCode}:</b>
                    </label>
                  </Col>
                  <Col md={7}>
                    <SearchableDropDown name="empCode" value={empCode} />
                  </Col>
                </Row>
              </Col>
              <Col md={1}>OR</Col>
              <Col md={5}>
                <Row>
                  <Col md={5}>
                    <label>
                      <b>{appLables.generic.empName}:</b>
                    </label>
                  </Col>
                  <Col md={7}>
                    <SearchableDropDown name="empName" value={empName} />
                  </Col>
                </Row>
              </Col>
              <Col>
                <button class="getDetailsButton" onClick={handleTable}>
                  {appLables.generic.buttons.getDetails}
                </button>
              </Col>
            </Row>
            <hr />
            {showResults ? (
              <div className="leaveBalanceTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header as="h5" className="cardHeader">
                    <div className="cardHeading">
                      {appLables.employeeLeaveBalance.headings.employeeLeaveBalance}
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 300}
                      rows={rowData}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      pagination={true}
                      pageSize={10}
                      showPageSize={true}
                      showSearch={true}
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
                  </Card.Body>
                  <Row md={1} style={{ textAlign: "right" }}>
                    <Col>
                      <button className="exportToExcelButton">
                        {appLables.generic.buttons.exportToExcel}
                      </button>
                    </Col>
                  </Row>
                </Card>
              </div>
            ) : (
              <></>
            )}
          </Card.Text>
        </Card.Body>
      </Card>
    </div>
  );
};

export default EmployeeLeaveBalance;
