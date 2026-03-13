import React, { useState, useEffect } from "react";
import { Card } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import END_POINT from "../../END_POINT";
import { appLables } from "../../LabelConfig";
import { apiGet } from "../Util/Api";
import Spinner from "../Spinner/Spinner";

function TravelRequestHistory() {
  const [travelRequestList, setTravelRequestList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const getAllTravelRequests = async () => {
      setIsLoading(true);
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
          setTravelRequestList(response.data);
        }
      } catch (error) {
        console.error(error);
      }
      setIsLoading(false);
    };
    getAllTravelRequests();
  }, []);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",tooltipField:"fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",tooltipField:"toDate",
    },
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",tooltipField:"noOfDays",
    },
    {
      headerName: appLables.generic.labels.travelMode,
      field: "travelModeName",tooltipField:"travelModeName",
    },
    {
      headerName: appLables.generic.labels.approvalManager,
      field: "approverName",tooltipField:"approverName",
    },
    {
      headerName: appLables.generic.labels.travelReason,
      field: "travelReasonName",tooltipField:"travelReasonName",
    },
    {
      headerName: appLables.generic.labels.status,
      field: "status",tooltipField:"status",
    },
    // { headerName: "Emp Comments", field: "empComments" },
    {
      headerName: appLables.cancelTravelRequest.tableHeader.managerComments,
      field: "managerComments",tooltipField:"managerComments",
    },
    {
      headerName: appLables.cancelTravelRequest.tableHeader.empComments,
      field: "empComments",tooltipField:"empComments",
    },
  ];

  return (
    <div>
      <Card className="me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.travelRequestHistory.headings.travelRequestHistory}
          </div>
        </Card.Header>
        <Card.Body>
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
      <Spinner loading={isLoading} />
    </div>
  );
}
export default TravelRequestHistory;
