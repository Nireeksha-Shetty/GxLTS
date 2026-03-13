import React, { useState, useEffect } from "react";
import { Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import END_POINT from "../../END_POINT";
import { apiGet, apiPost } from "../Util/Api";
import { appLables } from "../../LabelConfig";
import NotifyUser from "../Notification/NotifyUser";
import Spinner from "../Spinner/Spinner";

function CancelTravelRequest() {
  const [travelRequestList, setTravelRequestList] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [load,setLoad] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // const cancelRequestForm = async () => {
  //   try {
  //     const travelRequestIds = selectedRows.map((row) => row.id);
  //     await apiPost(
  //       `${END_POINT.ltsTravelURL}/travel/cancel-travel-requests`,
  //       travelRequestIds
  //     );
  //     // window.location.reload();
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

    
  const cancelRequestFormWithComments = async () => {
    try {
      const response = await apiPost(
        `${END_POINT.ltsTravelURL}/travel/cancel-travel-requests`,
        selectedRows
      );
      setLoad(!load);
      console.log(response[0].message)
        if (response[0].message === "Travel requests updated successfully") {
          NotifyUser(appLables.generic.labels.success, "Travel Request(s) Cancelled");
        }
    } catch (error) {
      console.error(error);
    }
  };
  const CustomCommentsRenderer = (params) => {
    const isSelected = selectedRows.some((row) => row.id === params.data.id);
    return isSelected ? (
      <input
        type="text"
        value={params.value || ""}
        onChange={(e) => {
          params.data.empComments = e.target.value;
          params.api.refreshCells({ rowNodes: [params.node], force: true });
        }}
      />
    ) : (
      params.value
    );
  };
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
  }, [load]);
  
  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",tooltipField:"fromDate"
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",tooltipField:"toDate"
    },
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",tooltipField:"noOfDays"
    },
    {
      headerName: appLables.generic.labels.travelMode,
      field: "travelModeName",tooltipField:"travelModeName"
    },
    {
      headerName: appLables.generic.labels.approvalManager,
      field: "approverName",tooltipField:"approverName"
    },
    {
      headerName: appLables.generic.labels.travelReason,
      field: "travelReasonName",tooltipField:"travelReasonName"
    },
    {
      headerName: appLables.generic.labels.travelStatus,
      field: "status",tooltipField:"status"
    },
    {
      headerName: appLables.cancelTravelRequest.tableHeader.managerComments,
      field: "managerComments",tooltipField:"managerComments"
    },
    { headerName:  appLables.cancelTravelRequest.tableHeader.empComments, field: "empComments", cellRenderer: CustomCommentsRenderer, 
    tooltipField:"empComments",editable:true,singleClickEdit: true,
  },
  ];
  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">
            {appLables.cancelTravelRequest.headings.cancelTravelRequest}
          </div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 235}
            rows={travelRequestList}
            columns={columnDefs}
            rowHeight={35}
            headerHeight={40}
            pagination={true}
            pageSize={10}
            showPageSize={true}
            tooltipInteraction={true}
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
            rowSelection="multiple"
            getSelectedRows={handleSelectedRows}
          />
          <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
            <div className="registerCompOffButton">
              <button
                class="btn btn-primary btn-md "
                onClick={(e) => {
                  cancelRequestFormWithComments();
                  // cancelRequestForm(e);
                }}
              >
                {appLables.cancelTravelRequest.buttons.cancelTravel}
              </button>
              &emsp;
            </div>
          </Row>
        </Card.Body>
      </Card>
      <Spinner loading={isLoading} />
    </div>
  );
}
export default CancelTravelRequest;
