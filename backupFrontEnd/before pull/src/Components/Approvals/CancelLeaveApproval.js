import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import END_POINT from "../../END_POINT";
import NotifyUser from "../Notifications/NotifyUser";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";

function CancelLeaveApproval() {
  const [rowData, setRowData] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const [isSectionCollapsed, setIsSectionCollapsed] = useState(true);
  const [selectedRows, setSelectedRows] = useState([]);
  const [descriptionDetails, setDescriptionDetails] = useState("");
  const [descriptionDetailsModal, setDescriptionDetailsModal] = useState(false);
  const [heading, setHeading] = useState("");
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [message, setMessage] = useState("");
  const [approveClicked, setApproveClicked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const CustomCommentsRenderer = (params) => {
    const isSelected = selectedRows.some((row) => row.id === params.data.id);

    if (isSelected) {
      const handleInputChange = (e) => {
        const inputValue = e.target.value;
        if (inputValue.length <= 150) {
          const element = document.getElementById(
            `approverComment_${params.data.id}`
          );
          element.classList.remove("error-border");
          params.data.approverComment = inputValue;
          params.api.refreshCells({ rowNodes: [params.node], force: true });
        }
      };

      const characterCount = params.data.approverComment
        ? params.data.approverComment.length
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
            id={`approverComment_${params.data.id}`}
            value={params.data.approverComment || ""}
            onChange={handleInputChange}
            maxLength={150}
          />
          <text
            style={{
              fontSize: "x-small",
              float: "right",
              marginTop: "-10px",
              marginBottom: "-10px",
            }}
          >
            {characterCount}/{maxCharacterLimit} characters
          </text>
        </div>
      );
    } else {
      params.data.approverComment = "";
      return "";
    }
  };

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
      flex: 0.2,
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
      flex: 0.1,
    },
    {
      headerName: "Leave Type",
      field: "leaveSubCategory",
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
            setHeading("Description");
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
      headerName: appLables.generic.labels.empComment,
      flex: 1.1,
      cellRenderer: (params) => {
        const leaveDesc = params.data.userComment;

        const displayDescription =
          leaveDesc && leaveDesc.length > 10
            ? `${leaveDesc.substring(0, 10)}...`
            : leaveDesc;

        const descriptionDetailsModal = () => {
          if (leaveDesc && leaveDesc.length > 10) {
            setDescriptionDetails(leaveDesc);
            setDescriptionDetailsModal(true);
            setHeading("User Comment");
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
      headerName: "Leave Status",
      field: "leaveStatus",
      flex: 0.2,
    },
    {
      headerName: "Manager Comment",
      field: "approverComment",
      cellRenderer: CustomCommentsRenderer,
      flex:1.2,
      autoHeight: true,
      autoWidth: true,
    },
  ];

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-all-cancel-leave-of-approver/${localStorage.getItem(
            "empCode"
          )}`
        )
        .then((response) => {
          setRowData(response.data.data);
          setIsLoading(false);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    getAllLeaveOfEmployee();
  }, [isLoad]);

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

  const toggleSection = () => {
    setIsSectionCollapsed(!isSectionCollapsed);
  };

  const validateApproveCancellation = () => {
    if (selectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to approve leave cancellation."
      );
      return false;
    }

    const rowsWithMissingComments = selectedRows.filter(
      (row) => !row.approverComment || row.approverComment.trim() === ""
    );

    if (rowsWithMissingComments.length > 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please provide comments for all selected rows."
      );

      rowsWithMissingComments.forEach((row) => {
        const element = document.getElementById(`approverComment_${row.id}`);
        if (element) {
          element.classList.add("error-border");
        }
      });

      return false;
    }

    return true;
  };

  const approveLeaves = async () => {
    let URL = `${
      END_POINT.ltsLeaveURL
    }/leave/approve-cancel-leave/${localStorage.getItem("empCode")}`;
    try {
      const response = await axios.post(URL, selectedRows);

      if (
        response.data.message === "Leave cancellation approved successfully"
      ) {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      } else {
        NotifyUser(appLables.generic.labels.success, response.data.message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleApprove = async () => {
    if (validateApproveCancellation()) {
      handleConfirmation(true);
    }
  };

  const rejectLeaves = async () => {
    let URL = `${
      END_POINT.ltsLeaveURL
    }/leave/reject-cancel-leave/${localStorage.getItem("empCode")}`;

    try {
      const response = await axios.post(URL, selectedRows);

      if (
        response.data.message === "Leave cancellation rejected successfully"
      ) {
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
    if (validateRejectCancellation()) {
      handleConfirmation(false);
    }
  };

  const validateRejectCancellation = () => {
    if (selectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to reject leave cancellation."
      );
      return false;
    }

    const rowsWithMissingComments = selectedRows.filter(
      (row) => !row.approverComment || row.approverComment.trim() === ""
    );

    // if (rowsWithMissingComments.length > 0) {
    //   NotifyUser(
    //     appLables.generic.labels.warn,
    //     "Please provide comments for all selected rows."
    //   );

    //   rowsWithMissingComments.forEach((row) => {
    //     const element = document.getElementById(`approverComment_${row.id}`);
    //     if (element) {
    //       element.classList.add("error-border");
    //     }
    //   });

    //   return false;
    // }

    return true;
  };

  const handleConfirmation = (shouldApprove) => {
    setConfirmationModal(true);
    shouldApprove
      ? setMessage("Are you sure you want to approve these canellations?")
      : setMessage("Are you sure you want to reject these canellations?");
    setApproveClicked(shouldApprove);
  };

  const handleConfirmationResponse = (confirmed) => {
    if (confirmed) {
      approveClicked ? approveLeaves() : rejectLeaves();
    }
    setConfirmationModal(false);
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
              <Button
                className="approvalLeaveButton"
                onClick={() => handleApprove()}
              >
                Approve
              </Button>
              &emsp;
              <Button
                className="rejectLeaveButton"
                onClick={() => handleReject()}
              >
                Reject
              </Button>
              &emsp;
            </div>
          </Row>
        </Card.Body>
      </Card>
      <Modal
        show={descriptionDetailsModal}
        onHide={() => {
          setDescriptionDetailsModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>{heading}</ModalHeader>
        <ModalBody
          style={{ height: "100px", overflowY: "auto", marginBottom: "18px" }}
        >
          <p>{descriptionDetails}</p>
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
          <text>{message}</text>
        </ModalBody>
        <ModalFooter style={{ padding: "1px", marginRight: "3px" }}>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => handleConfirmationResponse(true)}
          >
            Yes
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => handleConfirmationResponse(false)}
          >
            No
          </Button>
        </ModalFooter>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default CancelLeaveApproval;
