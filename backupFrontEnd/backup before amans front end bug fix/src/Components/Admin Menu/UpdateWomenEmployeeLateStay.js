import React, { useState, useEffect } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";

function UpdateWomenEmployeeLateStay() {
  const [date, setDate] = useState("");
  const [womanlateStayList, setWomanlateStayList] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    { headerName: appLables.updateWomanEmployeesLateStayed.tableHeader.empId, field: "empId" },
    { headerName: appLables.generic.labels.resourceName, field: "resourceName" },
    { headerName: appLables.updateWomanEmployeesLateStayed.tableHeader.account, field: "account" },
    { headerName: appLables.updateWomanEmployeesLateStayed.tableHeader.currentLocation, field: "currentLocation" },
    { headerName: appLables.updateWomanEmployeesLateStayed.tableHeader.empStatus, field: "empStatus" },
    { headerName: appLables.updateWomanEmployeesLateStayed.tableHeader.accountHead, field: "accountHead" },
    { headerName: appLables.updateWomanEmployeesLateStayed.tableHeader.reportingManager, field: "reportingManager" },
    { headerName: appLables.updateWomanEmployeesLateStayed.tableHeader.swipeDate, field: "swipeDate" },
    { headerName: appLables.updateWomanEmployeesLateStayed.tableHeader.firstIn, field: "firstIn" },
    { headerName: appLables.updateWomanEmployeesLateStayed.tableHeader.lastOut, field: "lastOut" },
    { headerName: appLables.updateWomanEmployeesLateStayed.tableHeader.to, field: "to" },
  ];

  useEffect(() => {
    // Simulated data for demonstration purposes
    const resourceDetails = [
      {
        empId: "3988",
        resourceName: "Sriraksha",
        account: "Eagle",
        currentLocation: "Bangalore",
        empStatus: "",
        accountHead: "Shesha Prasad",
        reportingManager: "Pankaj Sharma",
        swipeDate: "2023-09-14",
        firstIn: "10.30AM",
        lastOut: "9.30PM",
        to: "",
      },
      {
        empId: "3989",
        resourceName: "Raksha",
        account: "Eagle",
        currentLocation: "Bangalore",
        empStatus: "",
        accountHead: "Shesha Prasad",
        reportingManager: "Pankaj Sharma",
        swipeDate: "2023-09-14",
        firstIn: "10.30AM",
        lastOut: "9.30PM",
        to: "",
      },
      {
        empId: "3990",
        resourceName: "Sri",
        account: "Eagle",
        currentLocation: "Bangalore",
        empStatus: "",
        accountHead: "Shesha Prasad",
        reportingManager: "Pankaj Sharma",
        swipeDate: "2023-09-14",
        firstIn: "10.30AM",
        lastOut: "9.30PM",
        to: "",
      },
    ];
    setWomanlateStayList(resourceDetails);
  }, []);

  // const applyForm = async () => {
  //   const data ={
  //     date: date
  //   }
  //   await axios
  //     .get(`${END_POINT.ltsURL}/admin/getWomenStayDetails`,data)
  //     .then((respose) => {
  //       //   setTravelRequestList(respose.data);
  //       setWomanlateStayList(respose.data);
  //     })
  //     .catch((error) => console.log(error));
  // };

  const handleSelectedRows = (selectedRows) => {
    console.log("Selected Rows:", selectedRows);
    setSelectedRows(selectedRows);
  };
  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">{appLables.updateWomanEmployeesLateStayed.headings.updateWomanEmployeeLateStayed}</div>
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
                              {appLables.updateWomanEmployeesLateStayed.labels.date}:
                            </b>
                          </label>
                        </Col>
                        <Col md={6}>
                          <input
                            type="date"
                            id="date"
                            class="form-control form-control-sm"
                            name="date"
                            value={date}
                            onChange={(e) => {
                              setDate(e.target.value);
                            }}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Col style={{ textAlign: "right" }}>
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
                          {appLables.generic.buttons.getDetails}
                        </button>
                      </div>
                    </Col>
                  </Row>
                </div>
              </div>

              <hr className="horizontalLine" />

              <div className="compOffRegisteredTable">
                <Card className="mb-2">
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 385}
                      rows={womanlateStayList}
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
                      getSelectedRows={handleSelectedRows}
                    />
                  </Card.Body>
                </Card>
                <Row className="mb-2" style={{ textAlign: "right" }}>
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
                      {appLables.updateWomanEmployeesLateStayed.buttons.updateAndSendEmail}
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

export default UpdateWomenEmployeeLateStay;
