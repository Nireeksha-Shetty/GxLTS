import React, { useState, useEffect } from "react";
import { Card } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";

function WorkFromHomeHistory() {
  const [rowData, setRowData] = useState([]);

  const columnDefs = [
    { headerName: "Date", field: "date" },
    { headerName: "Status", field: "status" },
    { headerName: "Manager Name", field: "managerName" },
    { headerName: "Reason For WFH", field: "reasonForWFH" },
    { headerName: "Work Accomplished", field: "workAccomplished" },
    { headerName: "Is Billable", field: "isBillable" },
    { headerName: "Emp Comments", field: "empComments" },
    { headerName: "Manager Comments", field: "managerComments" },
  ];

  useEffect(() => {
    // Simulated data for demonstration purposes
    const simulatedData = [
      {
        date: "2023-09-05",
        status: "Approved",
        managerName: "John Doe",
        reasonForWFH: "Client meeting",
        workAccomplished:
          "Met with the client and discussed project requirements.",
        isBillable: "Yes",
        empComments: "No comments",
        managerComments: "Approved for the meeting.",
      },
      {
        date: "2023-08-15",
        status: "Pending",
        managerName: "Alice Johnson",
        reasonForWFH: "Illness",
        workAccomplished: "Rested and recovered from the illness.",
        isBillable: "No",
        empComments: "Feeling better today.",
        managerComments: "Waiting for a medical certificate.",
      },
      {
        date: "2023-10-01",
        status: "Approved",
        managerName: "Eva Davis",
        reasonForWFH: "Personal reasons",
        workAccomplished: "Worked on personal projects.",
        isBillable: "No",
        empComments: "Had a productive day.",
        managerComments: "Approved for personal reasons.",
      },
    ];

    setRowData(simulatedData);

    // Uncomment the following code to fetch data from an API
    // const getWorkFromHomeHistory = async () => {
    //   try {
    //     const response = await axios.get(
    //       `${END_POINT.ltsURL}/leave/getAllLeaveByUser/nashetty@galaxe.com`
    //     );
    //     setRowData(response.data);
    //   } catch (error) {
    //     console.error(error);
    //   }
    // };

    // getWorkFromHomeHistory();
  }, []);

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header  className="cardHeader">
        <div className="cardHeading">WFH History</div>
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

export default WorkFromHomeHistory;
