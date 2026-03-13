import React, { useEffect, useState } from "react";
import { Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import NotifyUser from "../Notifications/NotifyUser";
import Spinner from "../Spinner/Spinner";
import END_POINT from "../../END_POINT";

function CancelLeaves() {
  const [rowData, setRowData] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [columnDefs, setColumnDefs] = useState([]);

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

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

  function convertCamelCaseToProperCase(inputString) {
    return inputString
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/([A-Z])([A-Z][a-z])/g, "$1 $2")
      .replace(/\b\w/g, (match) => match.toUpperCase());
  }

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(
          `${END_POINT.ltsLeaveURL}/leave/get-all-leave-of-user/123`
        );
        setRowData(response.data.data);
        if (response.data.data.length > 0) {
          const columns = Object.keys(response.data.data[0]).map((field) => ({
            headerName: convertCamelCaseToProperCase(field),
            field: field,
            tooltipField: field,
            cellRenderer: field === "userComment" ? CustomCommentsRenderer : undefined,
          }));
          const customizedColumns = customizeColumns(columns, ["id", "userId", "leaveId", "message", "approverId"]);
          customizedColumns.unshift({
            checkboxSelection: true,
            headerCheckboxSelection: true,
            width: 50,
            headerName: "",
          });
          setColumnDefs(customizedColumns);
        }
      } catch (error) {
        console.error("API Error:", error);
      }
      setIsLoading(false);
    };
    getAllLeaveOfEmployee();
  }, [isLoad]);

  const customizeColumns = (columns, hiddenColumns) => {
    return columns.filter((column) => !hiddenColumns.includes(column.field));
  };

  const cancelRequestForm = async () => {
    setIsLoading(true);
    try {
      if (selectedRows.length === 0) {
        NotifyUser(appLables.generic.labels.error, "Please select at least one row to cancel leave.");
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
          `${END_POINT.ltsLeaveURL}/leave/cancel-leave/123`,
          commentsToStore
        );
        if (response.data.message === "Leave(s) canceled successfully") {
          NotifyUser(appLables.generic.labels.success, response.data.message);
          setIsLoad(!isLoad);
        }
        else if(response.data.data[0].message === "Leave cannot be canceled"){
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
      <Card className="mt-1 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.cancelLeaves.headings.cancelLeaves}
          </div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 345}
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
                className="btn btn-primary btn-md"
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
