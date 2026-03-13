import React, { useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import SearchableDropDown from "../../CommonComponents/SearchableDropDown";
import AgGrid from "../../AgGrid/AgGrid";
import { appLables } from "../../../LabelConfig";

const HRCompOff = () => {

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [manager, setManager] = useState([]);
  const [showTable, setShowTable] = useState(false);
  const handleTable = () => {
    setShowTable(true);
  };

  const columnDefs = [
    {
      headerName: appLables.generic.labels.resourceName,
      field: "resourceName",
    },
    { 
      headerName: appLables.generic.labels.workedHours, 
      field: "workedHours" 
    },
    { 
      headerName: appLables.generic.labels.workedOn, 
      field: "workedOn" 
    },
    {
      headerName: appLables.generic.labels.registeredOn,
      field: "registeredOn",
    },
    { 
      headerName: appLables.generic.labels.managerName, 
      field: "managerName" 
    },
    {
      headerName: appLables.hrCompOff.tableHeader.approvedOn,
      field: "approvedOn",
    },
    {
      headerName: appLables.generic.labels.managerComments,
      field: "managerComment",
    },
    {
      headerName: appLables.hrCompOff.tableHeader.adminComment,
      field: "adminComment",
    },
  ];

  const rowData = [
    {
      resourceName: "Mohan Rao Gorle",
      workedHours: 11,
      workedOn: "6/5/2021",
      registeredOn: "6/5/2021",
      managerName: "Ashok Sheshadri",
      approvedOn: "6/6/2021",
      managerComment: "",
      adminComment: 168,
    },
    {
      resourceName: "Shivraj Gurlingappa",
      workedHours: 11,
      workedOn: "6/5/2021",
      registeredOn: "6/6/2021",
      managerName: "Ashok Sheshadri",
      approvedOn: "6/6/2021",
      managerComment: "",
      adminComment: 176,
    },
    {
      resourceName: "Ajay Kumar Ballani",
      workedHours: 8,
      workedOn: "6/5/2021",
      registeredOn: "6/6/2021",
      managerName: "Ashok Sheshadri",
      approvedOn: "6/6/2021",
      managerComment: "",
      adminComment: 176,
    },
    {
      resourceName: "Ginnela Sarat Kumar",
      workedHours: 8,
      workedOn: "6/5/2021",
      registeredOn: "6/6/2021",
      managerName: "Ashok Sheshadri",
      approvedOn: "6/6/2021",
      managerComment: "",
      adminComment: 176,
    },
    {
      resourceName: "Mohan Rao Gorle",
      workedHours: 10,
      workedOn: "6/2/2021",
      registeredOn: "6/2/2021",
      managerName: "Ashok Sheshadri",
      approvedOn: "6/5/2021",
      managerComment: "",
      adminComment: 168,
    },
  ];

  return (
    <div>
      <Card className="mt-3 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">{appLables.hrCompOff.headings.hrCompOff}</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Row className="mb-3">
              <Col md={4}>
                <Row>
                  <Col md={4}>
                    <label>
                      <b>{appLables.hrCompOff.labels.manager}:</b>
                      <span className="classification_star">*</span>
                    </label>
                  </Col>
                  <Col md={8}>
                    <SearchableDropDown name="manager" value={manager} />
                  </Col>
                </Row>
              </Col>
              <Col md={4}>
                <Row>
                  <Col md={4}>
                    <label>
                      <b>{appLables.generic.labels.fromDate}:</b>
                      <span className="classification_star">*</span>
                    </label>
                  </Col>
                  <Col md={6}>
                    <input
                      type="date"
                      id="fromDate"
                      class="form-control form-control-sm"
                      name="fromDate"
                      placeholder="Enter from date"
                      value={fromDate}
                    />
                  </Col>
                </Row>
              </Col>
              <Col md={4}>
                <Row>
                  <Col md={4}>
                    <label>
                      <b>{appLables.generic.labels.toDate}:</b>
                      <span className="classification_star">*</span>
                    </label>
                  </Col>
                  <Col md={6}>
                    <input
                      type="date"
                      id="toDate"
                      class="form-control form-control-sm"
                      name="toDate"
                      placeholder="Enter to date"
                      value={toDate}
                    />
                  </Col>
                </Row>
              </Col>
              <Row
                className="mb-1"
                style={{ textAlign: "right", marginTop: "0.5rem" }}
              >
                <div>
                  <button class="getDetailsButton" onClick={handleTable}>
                    {appLables.generic.buttons.getDetails}
                  </button>
                </div>
              </Row>
            </Row>
            <hr />
            {showTable ? (
              <div className="hrCompOffTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">
                      {appLables.hrCompOff.headings.hrCompOff}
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

export default HRCompOff;
