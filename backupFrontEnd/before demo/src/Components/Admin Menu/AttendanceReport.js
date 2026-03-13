import React, { useState, useEffect } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";

function AttendanceReport() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [attendanceReportList, setAttendanceReportList] = useState([]);

  const columnDefs = [
    { headerName: "Emp code", field: "empCode" },
    { headerName: "Resource Name", field: "resourceName" },
    { headerName: "Attendance Date", field: "attendanceDate" },
    { headerName: "comments", field: "comments" },
    { headerName: "Reason", field: "attendanceReason" },
    { headerName: "Attendance Marked On", field: "attendanceMarkedOn" },
    { headerName: "Attendance Marked By", field: "attendanceMarkedBy" },
  ];
  //   useEffect(() => {
  //     const getAttendanceReport = async () => {
  //         const data={
  //             fromDate:fromDate,
  //             toDate:toDate
  //         }
  //       await axios
  //         .get(`${END_POINT.ltsURL}/getAttendanceReport`, data)
  //         .then((respose) => {
  //           //   setTravelRequestList(respose.data);
  //           setAttendanceReportList(respose.data);
  //         })
  //         .catch((error) => console.log(error));
  //     };
  //     getAttendanceReport();
  //   },[])

  useEffect(() => {
    // Simulated data for demonstration purposes
    const attendanceDetails = [
      {
        empCode: "3988",
        resourceName: "Sriraksha",
        attendanceDate: "2023-09-11",
        comments: "New joinee",
        attendanceReason: "New employee",
        attendanceMarkedOn: "2023-09-11",
        attendanceMarkedBy: "Yathish",
      },
      {
        empCode: "3989",
        resourceName: "Raksha",
        attendanceDate: "2023-09-11",
        comments: "New joinee",
        attendanceReason: "New employee",
        attendanceMarkedOn: "2023-09-11",
        attendanceMarkedBy: "Yathish",
      },
      {
        empCode: "3990",
        resourceName: "Sri",
        attendanceDate: "2023-09-11",
        comments: "New joinee",
        attendanceReason: "New employee",
        attendanceMarkedOn: "2023-09-11",
        attendanceMarkedBy: "Yathish",
      },
    ];
    setAttendanceReportList(attendanceDetails);
  }, []);

  // const applyForm = async () => {
  //   const data = {
  //     fromDate: fromDate,
  //     toDate: toDate,
  //   };
  //   await axios
  //     .get(`${END_POINT.ltsURL}/admin/getAttendanceReport`, data)
  //     .then((respose) => {
  //       //   setTravelRequestList(respose.data);
  //       setAttendanceReportList(respose.data);
  //     })
  //     .catch((error) => console.log(error));
  // };

  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">Attendance Report</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            // onSubmit={handleSubmit(handleSBU)}
            >
              <div className="registerCompOffFormContainer">
                <div className="registerCompOffFormContent">
                  <Row className="mb-3">
                    <Col md={5}>
                      <Row>
                        <Col md={4}>
                          <label>
                            <b>
                              From Date:
                            </b>
                          </label>
                        </Col>
                        <Col md={6}>
                          <input
                            type="date"
                            id="fromDate"
                            class="form-control form-control-sm"
                            name="fromDate"
                            value={fromDate}
                            onChange={(e) => {
                              setFromDate(e.target.value);
                            }}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Col md={5}>
                      <Row>
                        <Col md={4}>
                          <label>
                            <b>
                              To Date:
                            </b>
                          </label>
                        </Col>
                        <Col md={6}>
                          <input
                            type="date"
                            id="toDate"
                            class="form-control form-control-sm"
                            name="toDate"
                            value={toDate}
                            onChange={(e) => {
                              setToDate(e.target.value);
                            }}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Col>
                      <div className="registerCompOffButton">
                        <button
                          class="compoffApplyButton"
                          onClick={() => {
                            //   applyForm();
                            // passSign(false);
                            // window.setTimeout(function () {
                            //   window.location.reload();
                            // }, 2000);
                          }}
                        >
                          Get Details
                        </button>
                      </div>
                    </Col>
                  </Row>
                </div>
              </div>

              <hr className="horizontalLine" />

              <div className="compOffRegisteredTable">
                <Card className="mb-2">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">Attendance Report</div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 385}
                      rows={attendanceReportList}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      pagination={true}
                      pageSize={5}
                      showPageSize={true}
                      showSearch={true}
                      defaultColDef={{
                        //   filter: true,
                        // sortable: true,
                        cellStyle: { wordBreak: "break-word" },
                        resizable: true,
                        flex: 1,
                        minWidth: 100,
                        // wrapText: true,
                      }}
                    />
                  </Card.Body>
                </Card>
                <Row className="mb-2" style={{ textAlign: "right" }}>
                  <div className="registerCompOffButton">
                    <button
                      class="compoffApplyButton"
                      onClick={() => {
                      }}
                    >
                      Export to Excel
                    </button>
                    &emsp;
                  </div>
                </Row>
              </div>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
    </div>
  );
}

export default AttendanceReport;
