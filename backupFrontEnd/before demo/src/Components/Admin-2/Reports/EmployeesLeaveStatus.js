import React from "react";
import { Card, Col, Row } from "react-bootstrap";
import AgGrid from "../../AgGrid/AgGrid";
import { appLables } from "../../../LabelConfig";

const EmployeesLeaveStatus = () => {
  const columnDefs = [
    {
      headerName: appLables.generic.labels.empCode,
      field: "empCode",
    },
    {
      headerName: appLables.generic.labels.resourceName,
      field: "resourceName",
    },
    {
      headerName: appLables.employeeLeaveStatus.tableHeader.doj,
      field: "doj",
    },
    {
      headerName: appLables.employeeLeaveStatus.tableHeader.earnedLeave,
      field: "earnedLeave",
    },
    {
      headerName: appLables.employeeLeaveStatus.tableHeader.casualLeave,
      field: "casualLeave",
    },
    {
      headerName: appLables.employeeLeaveStatus.tableHeader.medicalLeave,
      field: "medicalLeave",
    },
    {
      headerName: appLables.employeeLeaveStatus.tableHeader.compOff,
      field: "compOff",
    },
  ];

  const rowData = [
    {
      empCode: 300644,
      resourceName: "Abdul, Sheraz Kogulur",
      doj: "07/26/2010",
      earnedLeave: 34,
      casualLeave: 1,
      medicalLeave: 5,
      compOff: 0.875,
    },
    {
      empCode: 303289,
      resourceName: "Abhijeet, Singh",
      doj: "10/21/2020",
      earnedLeave: 7,
      casualLeave: 3,
      medicalLeave: 6,
      compOff: 3,
    },
    {
      empCode: 303121,
      resourceName: "Abhilash, Melethil",
      doj: "02/05/2020",
      earnedLeave: 15,
      casualLeave: 6,
      medicalLeave: 4,
      compOff: 0,
    },
    {
      empCode: 2250,
      resourceName: "Achuthan, Jithin",
      doj: "02/15/2016",
      earnedLeave: 53,
      casualLeave: 6,
      medicalLeave: 3,
      compOff: 2,
    },
    {
      empCode: 303026,
      resourceName: "Adanki Nataraj, Gokul",
      doj: "02/18/2019",
      earnedLeave: 1,
      casualLeave: 0,
      medicalLeave: 0,
      compOff: 0,
    },
    {
      empCode: 1891,
      resourceName: "Addanki, Sinha",
      doj: "12/29/2014",
      earnedLeave: 37,
      casualLeave: 5,
      medicalLeave: 4,
      compOff: 0,
    },
  ];

  return (
    <div>
      <Card className="mt-3 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.employeeLeaveStatus.headings.employeeLeaveStatus}
          </div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 195}
            rows={rowData}
            columns={columnDefs}
            rowHeight={35}
            headerHeight={40}
            pagination={true}
            pageSize={10}
            // showPageSize={false}
            // showSearch={true}
            defaultColDef={{
              sortable: true,
              cellStyle: { wordBreak: "break-word" },
              resizable: true,
              flex: 1,
              minWidth: 100,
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
  );
};

export default EmployeesLeaveStatus;
