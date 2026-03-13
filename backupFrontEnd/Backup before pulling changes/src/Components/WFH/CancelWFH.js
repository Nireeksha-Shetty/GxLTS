import React, { useState } from "react";
import { Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";

function CancelWFH() {
  const [selectedRows, setSelectedRows] = useState([]);

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    { headerName: "Date", field: "Date" },
    { headerName: "Reason For WFH", field: "reasonForWFH" },
    { headerName: "Is Billable", field: "isBillable" },
    { headerName: "Work Accomplished", field: "workAccomplished" },
    { headerName: "Status", field: "status" },
    { headerName: "Approval Manager", field: "approvalManager" },
    { headerName: "Department Head", field: "departmentHead" },
  ];

  const rowData = [
    {
      Date: "2023-09-05",
      reasonForWFH: "Client meeting",
      isBillable: "Yes",
      workAccomplished:
        "Met with the client and discussed project requirements.",
      status: "Approved",
      approvalManager: "John Doe",
      departmentHead: "Jane Smith",
    },
    {
      Date: "2023-08-15",
      reasonForWFH: "Illness",
      isBillable: "No",
      workAccomplished: "Rested and recovered from the illness.",
      status: "Pending",
      approvalManager: "Alice Johnson",
      departmentHead: "Bob Smith",
    },
    {
      Date: "2023-10-01",
      reasonForWFH: "Personal reasons",
      isBillable: "No",
      workAccomplished: "Worked on personal projects.",
      status: "Approved",
      approvalManager: "Eva Davis",
      departmentHead: "Charlie Brown",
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
        <div className="cardHeading">Cancel WFH</div>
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
                Cancel WFH
              </button>
              &emsp;
            </div>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
}

export default CancelWFH;
