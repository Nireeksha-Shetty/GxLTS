import React, { useEffect, useState } from "react";
import END_POINT from "../../END_POINT";
import { Card } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";

function LeaveHistory() {
  const [rowData, setRowData] = useState([]);

  const columnDefs = [
    { headerName: "Leave Type", field: "leaveType.leaveType" },
    { headerName: "From Date", field: "fromDate" },
    { headerName: "To Date", field: "toDate" },
    { headerName: "No Of Days", field: "noOfDays" },
    { headerName: "Leave Status", field: "status" },
    { headerName: "Approval Manager", field: "approvingAuthorities" },
    { headerName: "Leave Description", field: "leaveDescription" },
    { headerName: "Emp Comments", field: "empComments" },
    { headerName: "Manager Comments", field: "managerComments" },
  ];

  useEffect(() => {
    const getLeaveDetails = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/leave/getAllLeaveByUser/nashetty@galaxe.com`)
        .then((response) => {
          console.log(response.data);
          setRowData(response.data);
        })
        .catch((error) => console.log(error));
    };
    getLeaveDetails();
  }, []);

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header as="h5" className="cardHeader">
        <div className="cardHeading"> Leave History</div>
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

export default LeaveHistory;
