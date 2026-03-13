import React, { useEffect, useState } from "react";
import { Button, Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import END_POINT from "../../END_POINT";
import NotifyUser from "../Notifications/NotifyUser";
import { appLables } from "../../LabelConfig";

function LeaveApproval() {
  const [rowData, setRowData] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const [isSectionCollapsed, setIsSectionCollapsed] = useState(true);
  const [selectedRows, setSelectedRows] = useState([]);

  const CustomCommentsRenderer = (params) => {
    const isSelected = selectedRows.some((row) => row.id === params.data.id);
    return isSelected ? (
      <input
        type="text"
        value={params.value || ""}
        onChange={(e) => {
          params.data.approverComment = e.target.value;
          params.api.refreshCells({ rowNodes: [params.node], force: true });
        }}
      />
    ) : (
      params.value
    );
  };

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    {
      headerName: "Name",
      field: "username",
    },
    {
      headerName: "From Date",
      field: "fromDate",
    },
    {
      headerName: "To Date",
      field: "toDate",
    },
    {
      headerName: "No Of Days",
      field: "noOfDays",
    },
    {
      headerName: "Leave Type",
      field: "leaveSubCategory",
    },
    {
      headerName: "Leave Status",
      field: "leaveStatus",
    },
    {
      headerName: "Leave Description",
      field: "leaveDesc",
    },
    {
      headerName: "Manager Comment",
      field: "approverComment",
      cellRenderer: CustomCommentsRenderer,
    },
  ];

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-of-approver/${localStorage.getItem("LoggedInUser")}`)
        .then((response) => {
          console.log(response.data.data);
          setRowData(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLeaveOfEmployee();
  }, [isLoad]);

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
    console.log(selectedRows);
  };

  const toggleSection = () => {
    setIsSectionCollapsed(!isSectionCollapsed);
  };

  const handleApprove = async () => {
    let URL;
      URL = `${END_POINT.ltsLeaveURL}/leave/approve-leave/${localStorage.getItem("LoggedInUser")}/${localStorage.getItem("LoggedInRole")}`;

    // if(localStorage.getItem("LoggedInRole") == "Project Manager" || localStorage.getItem("LoggedInRole") == "Senior Executive Vice President" || localStorage.getItem("LoggedInRole") == "Vice President Of Human Resource" || localStorage.getItem("LoggedInRole") == "COO"){
    //   URL = `${END_POINT.ltsLeaveURL}/leave/approve-leave-by-manager/${localStorage.getItem("LoggedInUser")}`;
    // }
    // else if(localStorage.getItem("LoggedInRole") == "Department Head"){
    //   URL = `${END_POINT.ltsLeaveURL}/leave/approve-leave-by-account-head/${localStorage.getItem("LoggedInUser")}`;
    // }
    // else if(localStorage.getItem("LoggedInRole") == "India Head" || localStorage.getItem("LoggedInRole") == "Global Head"){
    //   URL = `${END_POINT.ltsLeaveURL}/leave/approve-leave-by-india-head/${localStorage.getItem("LoggedInUser")}`;
    // }
    // else if(localStorage.getItem("LoggedInRole") == "Hr Head"|| localStorage.getItem("LoggedInRole") == "President Of Human Resource"){
    //   URL = `${END_POINT.ltsLeaveURL}/leave/approve-leave-by-hr-head/${localStorage.getItem("LoggedInUser")}`;
    // }

    try {
      const response = await axios.post(URL, selectedRows);
      console.log(response.data)
      if (response.data.message === "Leave approved successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      } else {
        NotifyUser(appLables.generic.labels.success, response.data.message);
      }
    } catch (error) {
      console.log(error);
    }
};


  const handleReject = async () => {
    let URL;
          URL = `${END_POINT.ltsLeaveURL}/leave/reject-leave/${localStorage.getItem("LoggedInUser")}/${localStorage.getItem("LoggedInRole")}`;


    // if(localStorage.getItem("LoggedInRole") == "Project Manager"){
    //   URL = `${END_POINT.ltsLeaveURL}/leave/reject-leave-by-manager/${localStorage.getItem("LoggedInUser")}`;
    // }
    // else if(localStorage.getItem("LoggedInRole") == "Department Head"){
    //   URL = `${END_POINT.ltsLeaveURL}/leave/reject-leave-by-account-head/${localStorage.getItem("LoggedInUser")}`;
    // }
    // else if(localStorage.getItem("LoggedInRole") == "India Head"){
    //   URL = `${END_POINT.ltsLeaveURL}/leave/reject-leave-by-india-head/${localStorage.getItem("LoggedInUser")}`;
    // }
    // else if(localStorage.getItem("LoggedInRole") == "Hr Head"){
    //   URL = `${END_POINT.ltsLeaveURL}/leave/reject-leave-by-hr-head/${localStorage.getItem("LoggedInUser")}`;
    // }

    try {
      const response = await axios.post(URL, selectedRows);

      if (response.data.message === "Leave rejected successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      } else {
        NotifyUser(appLables.generic.labels.success, response.data.message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      <Card className="mt-1 me-3 mb-1 ms-3">
        <Card.Header
          className="cardHeader d-flex justify-content-between align-items-center"
          style={{ maxHeight: "45px" }}
          onClick={toggleSection}
        >
          <div className="cardHeading">Approve/Reject Leaves</div>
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
            <div className="leaveButton">
              <Button class="approvalLeaveButton" onClick={handleApprove}>
                Approve
              </Button>
              &emsp;
              <Button class="rejectLeaveButton" onClick={handleReject}>
                Reject
              </Button>
              &emsp;
            </div>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
}

export default LeaveApproval;
