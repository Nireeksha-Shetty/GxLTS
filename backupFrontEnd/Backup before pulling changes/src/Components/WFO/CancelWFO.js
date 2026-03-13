import React, { useState } from "react";
import { Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";

function CancelWFO() {
  const [selectedRows, setSelectedRows] = useState([]);

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    { headerName: "WFO Date", field: "wfoDate" },
    { headerName: "Work Area", field: "workArea" },
    { headerName: "Status", field: "status" },
    { headerName: "Manager Name", field: "managerName" },
    { headerName: "Comments", field: "comments" },
  ];

  const rowData = [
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

  const handleSelectedRows = (selectedRows) => {
    console.log("Selected Rows:", selectedRows);
    setSelectedRows(selectedRows);
  };

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header as="h5" className=" cardHeader">
        <div className="cardHeading">Cancel WF0</div>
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
            rowSelection="multiple"
            getSelectedRows={handleSelectedRows}
          />
          <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
            <div className="registerCompOffButton">
              <button
                  class="btn btn-primary btn-md "
                onClick={() => {
                  // setCreateButtonClicked(true);
                }}
              >
                Cancel WFO
              </button>
              &emsp;
            </div>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
}

export default CancelWFO;
