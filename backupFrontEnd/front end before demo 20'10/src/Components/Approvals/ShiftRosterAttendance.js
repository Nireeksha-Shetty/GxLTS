import React, { useState } from "react";
import { Card, Row, Col, Form, Button } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { appLables } from "../../LabelConfig";

function ShiftRosterAttendance() {
  const [resourceName, setResourceName] = useState("");
  const [date, setDate] = useState("");
  const [details, setDetails] = useState("");
  const [comments, setComments] = useState("");

  const handleMarkOff = () => {};

  const handleReset = () => {
    setResourceName("");
    setDate("");
    setDetails("");
    setComments("");
  };
  const handleDelete = () => {
    // Handle delete logic for selected attendance records
    // Display confirmation message
  };

  const handleExportToExcel = () => {
    // Handle export to Excel logic for selected attendance records
  };

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    { headerName: appLables.generic.labels.empCode, field: "empCode" },
    {
      headerName: appLables.generic.labels.resourceName,
      field: "resourceName",
    },
    {
      headerName: appLables.shiftRoasterAttendance.tableHeader.weekOffDate,
      field: "date",
    },
    {
      headerName: appLables.shiftRoasterAttendance.tableHeader.details,
      field: "details",
    },
    {
      headerName: appLables.shiftRoasterAttendance.tableHeader.comments,
      field: "comments",
    },
  ];

  const rowData = [
    {
      empCode: "3896",
      resourceName: "Susmitha",
      date: "2023-09-15",
      details: "Shift 1",
      comments: "Approved",
    },
    {
      empCode: "3899",
      resourceName: "Badri",
      date: "2023-09-30",
      details: "Shift 2",
      comments: "Pending",
    },
    {
      empCode: "3886",
      resourceName: "Sindhu",
      date: "2023-10-10",
      details: "Shift 3",
      comments: "Approved",
    },
  ];

  return (
    <div>
      <Card className="mt-1 me-2 mb-8">
        <Card.Header as="h5" className=" cardHeader">
          <div className="cardHeading">
            {appLables.shiftRoasterAttendance.headings.shiftRoasterAttendance}
          </div>
        </Card.Header>
        <Card className="mt-4 me-2 ms-3">
          <Card.Header className="cardHeader">
            <div className="cardHeading">
              {appLables.shiftRoasterAttendance.headings.weekOffEntry}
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
                            {appLables.generic.labels.resourceName}:
                            <span className="classification_star">*</span>
                          </b>
                        </label>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          className="form-control form-control-sm"
                          name="resourceName"
                          value={resourceName}
                          onChange={(e) => {
                            setResourceName(e.target.value);
                          }}
                        ></SearchableDropDown>
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={5}>
                        <label>
                          <b>
                            {appLables.shiftRoasterAttendance.labels.date}:
                            <span className="classification_star">*</span>
                          </b>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="date"
                          id="date"
                          className="form-control form-control-sm"
                          name="date"
                          value={date}
                          onChange={(e) => {
                            setDate(e.target.value);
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
                            {appLables.shiftRoasterAttendance.labels.details}:
                            <span className="classification_star">*</span>
                          </b>
                        </label>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          className="form-control form-control-sm"
                          name="details"
                          value={details}
                          onChange={(e) => {
                            setDetails(e.target.value);
                          }}
                        >
                          <option value="">Select Manager</option>
                          <option value="manager1">Manager 1</option>
                          <option value="manager2">Manager 2</option>
                        </SearchableDropDown>
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={5}>
                        <label>
                          <b>
                            {appLables.shiftRoasterAttendance.labels.comments}:
                            <span className="classification_star">*</span>
                          </b>
                        </label>
                      </Col>
                      <Col md={6}>
                        <textarea
                          className="h-100 description rows={4}"
                          id="comments"
                          name="comments"
                          value={comments}
                          onChange={(e) => {
                            setComments(e.target.value);
                          }}
                        ></textarea>
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-1" style={{ textAlign: "right" }}>
                  <div>
                    <button
                      className="btn btn-primary btn-md"
                      onClick={handleMarkOff}
                    >
                      {appLables.shiftRoasterAttendance.buttons.marksAsOff}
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
        <Card className="mt-2 me-2 mb-3 ms-3">
          <Card.Header className="cardHeader">
            <div className="cardHeading">
              {appLables.shiftRoasterAttendance.headings.attendanceReport}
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
      </Card>
    </div>
  );
}

export default ShiftRosterAttendance;
