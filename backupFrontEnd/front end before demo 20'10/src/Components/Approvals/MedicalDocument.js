import React, { useState } from "react";
import { Card, Row, Col, Form, Button } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { appLables } from "../../LabelConfig";

function MedicalDocument() {
  const [employeeName, setEmployeeName] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");

  const handleGetDetails = () => {
    
  };

  const handleReset = () => {
    setEmployeeName("");
  };

  const columnDefs = [
    { headerName: appLables.medicalDocuments.tableHeader.empId, field: "empId" },
    { headerName: appLables.generic.labels.empName, field: "empName" },
    { headerName: appLables.generic.labels.fromDate, field: "fromDate" },
    { headerName: appLables.generic.labels.toDate, field: "toDate" },
    { headerName: appLables.medicalDocuments.tableHeader.documentsUploaded, field: "documentUploaded" },
    { headerName: appLables.medicalDocuments.tableHeader.documentsDownload, field: "documentDownload" },
  ];

  const rowData = [
    {
      
      empId: "3896",
      empName: "Susmitha",
      fromDate: "2023-09-15",
      toDate: "2023-09-20",
      documentUploaded: "Testing Uploaded",
      documentDownload: "Testing Downloaded",
    },
    {
      empId: "3899",
      empName: "Varsha",
      fromDate: "2023-09-15",
      toDate: "2023-09-15",
      documentUploaded: "Testing Uploaded",
      documentDownload: "Testing Downloaded",
    },
  ];

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
        <div className="cardHeading">{appLables.medicalDocuments.headings.medicalDocuments}</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form>
            <Row className="mb-3">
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
                        className="form-control form-control-sm"
                        name="employeeName"
                        value={employeeName}
                        onChange={(e) => {
                            setEmployeeName(e.target.value);
                          }}
                      >
                      </SearchableDropDown>
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                        {appLables.generic.labels.empCode}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        className="form-control form-control-sm"
                        name="employeeCode"
                        value={employeeCode}
                        onChange={(e) => {
                            setEmployeeCode(e.target.value);
                          }}
                      >
                      </SearchableDropDown>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-1" style={{ textAlign: "right" }}>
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
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>

      <div className="mt-3">
        <Card className="mt-2 me-2">
          <Card.Header className="cardHeader">
            <div className="cardHeading">{appLables.medicalDocuments.headings.approvalPendingMedicalDocuments}</div>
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
          </Card.Body>
        </Card>
        <Card className="mt-2 me-2">
          <Card.Header className="cardHeader">
            <div className="cardHeading">{appLables.medicalDocuments.headings.approvedMedicalDocuments}</div>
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
          </Card.Body>
        </Card>

      </div>
    </div>
  );
}

export default MedicalDocument;
