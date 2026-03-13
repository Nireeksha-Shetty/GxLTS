import React, { useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import SearchableDropDown from "../../CommonComponents/SearchableDropDown";
import AgGrid from "../../AgGrid/AgGrid";
import { appLables } from "../../../LabelConfig";

const ResourceLeaveReport = () => {
  const [showTable, setShowTable] = useState(false);
  const handleTable = () => setShowTable(true);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.resourceName,
      field: "resourceName",
    },
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveType",
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
    },
    { 
      headerName: appLables.generic.labels.noOfDays, 
      field: "noOfDays" 
    },
    { 
      headerName: appLables.generic.labels.leaveStatus, 
      field: "leaveStatus" 
    },
    {
      headerName: appLables.resourceLeaveReport.tableHeader.createdDate,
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
  ];

  const rowData = [
    {
      resourceName: "Riaz, Reda",
      leaveType: "Medical leave",
      fromDate: "12/1/2022",
      toDate: "12/1/2022",
      noOfDays: 1,
      leaveStatus: "Approved",
      createdDate: "12/1/2022",
      managerName: "Sharma, Pankaj",
      leaveDesc: "Not feeling well",
    },
  ];

  return (
    <div>
      <Card className="mt-3 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.resourceLeaveReport.headings.resourceLeaveReport}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Row className="mb-4">
              <Col md={5}>
                <Row>
                  <Col md={5}>
                    <label>
                      <b>
                        {appLables.resourceLeaveReport.labels.selectProject}:
                      </b>
                      <span className="classification_star">*</span>
                    </label>
                  </Col>
                  <Col md={7}>
                    <SearchableDropDown
                      name="project"
                      // value={project}
                    />
                  </Col>
                </Row>
              </Col>
              <Col md={5}>
                <Row>
                  <Col md={5}>
                    <label>
                      <b>{appLables.resourceLeaveReport.labels.selectEmp}:</b>
                      <span className="classification_star">*</span>
                    </label>
                  </Col>
                  <Col md={7}>
                    <SearchableDropDown
                      name="empName"
                      // value={empName}
                    />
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
            {showTable ? (
              <div className="leaveBalanceTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header as="h5" className="cardHeader">
                    <div className="cardHeading">
                      {appLables.resourceLeaveReport.headings.employeeLeaveBalance}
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

export default ResourceLeaveReport;
