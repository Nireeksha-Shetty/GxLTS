import React, { useEffect, useState } from "react";
import { Card, Modal, ModalBody, ModalHeader, Row, Table } from "react-bootstrap";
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
  const [error, setError] = useState(false);
  const [descriptionDetails, setDescriptionDetails] = useState("");
  const [descriptionDetailsModal, setDescriptionDetailsModal] = useState(false);
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);

  const CustomCommentsRenderer = (params) => {
    const [originalComment, setOriginalComment] = useState(
      params.data.userComment
    );
    if (params.node.selected) {
      return (
        <input
          id={`userComment_${params.data.id}`}
          type="text"
          value={params.data.userComment || ""}
          autoComplete="off"
          onChange={(e) => {
            params.data.userComment = e.target.value;
            params.api.refreshCells({ rowNodes: [params.node], force: true });
            const element = document.getElementById(
              `userComment_${params.data.id}`
            );
            element.classList.remove("error-border");
          }}
        />
      );
    } else {
      params.data.userComment = originalComment;
      return params.data.userComment || "";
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
      headerName: appLables.generic.labels.leaveType,
      field: "leaveSubCategory",
      tooltipField: "leaveType.leaveSubCategory",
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
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",
      tooltipField: "noOfDays",
    },
    {
      headerName: appLables.generic.labels.leaveDesc,
      cellRenderer: (params) => {
        const leaveDesc = params.data.leaveDesc;

        const displayDescription =
          leaveDesc && leaveDesc.length > 20
            ? `${leaveDesc.substring(0, 20)}...`
            : leaveDesc;

        const descriptionDetailsModal = () => {
          if (leaveDesc && leaveDesc.length > 20) {
            setDescriptionDetails(leaveDesc);
            setDescriptionDetailsModal(true);
          } else {
            console.log("No modal needed. Displaying full text:", leaveDesc);
          }
        };

        const handleClick = () => {
          descriptionDetailsModal();
        };

        return (
          <div>
            <div onClick={handleClick} style={{ cursor: "pointer" }}>
              {displayDescription}
            </div>
          </div>
        );
      },
    },
    {
      headerName: appLables.generic.labels.status,
      field: "leaveStatus",
      tooltipField: "leaveStatus",
    },
    {
      headerName: "View Approvers",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-info"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                console.log(params.data.leaveStatusFlux)
                setStatusDetails(params.data.leaveStatusFlux)
                setStatusDetailsModal(true);
                setIsLoad(!isLoad)
              }}
            ></i>
          </div>
        );
      },
    },
    {
      headerName: appLables.cancelLeaves.tableHeader.userComment,
      field: "userComment",
      tooltipField: "userComment",
      cellRenderer: CustomCommentsRenderer,
    },
  ];

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(
          `${END_POINT.ltsLeaveURL}/leave/get-all-leave-of-user-for-cancellation/${localStorage.getItem("empCode")}`
        );
        setRowData(response.data.data);
        setIsLoading(false);
      } catch (error) {
        console.error("API Error:", error);
      }
      setIsLoading(false);
    };
    getAllLeaveOfEmployee();
  }, [isLoad]);

  const cancelRequestForm = async () => {
    try {
      if (selectedRows.length === 0) {
        NotifyUser(
          appLables.generic.labels.error,
          "Please select at least one row to cancel leave."
        );
        return;
      }
      const commentsToStore = selectedRows.map((row) => ({
        id: row.id,
        userComment: row.userComment,
      }));

      const errorsByRow = commentsToStore.reduce((errors, comment) => {
        if (!comment.userComment) {
          errors[comment.id] = true;
        }
        return errors;
      }, {});
      
      if (Object.keys(errorsByRow).length > 0) {
        NotifyUser(
          appLables.generic.labels.error,
          "Please enter comments for all selected rows."
        );
        setError(true);
        selectedRows.forEach((row) => {
          const element = document.getElementById(`userComment_${row.id}`);
          if (element && errorsByRow[row.id]) {
            element.classList.add("error-border");
          } else if (element) {
            element.classList.remove("error-border");
          }
        });
      } else {
        const response = await axios.post(
          `${END_POINT.ltsLeaveURL}/leave/cancel-leave/${localStorage.getItem("empCode")}`,
          commentsToStore
        );
        if (response.data.message === "Leave(s) canceled successfully") {
          setIsLoad(!isLoad);
          NotifyUser(appLables.generic.labels.success, response.data.message);
        } else if (
          response.data.data[0].message === "Leave cannot be canceled"
        ) {
          NotifyUser(appLables.generic.labels.warn, response.data.data.message);
        } else {
          NotifyUser(
            appLables.generic.labels.error,
            response.data.data.message
          );
        }
      }
    } catch (error) {
      NotifyUser(appLables.generic.labels.error, error);
      console.error("Cancel Request Error:", error);
    }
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
            height={window.innerHeight - 200}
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
                className="compoffApplyButton"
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
      <Modal
        show={statusDetailsModal}
        onHide={() => {
          setStatusDetailsModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Approver Details</ModalHeader>
        <ModalBody
          className="p-3"
          style={{ maxHeight: "20rem", overflowY: "auto" }}
        >
          {statusDetails.length !== 0 ? (
            <Table className="mt-2" striped bordered>
              <tbody>
                <tr>
                  <th>Approver Name</th>
                  <th>Status</th>
                  <th>Approver Level</th>
                  <th>Approver Comment</th>
                </tr>
                {statusDetails.map((item) => (
                  <tr>
                    <td>{item.approverName}</td>
                    <td>{item.status}</td>
                    <td>Level {item.approverLevel}</td>
                    <td>{item.approverComment}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <text>No approver assigned!</text>
          )}
        </ModalBody>
      </Modal>
      <Modal
        show={descriptionDetailsModal}
        onHide={() => {
          setDescriptionDetailsModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Description</ModalHeader>
        <ModalBody
          style={{height:'100px', overflowY: "auto" }}>
          <span>{descriptionDetails}</span>
        </ModalBody>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default CancelLeaves;
