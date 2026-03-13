import React, { useEffect, useState } from "react";
import { Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";
import END_POINT from "../../END_POINT";
import axios from "axios";
import NotifyUser from "../Notification/NotifyUser";
import { apiGet, apiPost } from "../Util/Api";

function CancelWFH() {
  const [selectedRows, setSelectedRows] = useState([]);
  const [wfhList, setWfhList] = useState([]);
  const [load,setLoad] = useState(false);

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    { headerName: appLables.cancelWFH.tableHeader.date, field: "Date" },
    {
      headerName: appLables.cancelWFH.tableHeader.reasonForWFH,
      field: "reasonForWFH",
    },
    {
      headerName: appLables.cancelWFH.tableHeader.isBillable,
      field: "isBillable",
    },
    {
      headerName: appLables.cancelWFH.tableHeader.workAccomplished,
      field: "workAccomplished",
    },
    { headerName: appLables.cancelWFH.tableHeader.status, field: "status" },
    {
      headerName: appLables.cancelWFH.tableHeader.approvalManager,
      field: "approvalManager",
    },
    {
      headerName: appLables.cancelWFH.tableHeader.departmentHead,
      field: "departmentHead",
    },
    {
      headerName: appLables.cancelWFH.tableHeader.managerComments,
      field: "managerComments",
    },
    { 
      headerName:  appLables.cancelWFH.tableHeader.empComments, 
      field: "empComments",
  },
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
          setWfhList(response.data);
        }
      } catch (error) {
        console.error(error);
      }
    };
    getAllWFHRequests();
  }, [load]);

  const cancelRequestForm = async () => {
    try {
      await apiPost(
        `${END_POINT.ltsTravelURL}/travel/cancel-travel-requests-comments`,
        selectedRows
      );
      setLoad(!load);
      // window.location.reload();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">
            {appLables.cancelWFH.headings.cancelWFH}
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
            rowSelection="multiple"
            getSelectedRows={handleSelectedRows}
          />
          <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
            <div className="registerCompOffButton">
              <button
                class="btn btn-primary btn-md "
                onClick={(e) => {
                  cancelRequestForm(e);
                  // setCreateButtonClicked(true);
                }}
              >
                {appLables.cancelWFH.buttons.cancelWFH}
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
