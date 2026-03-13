import React, { useState, useEffect } from "react";
import { Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import END_POINT from "../../END_POINT";

function CancelTravelRequest() {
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
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    { headerName: "From Date", field: "fromDate" },
    { headerName: "To Date", field: "toDate" },
    { headerName: "No Of Days", field: "noOfDays" },
    { headerName: "Travel Mode", field: "travelMode.travelMode" },
    { headerName: "Approval Manager", field: "approvalManager" },
    { headerName: "Travel Reason", field: "travelReason.travelReason" },
    { headerName: "Travel Status", field: "status" },
    { headerName: "Comments", field: "managerComments" },
  ];
  const handleSelectedRows = (selectedRows) => {
    console.log("Selected Rows:", selectedRows);
  };

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header  className=" cardHeader">
        <div className="cardHeading"> Cancel Travel Request</div>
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
                onClick={() => {
                  // setCreateButtonClicked(true);
                }}
              >
                Cancel Travel Request
              </button>
              &emsp;
            </div>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
}
export default CancelTravelRequest;
