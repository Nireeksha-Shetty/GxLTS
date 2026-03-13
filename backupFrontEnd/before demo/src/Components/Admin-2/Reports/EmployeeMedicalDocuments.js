import React, { useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import SearchableDropDown from "../../CommonComponents/SearchableDropDown";
import { appLables } from "../../../LabelConfig";
import AgGrid from "../../AgGrid/AgGrid";

const EmployeeMedicalDocuments = () => {
  const [empCode, setEmpCode] = useState("");
  const [empName, setEmpName] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");  
  const [showTable, setShowTable] = useState(false);
  const handleTable = () => setShowTable(true);
  const handleReset = () => {
    setEmpCode("");
    setEmpName("");
    setFromDate("");
    setToDate("");
  }

  const columnDefs = [
    {
      headerName: appLables.generic.labels.empCode,
      field: "empId",
    },
    {
      headerName: appLables.generic.labels.empName,
      field: "empName",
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
      headerName: appLables.employeeMedicalDocuments.tableHeader.docUploaded,
      field: "docUploaded",
    },
    {
      headerName: appLables.employeeMedicalDocuments.tableHeader.downloadDoc,
      field: "downloadDoc",
    },
  ];

  const rowData = [
    {
      empId: "",
      empName: "",
      fromDate: "",
      toDate: "",
      docUploaded: "",
      downloadDoc: "",
    },
  ];

  return (
    <div>
      <Card className="mt-3 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.employeeMedicalDocuments.headings.employeeMedicalDocuments}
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
                    <SearchableDropDown
                      name="empCode"
                      value={empCode}
                    />
                  </Col>
                </Row>
              </Col>
              <Col md={1}>OR</Col>
              <Col md={5}>
                <Row>
                  <Col md={5}>
                    <label>
                      <b>{appLables.generic.labels.empName}:</b>
                    </label>
                  </Col>
                  <Col md={7}>
                    <SearchableDropDown
                      name="empName"
                      value={empName}
                    />
                  </Col>
                </Row>
              </Col>
            </Row>
            <Row className="mb-4">
              <Col md={5}>
                <Row>
                  <Col md={5}>
                    <label>
                      <b>{appLables.generic.labels.fromDate}:</b>
                    </label>
                  </Col>
                  <Col md={7}>
                    <input
                      name="fromDate"
                      type="date"
                      className="form-control form-control-sm"
                      value={fromDate}
                    />
                  </Col>
                </Row>
              </Col>
              <Col md={1}>OR</Col>
              <Col md={5}>
                <Row>
                  <Col md={5}>
                    <label>
                      <b>{appLables.generic.labels.toDate}:</b>
                    </label>
                  </Col>
                  <Col md={7}>
                    <input
                      name="toDate"
                      type="date"
                      className="form-control form-control-sm"
                      value={toDate}
                    />
                  </Col>
                </Row>
              </Col>
              <Row
                className="mb-2"
                style={{ textAlign: "right", marginTop: "0.5rem" }}
              >
                <Col md={11}>
                  <div>
                    <button className="getDetailsButton" onClick={handleTable}>
                      {appLables.generic.buttons.getDetails}
                    </button>
                  </div>
                </Col>
                <Col md={1}>
                  <div>
                    <button className="resetButton" onClick={handleReset}>
                      {appLables.generic.buttons.reset}
                    </button>
                  </div>
                </Col>
              </Row>
            </Row>
            <hr />
            {showTable ? (
              <div className="leaveBalanceTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header as="h5" className="cardHeader">
                    <div className="cardHeading">
                      {appLables.employeeMedicalDocuments.headings.employeeMedicalDocuments}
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

export default EmployeeMedicalDocuments;
