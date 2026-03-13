import React, { useState, useEffect } from "react";
import { Card } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";

function WFOHistory() {
  const [rowData, setRowData] = useState([]);

  const columnDefs = [
    { headerName: "WFO Date", field: "wfoDate" },
    { headerName: "Work Area", field: "workArea" },
    { headerName: "Status", field: "status" },
    { headerName: "Manager Name", field: "managerName" },
    { headerName: "Comments", field: "comments" },
  ];
  useEffect(() => {
    // Simulated data for demonstration purposes
    const simulatedData = [
        {
            wfoDate: "2023-09-15",
            workArea: "Restricted Area",
            status: "Approved",
            managerName: "Sharma Pankaj",
            comments: "DA Work",
          },
          {
              wfoDate: "2023-09-30",
              workArea: "General Access Area",
              status: "Approved",
              managerName: "Sharma Pankaj",
              comments: "Working on the given task",
          },
          {
              wfoDate: "2023-10-10",
              workArea: "Client meeting",
              status: "Approved",
              managerName: "Sharma Pankaj",
              comments: "Working on the assigned task",
          },
    ];

    setRowData(simulatedData);
  }, []);

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header  className="cardHeader">
        <div className="cardHeading">WFO History</div>
        </Card.Header>
        <Card.Body >
          <AgGrid
            height={window.innerHeight - 305}
            rows={rowData}
            columns={columnDefs}
            rowHeight={35}
            headerHeight={40}
            pagination={true}
            pageSize={5}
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
  );
}

export default WFOHistory;
