import React, { useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import SearchableDropDown from "../../CommonComponents/SearchableDropDown";
import AgGrid from "../../AgGrid/AgGrid";
import { appLables } from "../../../LabelConfig";

const ResourceLeaveHistoryDetails = () => {
  const [empName, setEmpName] = useState([]);
  const [showTable, setShowTable] = useState(false);
  const handleTable = () => {
    setShowTable(true);
  };
  const handleReset = () => setEmpName("");

  const columnDefs = [
    {
      headerName: appLables.generic.labels.resourceName,
      field: "resourceName",
    },
    {
      headerName: appLables.resourceLeaveHistoryDetails.tableHeader.empId,
      field: "empId",
    },
    { 
      headerName: appLables.generic.labels.leaveType, 
      field: "leaveType" 
    },
    { 
      headerName: appLables.generic.labels.fromDate, 
      field: "fromDate" 
    },
    { 
      headerName: appLables.generic.labels.toDate, 
      field: "toDate" 
    },
    { 
      headerName: appLables.generic.labels.noOfDays, 
      field: "numberOfDays" 
    },
    { 
      headerName: appLables.generic.labels.leaveStatus, 
      field: "leaveStatus" 
    },
    {
      headerName: appLables.resourceLeaveHistoryDetails.tableHeaders.createdDate,
      field: "createdDate",
    },
    { 
      headerName: appLables.generic.labels.managerName, 
      field: "managerName" 
    },
    { 
      headerName: appLables.generic.labels.leaveDesc, 
      field: "leaveDesc" 
    },
    {
      headerName: appLables.resourceLeaveHistoryDetails.tableHeader.comments,
      field: "comments",
    },
  ];

  const rowData = [
    {
      resourceName: "Singh Abhijeet",
      empId: "INEE303289",
      leaveType: "",
      fromDate: "11/16/2020",
      toDate: "11/16/2020",
      numberOfDays: 2,
      leaveStatus: "By System",
      createdDate: "11/16/2020",
      managerName: "Priyanka Bhatia",
      leaveDesc: "New employee",
      comments: "NA",
    },
    {
      resourceName: "Singh Abhijeet",
      empId: "INEE303289",
      leaveType: "",
      fromDate: "2/3/2021",
      toDate: "2/3/2021",
      numberOfDays: 1,
      leaveStatus: "By System",
      createdDate: "2/3/2021",
      managerName: "Priyanka Bhatia",
      leaveDesc: "Missed applying",
      comments: "NA",
    },
    {
      resourceName: "Singh Abhijeet",
      empId: "INEE303289",
      leaveType: "Casual Leave",
      fromDate: "4/7/2021",
      toDate: "4/9/2021",
      numberOfDays: 3,
      leaveStatus: "Approved",
      createdDate: "2/22/2021",
      managerName: "Swati Shrivastav",
      leaveDesc: "Pre-planned leave",
      comments: "",
    },
    {
      resourceName: "Singh Abhijeet",
      empId: "INEE303289",
      leaveType: "Comp Off",
      fromDate: "2/12/2021",
      toDate: "2/12/2021",
      numberOfDays: 1,
      leaveStatus: "Approved",
      createdDate: "2/14/2021",
      managerName: "Swati Shrivastav",
      leaveDesc: "Need leave for personal work",
      comments: "",
    },
    {
      resourceName: "Singh Abhijeet",
      empId: "INEE303289",
      leaveType: "Comp Off",
      fromDate: "4/5/2021",
      toDate: "4/6/2021",
      numberOfDays: 2,
      leaveStatus: "Approved",
      createdDate: "2/22/2021",
      managerName: "Swati Shrivastav",
      leaveDesc: "Pre-planned leave",
      comments: "",
    },
  ];

  return (
    <div>
      <Card className="mt-3 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.resourceLeaveHistoryDetails.headings.resourceLeaveHistoryDetails}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Row className="mb-4">
              <Col md={6}>
                <Row>
                  <Col md={4}>
                    <label>
                      <b>{appLables.generic.labels.empName}:</b>
                      <span className="classification_star">*</span>
                    </label>
                  </Col>
                  <Col md={7}>
                    <SearchableDropDown name="empName" value={empName} />
                  </Col>
                </Row>
              </Col>
              <Col md={6}>
                <Row>
                  <Col md={3}>
                    <button className="getDetailsButton" onClick={handleTable}>
                      {appLables.generic.buttons.getDetails}
                    </button>
                  </Col>
                  <Col md={3}>
                    <button className="resetButton" onClick={handleReset}>
                      {appLables.generic.buttons.reset}
                    </button>
                  </Col>
                </Row>
              </Col>
            </Row>
            <hr />
            {showTable ? (
              <div className="resourceLeaveHistoryTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">
                      {appLables.resourceLeaveHistoryDetails.headings.resourceLeaveHistoryDetails}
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

export default ResourceLeaveHistoryDetails;
