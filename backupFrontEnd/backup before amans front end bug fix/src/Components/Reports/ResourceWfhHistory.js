import React, { useState } from "react";
import { Card, Row, Col, Form, Button } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { appLables } from "../../LabelConfig";

function ResourceWfhHistory() {
  const [employeeName, setEmployeeName] = useState("");

  const handleExportToExcel = () => {
    // Handle export to Excel logic for selected attendance records
  };
  const handleGetDetails = () => {};

  const handleReset = () => {
    setEmployeeName("");
  };

  const columnDefs = [
    {
      headerName: appLables.generic.labels.resourceName,
      field: "name",
    },
    {
      headerName: appLables.generic.labels.empCode,
      field: "empCode",
    },
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveType",
    },
    {
      headerName: appLables.resourceWfhHistory.tableHeader.date,
      field: "date",
    },
    {
      headerName: appLables.resourceWfhHistory.tableHeader.wfhReason,
      field: "reasonForWfh",
    },
    {
      headerName: appLables.resourceWfhHistory.tableHeader.workAccomplished,
      field: "workAccomplished",
    },
    {
      headerName: appLables.resourceWfhHistory.tableHeader.isBillable,
      field: "isBillable",
    },
    {
      headerName: appLables.generic.labels.status,
      field: "status",
    },
    {
      headerName: appLables.generic.labels.managerName,
      field: "managerName",
    },
    {
      headerName: appLables.resourceWfhHistory.tableHeader.department,
      field: "department",
    },
  ];

  const rowData = [
    {
      name: "Susmitha",
      empCode: "3896",
      leaveType: "Work From Home",
      date: "2023-09-20",
      reasonForWfh: "Covid 19",
      workAccomplished: "Working on the given task",
      isBillable: "No",
      status: "Pending",
      managerName: "Pankaj Sharma",
      department: "java",
    },
    {
      name: "Varsha",
      empCode: "3899",
      leaveType: "Work From Home",
      date: "2023-09-25",
      reasonForWfh: "Covid 19",
      workAccomplished: "Working on the given task",
      isBillable: "Yes",
      status: "Approved",
      managerName: "Pankaj Sharma",
      department: "DotNet",
    },
  ];

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.resourceWfhHistory.headings.resourceWfhHistory}
          </div>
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
            <div className="cardHeading">
              {appLables.resourceWfhHistory.headings.resourceWfhHistory}
            </div>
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
                  {appLables.generic.buttons.exportToExcel}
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

export default ResourceWfhHistory;
