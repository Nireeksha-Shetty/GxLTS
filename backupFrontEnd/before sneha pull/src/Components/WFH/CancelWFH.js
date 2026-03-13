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
  const [load, setLoad] = useState(false);
  const [rowData, setRowData] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const CustomCommentsRenderer = (params) => {
    const [originalComment, setOriginalComment] = useState(params.data.userComment);
    if (params.node.selected) {
      return (
        <input
          type="text"
          value={params.data.userComment || ''}
          onChange={(e) => {
            params.data.userComment = e.target.value;
            params.api.refreshCells({ rowNodes: [params.node], force: true });
          }}
        />
      );
    } else {
      params.data.userComment = originalComment;
      return params.data.userComment || '';
    }
  };

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      tooltipField: "fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
      tooltipField: "toDate",
    },
    {
      headerName: appLables.cancelWFH.tableHeader.reasonForWFH,
      field: "reason",
    },
    {
      headerName: appLables.cancelWFH.tableHeader.workAccomplished,
      field: "workAccomplished",
    },
    {
      headerName: appLables.generic.labels.status,
      field: "status.statusName",
      // cellRenderer: (params) => {
      //   return (
      //     <div>
      //       <p> {params.data.status.statusName} </p>
      //     </div>
      //   );
      // },
    },
    {
      headerName: appLables.cancelWFH.tableHeader.approvalManager,
      field: "approverName",
    },
    // {
    //   headerName: appLables.cancelWFH.tableHeader.departmentHead,
    //   field: "departmentHead",
    // },
    {
      headerName: appLables.cancelWFH.tableHeader.managerComments,
      field: "managerComments",
    },
    {
        headerName: appLables.cancelLeaves.tableHeader.userComment,
        field: "userComment",
        tooltipField: "userComment",
        cellRenderer: CustomCommentsRenderer,
      },
    //     {
    //       headerName:  appLables.cancelWFH.tableHeader.empComments,
    //       field: "empComments",
    //   },
  ];

  const handleSelectedRows = (selectedRows) => {
    console.log("Selected Rows:", selectedRows);
    setSelectedRows(selectedRows);
  };

  useEffect(() => {
    const getAllWFHRequests = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsWFHURL}/work-from-home/get-all-work-from-home-history/${localStorage.getItem("empCode")}`
        );
        const data = await response;
        // console.log(data.data, "historyData");
        // Assuming the payload structure is in data.data
        // setWfhHistory(data.data);
        setRowData(data.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    getAllWFHRequests();
  }, []);

  const cancelRequestForm = async () => {
    setIsLoading(true);
    try {
      if (selectedRows.length === 0) {
        NotifyUser(appLables.generic.labels.error, "Please select at least one row to cancel WFH.");
        setIsLoading(false);
        return;
      }
      const commentsToStore = selectedRows.map((row) => ({
        id: row.id,
        userComment: row.userComment,
      }));
      const missingComments = commentsToStore.some(
        (comment) => !comment.userComment
      );
      if (missingComments) {
        NotifyUser(
          appLables.generic.labels.error,
          "Please enter comments for all selected rows."
        );
      } else {
        const response = await axios.post(
            `${END_POINT.ltsWFHURL}/work-from-home/cancel-work-from-home/${localStorage.getItem("empCode")}`,
          commentsToStore
        );
        if (response.data.message === "Work from home(s) canceled successfully") {
            console.log(commentsToStore, "store");
          NotifyUser(appLables.generic.labels.success, response.data.message);
          const updatedResponse = await apiGet(
            `${END_POINT.ltsWFHURL}/work-from-home/get-all-work-from-home-history/${localStorage.getItem("empCode")}`
          );
          const updatedData = await updatedResponse.data;
          // Update rowData state with the newly fetched data
          setRowData(updatedData);
          setIsLoad(!isLoad);
        }
        else if(response.data.data[0].message === "Work from home cannot be canceled"){
          NotifyUser(appLables.generic.labels.warn, response.data.data.message);
        }
        else{
          NotifyUser(appLables.generic.labels.error, response.data.data.message);
        }
      }
    } catch (error) {
      NotifyUser(appLables.generic.labels.error, error);
      console.error("Cancel Request Error:", error);
    }
    setIsLoading(false);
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
            height={window.innerHeight - 364}
            rows={rowData}
            columns={columnDefs}
            rowHeight={35}
            headerHeight={40}
            pagination={true}
            pageSize={5}
            showPageSize={true}
            showSearch={true}
            frameworkComponents={{ CustomCommentsRenderer }}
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
                // onClick={cancelRequestForm}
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
