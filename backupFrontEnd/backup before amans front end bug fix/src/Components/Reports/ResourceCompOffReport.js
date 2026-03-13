import React, { useState, useEffect } from "react";
import { Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";

function ResourceCompOffReports() {
  const [rowData, setRowData] = useState([]);
  const handleExportToExcel = () => {
    // Handle export to Excel logic for selected attendance records
  };
  const columnDefs = [
    {
      headerName: appLables.generic.labels.resourceName,
      field: "resourceName",
    },
    {
      headerName: appLables.generic.labels.workedHours,
      field: "workedHours",
    },
    {
      headerName: appLables.generic.labels.workedOn,
      field: "workedOn",
    },
    {
      headerName: appLables.generic.labels.registeredOn,
      field: "registeredOn",
    },
    {
      headerName: appLables.generic.labels.leaveStatus,
      field: "leaveStatus",
    },
    {
      headerName: appLables.generic.labels.managerName,
      field: "managerName",
    },
    {
      headerName: appLables.generic.labels.managerComments,
      field: "managerComments",
    },
  ];
  useEffect(() => {
    const simulatedData = [
      {
        resourceName: "Nikhil",
        workedHours: "8",
        workedOn: "2023-09-15",
        registeredOn: "2023-09-15",
        leaveStatus: "Comp-off Approved",
        managerName: "Padmaja Dasika",
        managerComments: "LTS Testing",
      },
      {
        resourceName: "Pournami",
        workedHours: "8",
        workedOn: "2023-09-20",
        registeredOn: "2023-09-20",
        leaveStatus: "Comp-off Approved",
        managerName: "Padmaja Dasika",
        managerComments: "LTS Testing",
      },
      {
        resourceName: "Sooraj",
        workedHours: "8",
        workedOn: "2023-09-25",
        registeredOn: "2023-09-25",
        leaveStatus: "Comp-off Pending",
        managerName: "Padmaja Dasika",
        managerComments: "LTS Testing",
      },
    ];

    setRowData(simulatedData);
  }, []);

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.resourceCompOffReport.headings.resourceCompOffHistory}
          </div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 305}
            rows={rowData}
            columns={columnDefs}
            rowHeight={35}
            headerHeight={40}
            pagination={true}
            pageSize={5}
            showPageSize={true}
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
  );
}

export default ResourceCompOffReports;
