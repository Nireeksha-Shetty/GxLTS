import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Table,
} from "react-bootstrap";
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
  const [confirmationModal, setConfirmationModal] = useState(false);

  const CustomCommentsRenderer = (params) => {
    const isSelected = selectedRows.some((row) => row.id === params.data.id);

    if (isSelected) {
      const handleInputChange = (e) => {
        const inputValue = e.target.value;
        if (inputValue.length <= 150) {
          const element = document.getElementById(
            `userComment_${params.data.id}`
          );
          element.classList.remove("error-border");
          params.data.userComment = inputValue;
          params.api.refreshCells({ rowNodes: [params.node], force: true });
        }
      };

      const characterCount = params.data.userComment
        ? params.data.userComment.length
        : 0;
      const maxCharacterLimit = 150;

      return (
        <div>
          <textarea
            style={{
              width: "100%",
              minHeight: "4rem",
              marginBottom: "-5px",
              marginTop: "5px",
              padding: "1.5px",
            }}
            id={`userComment_${params.data.id}`}
            value={params.data.userComment || ""}
            onChange={handleInputChange}
            maxLength={150}
          />
          <text style={{ fontSize: "x-small", float: "right", marginTop:"-10px", marginBottom:"-10px"}}>
            {characterCount}/{maxCharacterLimit} characters
          </text>
        </div>
      );
    } else {
      params.data.userComment = "";
      return "";
    }
  };
  // const CustomCommentsRenderer = (params) => {
  //   const [originalComment, setOriginalComment] = useState(params.data.userComment);

  //   if (params.node.selected) {
  //     const handleInputChange = (e) => {
  //       const inputValue = e.target.value;
  //       if (inputValue.length <= 1000) {
  //         params.data.userComment = inputValue;
  //         setOriginalComment(inputValue);
  //         params.api.refreshCells({ rowNodes: [params.node], force: true });
  //         const element = document.getElementById(`userComment_${params.data.id}`);
  //         element.classList.remove("error-border");
  //       }
  //     };
  //     return (
  //       <textarea
  //         style={{ width: "100%", minHeight: "4rem", marginBottom:"-5px", marginTop:"5px", padding:"1.5px" }}
  //         id={`userComment_${params.data.id}`}
  //         value={params.data.userComment || ""}
  //         autoComplete="off"
  //         onChange={handleInputChange}
  //         maxLength={1000}        />
  //     );
  //   } else {
  //     params.data.userComment = "";
  //     return "";
  //   }
  // };

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
      flex: 0.5,
    },
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveSubCategory",
      // tooltipField: "leaveType.leaveSubCategory",
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      // tooltipField: "fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
      // tooltipField: "toDate",
    },
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",
      flex: 0.5,
      // tooltipField: "noOfDays",
    },
    {
      headerName: appLables.generic.labels.leaveDesc,
      cellRenderer: (params) => {
        const leaveDesc = params.data.leaveDesc;

        const displayDescription =
          leaveDesc && leaveDesc.length > 10
            ? `${leaveDesc.substring(0, 10)}...`
            : leaveDesc;

        const descriptionDetailsModal = () => {
          if (leaveDesc && leaveDesc.length > 10) {
            setDescriptionDetails(leaveDesc);
            setDescriptionDetailsModal(true);
          } else {
            // console.log("No modal needed. Displaying full text:", leaveDesc);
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
      flex: 0.7,
    },
    {
      headerName: "View Approvers",
      flex: 0.5,
      cellRenderer: (params) => {
        return (
          <div
          // style={{ display: "grid", placeItems: "center", height: "100%" }}
          >
            <i
              class="fa fa-info-circle"
              style={{ cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                getLeaveStatus(params.data.id);
                // setStatusDetails(params.data.leaveStatusFlux)
                setStatusDetailsModal(true);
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
      autoHeight: true,
      autoWidth: true,
    },
  ];

  const getLeaveStatus = async (id) => {
    setIsLoading(true);
    await axios
      .get(
        `${END_POINT.ltsLeaveURL}/leave/get-all-leave-status-by-leave-id/${id}`
      )
      .then((response) => {
        console.log(response.data.data);
        setStatusDetails(response.data.data);
        setIsLoading(false);
      })
      .catch((error) => console.log(error));
    setIsLoading(false);
  };

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-all-leave-of-user-for-cancellation/${localStorage.getItem(
            "empCode"
          )}`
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

  const cancelLeave = async () => {
    let URL = `${
      END_POINT.ltsLeaveURL
    }/leave/cancel-leave/${localStorage.getItem("empCode")}`;
    const commentsToStore = selectedRows.map((row) => ({
      id: row.id,
      userComment: row.userComment,
    }));
    try {
      const response = await axios.post(URL, commentsToStore);
      if (response.data.message === "Leave(s) canceled successfully") {
        setIsLoad(!isLoad);
        NotifyUser(appLables.generic.labels.success, response.data.message);
      } else if (response.data.data[0].message === "Leave cannot be canceled") {
        NotifyUser(appLables.generic.labels.warn, response.data.data.message);
      } else {
        NotifyUser(appLables.generic.labels.error, response.data.data.message);
      }
    } catch (error) {
      NotifyUser(appLables.generic.labels.error, error);
      console.error("Cancel Request Error:", error);
    }
  };

  const cancelRequestForm = async () => {
    if (validate()) {
      setConfirmationModal(true);
    }
  };

  const validate = () => {
    if (selectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to cancel leave."
      );
      return false;
    }

    const rowsWithMissingComments = selectedRows.filter(
      (row) => !row.userComment || row.userComment.trim() === ""
    );

    // if (rowsWithMissingComments.length > 0) {
    //   NotifyUser(
    //     appLables.generic.labels.warn,
    //     "Please provide comments for all selected rows."
    //   );

    //   rowsWithMissingComments.forEach((row) => {
    //     const element = document.getElementById(`userComment_${row.id}`);
    //     if (element) {
    //       element.classList.add("error-border");
    //     }
    //   });

    //   return false;
    // }

    return true;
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
                  cancelRequestForm();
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
        className="approverDetailsModal"
        show={statusDetailsModal}
        onHide={() => {
          setStatusDetailsModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Approver Details</ModalHeader>
        <ModalBody className="p-3">
          {statusDetails.length !== 0 ? (
            <Table className="mt-2" striped bordered>
              <tbody>
                <tr>
                  <th>Approver Name</th>
                  <th>Status</th>
                  <th>Approver Level</th>
                  <th>Approved Date</th>
                  <th>Approver Comment</th>
                </tr>
                {statusDetails.map((item) => (
                  <tr>
                    <td>{item.approverName}</td>
                    <td>{item.status}</td>
                    <td>Level {item.approverLevel}</td>
                    <td>{item.modifiedDate}</td>
                    <td>
                      {" "}
                      <p
                        style={{
                          maxHeight: "6rem",
                          overflowY: "auto",
                          whiteSpace: "pre-wrap",
                          wordWrap: "break-word",
                        }}
                      >
                        {item.approverComment}
                      </p>
                    </td>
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
        <ModalHeader closeButton>Leave Description</ModalHeader>
        <ModalBody style={{ height: "100px", overflowY: "auto" }}>
          <span>{descriptionDetails}</span>
        </ModalBody>
      </Modal>
      <Modal
        show={confirmationModal}
        onHide={() => {
          setConfirmationModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Confirmation!</ModalHeader>
        <ModalBody>
          <text>Are you sue you want to cancel these leaves?</text>
        </ModalBody>
        <ModalFooter style={{ padding: "1px", marginRight: "3px" }}>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              cancelLeave();
              setConfirmationModal(false);
            }}
          >
            Yes
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setConfirmationModal(false)}
          >
            No
          </Button>
        </ModalFooter>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default CancelLeaves;
