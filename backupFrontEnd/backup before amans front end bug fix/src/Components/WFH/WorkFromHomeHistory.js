import React, { useState, useEffect } from "react";
import { Card } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { appLables } from "../../LabelConfig";
import END_POINT from "../../END_POINT";
import { apiGet } from "../Util/Api";

function WorkFromHomeHistory() {
  const [rowData, setRowData] = useState([]);
  const [wfhHistory, setWfhHistory] = useState([]);

  const columnDefs = [
    { headerName: appLables.wfhHistory.tableHeader.date, field: "date" },
    { headerName: appLables.wfhHistory.tableHeader.status, field: "status" },
    { headerName: appLables.generic.labels.managerName, field: "managerName" },
    {
      headerName: appLables.wfhHistory.tableHeader.reasonForWFH,
      field: "reasonForWFH",
    },
    {
      headerName: appLables.wfhHistory.tableHeader.workAccomplished,
      field: "workAccomplished",
    },
    {
      headerName: appLables.wfhHistory.tableHeader.isBillable,
      field: "isBillable",
    },
    {
      headerName: appLables.wfhHistory.tableHeader.empComments,
      field: "empComments",
    },
    {
      headerName: appLables.generic.labels.managerComments,
      field: "managerComments",
    },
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
  },[]);

    useEffect(() => {
      const getAllWFHRequests = async () => {
        try {
          const response = await apiGet(
            `${END_POINT.ltsTravelURL}/travel/get-travel-request/123`
          );
          if (response != null) {
            response.data.map((data)=>{
              if(data.status=="REQUESTCANCELLATION"){
                data.status="REQUEST FOR CANCELLATION"
              }
            })
            setWfhHistory(response.data);
          }
        } catch (error) {
          console.error(error);
        }
      };
      getAllWFHRequests();
    }, []);

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.wfhHistory.headings.wfhHistory}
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
