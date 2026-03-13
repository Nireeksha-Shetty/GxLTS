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
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleXmark,
} from "@fortawesome/free-regular-svg-icons";

function CompOffApproval() {
  const [rowData, setRowData] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const [isSectionCollapsed, setIsSectionCollapsed] = useState(true);
  const [selectedRows, setSelectedRows] = useState([]);
  const [rejectedRows, setRejectedRows] = useState([]);
  const [descriptionDetails, setDescriptionDetails] = useState("");
  const [descriptionDetailsModal, setDescriptionDetailsModal] = useState(false);
  const [heading, setHeading] = useState("");
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [message, setMessage] = useState("");
  const [approveClicked, setApproveClicked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [characterCount, setCharacterCount] = useState(0);
  const maxCharacterLimit = 150;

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
      flex: 0.9,
      cellRenderer: (params) => {
        return (
          <div
            style={{ display: "flex", placeItems: "center", height: "100%" }}
          >
            <div
              title="Approve"
              style={{ cursor: "pointer", marginRight: "10px" }}
            >
              <FontAwesomeIcon
                id="approveIcon"
                icon={faCircleCheck}
                onClick={() => approveLeaveWithIcon(params.data)}
              />
            </div>
            <div title="Reject" style={{ cursor: "pointer" }}>
              <FontAwesomeIcon
                id="rejectIcon"
                icon={faCircleXmark}
                onClick={() => handleRejectWithIcon(params.data)}
              />
            </div>
          </div>
        );
      },
    },
    {
      headerName: "Name",
      field: "username",
      flex: 1.2,
    },
    {
      headerName: appLables.applyCompOff.tableHeader.registeredOn,
      field: "registeredOn",
    },
    {
      headerName: appLables.applyCompOff.tableHeader.workedHours,
      field: "workedHours",
    },
    {
      headerName: appLables.applyCompOff.tableHeader.workedOn,
      field: "workedOn",
    },
    {
      headerName: appLables.applyCompOff.tableHeader.description,
      cellRenderer: (params) => {
        const compOffDescription = params.data.compOffDescription;

        const displayDescription =
        compOffDescription && compOffDescription.length > 10
            ? `${compOffDescription.substring(0, 10)}...`
            : compOffDescription;

        const descriptionDetailsModal = () => {
          if (compOffDescription && compOffDescription.length > 10) {
            setDescriptionDetails(compOffDescription);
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
      headerName: "Comp-Off Status",
      field: "compOffStatus",
    },
    {
      headerName: "Manager Comment",
      field: "approverComment",
      cellRenderer: CustomCommentsRenderer,
      autoHeight: true,
      autoWidth: true,
    },
  ];

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(
          `${END_POINT.ltsLeaveURL}/leave/get-all-comp-off-of-approver/${localStorage.getItem("empCode")}`
        );
        console.log(response.data.data);
        setRowData(response.data.data);
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };
    getAllLeaveOfEmployee();
  }, [isLoad]);

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

  const toggleSection = () => {
    setIsSectionCollapsed(!isSectionCollapsed);
  };

  const approveLeave = async () => {
    setIsLoading(true);
    const data = selectedRows.map(
      ({ id, approverComment, leaveStatus, leaveId, userId, noOfDays }) => ({
        id,
        approverComment,
        leaveStatus,
        leaveId,
        userId,
        noOfDays,
      })
    );
    let URL = `${
      END_POINT.ltsLeaveURL
    }/leave/approve-comp-off/${localStorage.getItem(
      "empCode"
    )}/${localStorage.getItem("loggedInRole")}`;

    try {
      const response = await axios.post(URL, data);
      console.log(response.data)
      if (response.data.message === "Comp Off approved successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      } else {
        NotifyUser(appLables.generic.labels.success, response.data.message);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false); // Set loading to false after the async operation, whether it succeeds or fails
    }
  };

  const handleApprove = async () => {
    if (validateApprove()) {
      handleConfirmation(true);
    }
  };

  const validateApprove = () => {
    if (selectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to approve leave."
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

  const rejectLeave = async () => {
    const data = selectedRows.map(
      ({ id, approverComment, leaveStatus, leaveId, userId, noOfDays }) => ({
        id,
        approverComment,
        leaveStatus,
        leaveId,
        userId,
        noOfDays,
      })
    );
    let URL = `${
      END_POINT.ltsLeaveURL
    }/leave/reject-comp-off/${localStorage.getItem(
      "empCode"
    )}/${localStorage.getItem("loggedInRole")}`;

    try {
      const response = await axios.post(URL, data);

      if (response.data.message === "Comp Off rejected successfully") {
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
    if (validateReject()) {
      handleConfirmation(false);
    }
  };

  const validateReject = () => {
    if (selectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to reject leave."
      );
      return false;
    }

    // const rowsWithMissingComments = selectedRows.filter(
    //   (row) => !row.approverComment || row.approverComment.trim() === ""
    // );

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
      ? setMessage("Are you sure you want to approve these leaves?")
      : setMessage("Are you sure you want to reject these leaves?");
    setApproveClicked(shouldApprove);
  };

  const handleConfirmationResponse = (confirmed) => {
    if (confirmed) {
      approveClicked ? approveLeave() : rejectLeave();
    }
    setConfirmationModal(false);
  };

  const approveLeaveWithIcon = async (selectedRow) => {
    const data = [selectedRow];
    let URL = `${
      END_POINT.ltsLeaveURL
    }/leave/approve-comp-off/${localStorage.getItem(
      "empCode"
    )}/${localStorage.getItem("loggedInRole")}`;

    try {
      const response = await axios.post(URL, data);
      if (response.data.message === "Comp Off approved successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      } else {
        NotifyUser(appLables.generic.labels.success, response.data.message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const rejectLeaveWithIcon = async () => {
    const updatedRejectedRow = {
      ...rejectedRows,
      approverComment: rejectReason,
    };
    const data = [updatedRejectedRow];
    let URL = `${
      END_POINT.ltsLeaveURL
    }/leave/reject-comp-off/${localStorage.getItem(
      "empCode"
    )}/${localStorage.getItem("loggedInRole")}`;

    try {
      // console.log(selectedRow, "rejectSelectedRows");
      const response = await axios.post(URL, data);

      if (response.data.message === "Comp Off rejected successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
        const responseData = response.data.data;
        console.log(responseData, "Response Data");
      } else {
        NotifyUser(appLables.generic.labels.success, response.data.message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleRejectWithIcon = (params) => {
    setRejectedRows(params);
    setRejectModalOpen(true);
  };

  const handleRejectConfirmation = async () => {
    try {
      await rejectLeaveWithIcon();
      setRejectReason("");
      setCharacterCount(0);
      setRejectModalOpen(false);
    } catch (error) {
      console.error("Error rejecting leave", error);
    }
  };

  const handleModalClose = () => {
    setRejectReason("");
    setCharacterCount(0);
    setRejectModalOpen(false);
  };

  const handleTextareaChange = (e) => {
    const inputText = e.target.value;
    setRejectReason(inputText);
    // Update character count and check for the limit
    const newCharacterCount = inputText.length;
    setCharacterCount(newCharacterCount);
    // Display appropriate message
    if (newCharacterCount === maxCharacterLimit) {
      // Character limit reached
      console.log(
        "Maximum count reached",
        newCharacterCount,
        "/",
        maxCharacterLimit
      );
    } else {
      // Display character count
      console.log(
        newCharacterCount,
        "/",
        maxCharacterLimit,
        "characters filled"
      );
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
      <Modal show={isRejectModalOpen} onHide={handleModalClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Rejection</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to reject the request?</p>
          <p>Please provide a reason for rejection:</p>
          <textarea
            value={rejectReason}
            onChange={handleTextareaChange}
            maxLength={maxCharacterLimit}
            // required
          />
          <div style={{ fontSize: "x-small" }}>
            {characterCount === maxCharacterLimit
              ? `Maximum count reached ${characterCount}/${maxCharacterLimit}`
              : `${characterCount}/${maxCharacterLimit} characters filled`}
          </div>
          <div style={{ float: "right" }}>
            <Button type="submit" onClick={handleRejectConfirmation}>
              Reject
            </Button>
            {/* <span className="button-space"></span> */}
            &emsp;
            <Button onClick={handleModalClose}>Cancel</Button>
          </div>
        </Modal.Body>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default CompOffApproval;
