import React, { useEffect, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Card, Col, Form, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";

function ApplyWFH() {
  const [wfhDate, setWfhDate] = useState("");
  const [reason, setReason] = useState("");
  const [assignedStatus, setAssignedStatus] = useState("");
  const [workAccomplished, setWorkAccomplished] = useState("");
  const [reportingManager, setReportingManager] = useState("");
  const [departmentHead, setDepartmentHead] = useState("");
  const { handleSubmit } = useForm({});

  const columnDefs = [
    { headerName: "Date", field: "wfhDate" },
    { headerName: "Status", field: "status" },
  ];

  const rowData = [
    {
      wfhDate: "2023-08-15",
      status: "Approved",
    },
    {
      wfhDate: "2023-08-15",
      status: "Pending",
    },
    {
      wfhDate: "2023-08-15",
      status: "Approved",
    },
  ];

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">Apply WFH</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            // onSubmit={handleSubmit(handleLeaveSubmit)}
            >
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          WFH Date:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="date"
                        id="wfhDate"
                        class="form-control form-control-sm"
                        name="wfhDate"
                        value={wfhDate}
                        onChange={(e) => {
                          setWfhDate(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          Reason
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="reason"
                        class="form-control form-control-sm"
                        placeholder="Enter reason"
                        name="reason"
                        value={reason}
                        onChange={(e) => {
                          setReason(e.target.value);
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
                          Assigned Status:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="assignedStatus"
                        class="form-control form-control-sm"
                        name="assignedStatus"
                        value={assignedStatus}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          Work Accomplished:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <textarea
                        className="h-200 description rows={4}"
                        id="workAccomplished"
                        name="workAccomplished"
                        value={workAccomplished}
                        onChange={(e) => {
                          setWorkAccomplished(e.target.value);
                        }}
                      ></textarea>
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
                          Select Your Reporting Manager
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="reportingManager"
                        value={reportingManager}
                        // options={getReportingManagerOptionList()}
                        // onChange={reportingManagerHandler}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          Select SBU/Departement Head
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="departmentHead"
                        value={departmentHead}
                        // options={getdepartmentHeadOptionList()}
                        // onChange={departmentHeadHandler}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-1" style={{ textAlign: "right" }}>
                <div>
                  <button
                    class="compoffApplyButton"
                    onClick={() => {
                      // setCreateButtonClicked(true);
                    }}
                  >
                    Apply
                  </button>
                  &emsp;
                  <button
                     class="compoffResetButton "
                    type="button"
                    onClick={() => {
                      // resetValues();
                    }}
                  >
                    Reset
                  </button>
                  &emsp;
                </div>
              </Row>
              <hr />
              <div className="compOffRegisteredTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header className=" cardHeader">
                    <div className="cardHeading"> Work From Home Status </div>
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

export default ApplyWFH;
