import React, { useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Card, Col, Form, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";

function ApplyWorkFromOffice() {
  const [workArea, setWorkArea] = useState("");
  const [wfoDate, setWfoDate] = useState("");
  const [comments, setComments] = useState("");
  const [reportingManager, setReportingManager] = useState("");

  const handleApply = () => {
    // // Handle the logic for applying to work from the office
    // // You can send the data to a server or perform any necessary actions here
    // console.log("Work From Office Applied", {
    //   workArea,
    //   wfoDate,
    //   comments,
    //   reportingManager,
    // });
  };
  const columnDefs = [
    { headerName: appLables.applyWfo.tableHeader.wfoDate, field: "wfoDate" },
    { headerName: appLables.applyWfo.tableHeader.workArea, field: "workArea" },
    { headerName: appLables.applyWfo.tableHeader.status, field: "status" },
  ];
  
  const rowData = [
    {
      wfoDate: "2023-09-15",
      workArea: "General Access Area",
      status: "Approved",
    },
    {
      wfoDate: "2023-09-30",
      workArea: "Restricted Area",
      status: "Pending",
    },
    {
      wfoDate: "2023-10-10",
      workArea: "Restricted Area",
      status: "Approved",
    },
  ];
  const handleReset = () => {
    // Clear the form data
    setWorkArea("");
    setWfoDate("");
    setComments("");
    setReportingManager("");
  };

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.applyWfo.headings.applyWFO}
          </div>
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
                          {appLables.applyWfo.labels.workArea}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        className="form-control form-control-sm"
                        name="workArea"
                        value={workArea}
                        onChange={(e) => {
                          setWorkArea(e.target.value);
                        }}
                      >
                        <option value="">Select Manager</option>
                        <option value="manager1">Manager 1</option>
                        <option value="manager2">Manager 2</option>
                        {/* Add more manager options */}
                      </SearchableDropDown>
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.applyWfo.labels.wfoDate}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="date"
                        id="wfoDate"
                        className="form-control form-control-sm"
                        name="wfoDate"
                        value={wfoDate}
                        onChange={(e) => {
                          setWfoDate(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.applyWfo.labels.comments}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <textarea
                        className="h-100 description rows={4}"
                        id="workAccomplished"
                        name="workAccomplished"
                        value={comments}
                        onChange={(e) => {
                          setComments(e.target.value);
                        }}
                      ></textarea>
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.applyWfo.labels.reportingManager}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="reportingManager"
                        value={reportingManager}
                        onChange={(e) => {
                          setReportingManager(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-1" style={{ textAlign: "right" }}>
                <div>
                  <button
                    className="btn btn-primary btn-md"
                    onClick={handleApply}
                  >
                    {appLables.generic.buttons.apply}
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
              <hr />
              <div className="compOffRegisteredTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header className=" cardHeader">
                    <div className="cardHeading">
                      {" "}
                      {appLables.applyWfo.headings.wfoStatus}{" "}
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 400}
                      rows={rowData}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      pagination={true}
                      pageSize={5}
                      // showPageSize={true}
                      // showSearch={true}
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
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
    </div>
  );
}

export default ApplyWorkFromOffice;
