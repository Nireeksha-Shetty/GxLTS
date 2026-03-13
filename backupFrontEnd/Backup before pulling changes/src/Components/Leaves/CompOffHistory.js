import React from "react";
import { Card } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
function CompOffHistory() {
  const columnDefs = [
    
    { headerName: "Resource Name", field: "resourceName" },
    { headerName: "Worked Hours", field: "workedHours" },
    { headerName: "Worked On", field: "workedOn" },
    { headerName: "Registered On", field: "registeredOn" },
    { headerName: "Leave Status", field: "leaveStatus" },
    { headerName: "Manager Name", field: "approvalManager" },
    { headerName: "Manager Comments", field: "approvalManagerComments" },
  ]

  const rowData = [
    {
        resourceName:"Aman",
        workedHours:"5",
        workedOn:"8/30/2023",
        registeredOn:"8/31/2023",
        leaveStatus:"CompOff Approved",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Approved",
    },
    {
        resourceName:"Aman",
        workedHours:"12",
        workedOn:"8/10/2023",
        registeredOn:"8/01/2023",
        leaveStatus:"CompOff Rejected",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Rejected",
    },
    {
        resourceName:"Aman",
        workedHours:"12",
        workedOn:"8/10/2023",
        registeredOn:"8/01/2023",
        leaveStatus:"CompOff Rejected",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Rejected",
    },
    {
        resourceName:"Aman",
        workedHours:"12",
        workedOn:"8/10/2023",
        registeredOn:"8/01/2023",
        leaveStatus:"CompOff Rejected",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Rejected",
    },
    {
        resourceName:"Aman",
        workedHours:"12",
        workedOn:"8/10/2023",
        registeredOn:"8/01/2023",
        leaveStatus:"CompOff Rejected",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Rejected",
    },
    {
        resourceName:"Aman",
        workedHours:"12",
        workedOn:"8/10/2023",
        registeredOn:"8/01/2023",
        leaveStatus:"CompOff Rejected",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Rejected",
    },
    {
        resourceName:"Aman",
        workedHours:"12",
        workedOn:"8/10/2023",
        registeredOn:"8/01/2023",
        leaveStatus:"CompOff Rejected",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Rejected",
    },
    {
        resourceName:"Aman",
        workedHours:"12",
        workedOn:"8/10/2023",
        registeredOn:"8/01/2023",
        leaveStatus:"CompOff Rejected",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Rejected",
    },
    {
        resourceName:"Aman",
        workedHours:"12",
        workedOn:"8/10/2023",
        registeredOn:"8/01/2023",
        leaveStatus:"CompOff Rejected",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Rejected",
    },
    {
        resourceName:"Aman",
        workedHours:"12",
        workedOn:"8/10/2023",
        registeredOn:"8/01/2023",
        leaveStatus:"CompOff Rejected",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Rejected",
    },
    {
        resourceName:"Aman",
        workedHours:"12",
        workedOn:"8/10/2023",
        registeredOn:"8/01/2023",
        leaveStatus:"CompOff Rejected",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Rejected",
    },
    {
        resourceName:"Aman",
        workedHours:"12",
        workedOn:"8/10/2023",
        registeredOn:"8/01/2023",
        leaveStatus:"CompOff Rejected",
        approvalManager:"Rajhans Kumar",
        approvalManagerComments:"Rejected",
    }
  ];

  const handleSelectedRows = (selectedRows) => {
    console.log("Selected Rows:", selectedRows);
  };

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header  className="cardHeader">
        <div className="cardHeading">Comp-Off History</div>
        </Card.Header>
        <Card.Body >
          <AgGrid
            height={window.innerHeight - 195}
            rows={rowData}
            columns={columnDefs}
            rowHeight={35}
            headerHeight={40}
            pagination={true}
            pageSize={10}
            showPageSize={true}
            showSearch={true}
            defaultColDef={{
            //   filter: true,
              sortable: true,
              cellStyle: { wordBreak: "break-word" },
              resizable: true,
              flex: 1,
              minWidth: 100,
            //   wrapText: true,
            }}
            
          />
        </Card.Body>
      </Card>
    </div>
  );
}
export default CompOffHistory;
