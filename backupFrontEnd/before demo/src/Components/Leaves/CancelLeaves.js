import React, { useEffect, useState } from "react";
import { Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";
import END_POINT from "../../END_POINT";
import axios from "axios";
import { apiPost } from "../Util/Api";
import NotifyUser from "../Notification/NotifyUser";
import Spinner from "../Spinner/Spinner";

function CancelLeaves() {
  const [rowData, setRowData] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const CustomCommentsRenderer = (params) => {
    const isSelected = selectedRows.some((row) => row.id === params.data.id);
    return isSelected ? (
      <input
        type="text"
        value={params.value || ""}
        onChange={(e) => {
          params.data.employeeComment = e.target.value;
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
      headerName: appLables.generic.labels.leaveType,
      field: "leaveType.leaveType", tooltipField:"leaveType.leaveType"
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate", tooltipField:"fromDate"
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate", tooltipField:"toDate"
    },
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays", tooltipField:"noOfDays"
    },
    {
      headerName: appLables.generic.labels.leaveStatus,
      field: "leaveStatus", tooltipField:"leaveStatus"
    },
    {
      headerName: appLables.generic.labels.approvalManager,
      field: "approverName", tooltipField:"approverName"
    },
    {
      headerName: appLables.generic.labels.leaveDesc,
      field: "leaveDescription", tooltipField:"leaveDescription"
    },
    {
      headerName: "Comments",
      field: "employeeComment",
      cellRenderer: CustomCommentsRenderer,
    },
  ];

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsLeaveURL}/leave/getAllLeaveOfUser/sgupta@gmail.com`
        )
        .then((response) => {
          setRowData(response.data.data);
        })
        .catch((error) => console.log(error));
        setIsLoading(false);
    };
    
    getAllLeaveOfEmployee();
  }, [isLoad]);

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

  const cancelRequestForm = async () => {
    await axios
      .put(`${END_POINT.ltsLeaveURL}/leave/cancelLeave`, selectedRows)
      .then((response) => {
        console.log(response.data[0].message);
        if (response.data[0].message === "Leave cancelled successfully") {
          NotifyUser(
            appLables.generic.labels.success,
            response.data[0].message
          );
          setIsLoad(!isLoad);
        }
      })
      .catch((error) => console.log(error));
  };

  return (
    <div>
      <Card className="mt-1 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.cancelLeaves.headings.cancelLeaves}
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
                }}
              >
                {appLables.cancelLeaves.buttons.cancelLeave}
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

export default CancelLeaves;
