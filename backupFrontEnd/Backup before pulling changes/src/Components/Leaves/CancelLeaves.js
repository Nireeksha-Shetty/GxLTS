import React, { useState } from "react";
import { Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";

function CancelLeaves() {
  const [selectedRows, setSelectedRows] = useState([]);

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    { headerName: "Leave Type", field: "leaveType" },
    { headerName: "From Date", field: "fromDate" },
    { headerName: "To Date", field: "toDate" },
    { headerName: "No Of Days", field: "noOfDays" },
    { headerName: "Leave Status", field: "leaveStatus" },
    { headerName: "Approval Manager", field: "approvalManager" },
    { headerName: "Leave Description", field: "leaveDescription" },
    // {
    //   headerName: "Comments",
    //   field: "comments",
    //   cellRenderer: (params) => {
    //     console.log(selectedRows)
    //     const isSelected = selectedRows.includes(params.data);
    //     return isSelected ? (
    //       <textarea style={{width: "100%", height: "60px"}}></textarea>
    //     ) : params.value;
    //   },
    // },
  ];

  const rowData = [
    {
      leaveType: "Vacation",
      fromDate: "2023-09-01",
      toDate: "2023-09-05",
      noOfDays: 5,
      leaveStatus: "Approved",
      approvalManager: "John Doe",
      leaveDescription: "Taking a vacation trip",
      comments: "Enjoy your vacation!",
    },
    {
      leaveType: "Vacation2",
      fromDate: "2023-09-01",
      toDate: "2023-09-05",
      noOfDays: 5,
      leaveStatus: "Approved",
      approvalManager: "John Doe",
      leaveDescription: "Taking a vacation trip",
      comments: "Enjoy your vacation!",
    },
    {
      leaveType: "Vacation3",
      fromDate: "2023-09-01",
      toDate: "2023-09-05",
      noOfDays: 5,
      leaveStatus: "Approved",
      approvalManager: "John Doe",
      leaveDescription: "Taking a vacation trip",
      comments: "Enjoy your vacation!",
    },
  ];

  const handleSelectedRows = (selectedRows) => {
    console.log("Selected Rows:", selectedRows);
    // setSelectedRows(selectedRows);
  };

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header as="h5" className="cardHeader">
        <div className="cardHeading">Cancel Leave</div>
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
                Cancel Leave
              </button>
              &emsp;
            </div>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
}

export default CancelLeaves;
