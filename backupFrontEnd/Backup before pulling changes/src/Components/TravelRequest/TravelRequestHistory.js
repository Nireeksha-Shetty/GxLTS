import React, { useState, useEffect } from "react";
import { Card } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import END_POINT from "../../END_POINT";

function TravelRequestHistory() {
  const [travelRequestList, setTravelRequestList] = useState([]);

  useEffect(() => {
    const getAllTravelRequests = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/travel/getTravelRequestByID/Sonu Gupta`)
        .then((respose) => {
          setTravelRequestList(respose.data);
        })
        .catch((error) => console.log(error));
    };
    getAllTravelRequests();
  }, []);

  const columnDefs = [
    { headerName: "From Date", field: "fromDate" },
    { headerName: "To Date", field: "toDate" },
    { headerName: "No Of Days", field: "noOfDays" },
    { headerName: "Travel Mode", field: "travelMode.travelMode" },
    { headerName: "Approval Manager", field: "approvalManager" },
    { headerName: "Travel Reason", field: "travelReason.travelReason" },
    { headerName: "Travel Status", field: "status" },
    // { headerName: "Emp Comments", field: "empComments" },
    { headerName: "Manager Comments", field: "managerComments" },
  ];
  
  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
        <div className="cardHeading">Travel Request History</div>
        </Card.Header>
        <Card.Body >
          <AgGrid
            height={window.innerHeight - 195}
            rows={travelRequestList}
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
export default TravelRequestHistory;
