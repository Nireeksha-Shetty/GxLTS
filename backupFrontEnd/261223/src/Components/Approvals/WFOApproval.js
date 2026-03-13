import React, { useEffect, useState } from "react";
import {
  Card,
  Row,
  Button,
  Form,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Table,
} from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import END_POINT from "../../END_POINT";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleXmark,
} from "@fortawesome/free-regular-svg-icons";

function WFOApproval() {
  const [isLoad, setIsLoad] = useState(false);
  const [approveClicked, setApproveClicked] = useState(false);
  const [workFromOfficeRowData, setWorkFromOfficeRowData] = useState([]);
  const [wfoSelectedRows, setWFOSelectedRows] = useState([]);
  const [rejectedRows, setRejectedRows] = useState([]);
  const [
    isWorkFromOfficeSectionCollapsed,
    setIsWorkFromOfficeSectionCollapsed,
  ] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [heading, setHeading] = useState("");
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [message, setMessage] = useState("");
  const [userCommentDetails, setUserCommentDetails] = useState("");
  const [userCommentDetailsModal, setUserCommentDetailsModal] = useState(false);
  const [isRejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [characterCount, setCharacterCount] = useState(0);
  const maxCharacterLimit = 300;

  const loggedInRole = localStorage.getItem("loggedInRole");
  const empCode = localStorage.getItem("empCode");
  const loggedInUser = localStorage.getItem("loggedInUser");

  useEffect(() => {
    const getAllWorkFromOfficeHistory = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsWFOURL}/api/work-from-office/get-all-work-from-office-for-approver/${empCode}`
        )
        .then((response) => {
          if (response.data.data != null) {
            setWorkFromOfficeRowData(response.data.data);
          }
          setIsLoading(false);
        })
        .catch((error) => console.error(error));
    };
    getAllWorkFromOfficeHistory();
  }, [isLoad, empCode]);

  const CustomCommentsRendererForWfo = (params) => {
    const isSelected = wfoSelectedRows.some((row) => row.id === params.data.id);

    if (isSelected) {
      const handleInputChange = (e) => {
        const inputValue = e.target.value;
        if (inputValue.length <= 300) {
          const element = document.getElementById(
            `approverComment_${params.data.id}`
          );
          element.classList.remove("error-border");
          params.data.approverComment = inputValue;
          params.api.refreshCells({ rowNodes: [params.node], force: true });
        }
        if (inputValue.length > 300) {
          NotifyUser(
            appLables.generic.labels.warn,
            "Max 300 characters are allowed for manager comments"
          );
        }
      };

      return (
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
        />
      );
    } else {
      params.data.approverComment = "";
      return "";
    }
  };
  const workFromOfficeColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 20,
      flex: 0.9,
      headerName: "",
      cellRenderer: (params) => {
        return (
          <div
            style={{ display: "flex", placeItems: "center", height: "100%" }}
          >
            <div title="Approve" style={{ cursor: "pointer", marginRight: "10px" }}>
            <FontAwesomeIcon
              id="approveIcon"
              icon={faCircleCheck}
              onClick={() => handleApproveWfoWithIcon(params.data)} // Call your approve function here
              
            /></div>
            <div title="Reject" style={{ cursor: "pointer" }}>
            <FontAwesomeIcon
              id="rejectIcon"
              icon={faCircleXmark}
              onClick={() => handleRejectWfoWithIcon(params.data)} // Call your reject function here
              
            /></div>
          </div>
        );
      },
    },
    {
      headerName: "Name",
      field: "userName",
    },
    {
      headerName: "From Date",
      field: "fromDate",
      sortable: true,
      sort: "desc",
    },
    {
      headerName: "To Date",
      field: "toDate",
    },
    {
      headerName: "Work Location",
      field: "officeLocationName",
    },
    {
      headerName: "Building",
      field: "officeBuildingName",
    },
    // { headerName: "Seating Capacity", field: "capacity" },
    /*  { 
          headerName: "Comments",
          field: "userComment"
        }, */
    {
      headerName: "Comments",
      cellRenderer: (params) => {
        const comment = params.data.userComment;

        const userComment =
          comment && comment.length > 10
            ? `${comment.substring(0, 10)}...`
            : comment;

        const commentsDetailsModal = () => {
          if (comment && comment.length > 10) {
            setUserCommentDetails(comment);
            setUserCommentDetailsModal(true);
            setHeading("Comments");
          } else {
            console.log("No modal needed. Displaying full text:", comment);
          }
        };

        const handleClick = () => {
          commentsDetailsModal();
        };

        return (
          <div>
            <div onClick={handleClick} style={{ cursor: "pointer" }}>
              {userComment}
            </div>
          </div>
        );
      },
    },
    {
      headerName: "Status",
      field: "wfoStatus",
    },
    {
      headerName: "Manager Comment",
      field: "approverComment",
      cellRenderer: CustomCommentsRendererForWfo,
      autoHeight: true,
      autoWidth: true,
    },
  ];

  const handleWFOSelectedRows = (selectedRows) => {
    setWFOSelectedRows(selectedRows);
  };

  const toggleWorkFromOfficeSection = () => {
    setIsWorkFromOfficeSectionCollapsed(!isWorkFromOfficeSectionCollapsed);
  };
  
  const handleApproveWfo = async () => {
    const data = wfoSelectedRows.map(({ wfoId, approverComment,wfoStatus }) => ({  wfoId, approverComment,wfoStatus }));
    let URL = `${END_POINT.ltsWFOURL}/api/work-from-office/approve-work-from-office/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, data);
      if (response.data.message === "WFO approved successfully") {
        NotifyUser(
          appLables.generic.labels.success,
          "WFO Approved Successfully"
        );
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRejectWfo = async () => {
    const data = wfoSelectedRows.map(({ wfoId, approverComment,wfoStatus }) => ({  wfoId, approverComment,wfoStatus }));
    let URL = `${END_POINT.ltsWFOURL}/api/work-from-office/reject-work-from-office/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, data);
      if (response.data.message === "WFO rejected successfully") {
        NotifyUser(
          appLables.generic.labels.success,
          "WFO Rejected Successfully"
        );
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };
  const handleApprove = async () => {
    if (validateApprove()) {
      handleConfirmation(true);
    }
  };
  const validateApprove = () => {
    if (wfoSelectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to Approve Work From Office."
      );
      return false;
    }
    return true;
  };

  const handleReject = async () => {
    if (validateReject()) {
      handleConfirmation(false);
    }
  };

  const validateReject = () => {
    if (wfoSelectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to Reject Work From Office."
      );
      return false;
    }
    return true;
  };

  const handleConfirmation = (shouldApprove) => {
    setConfirmationModal(true);
    shouldApprove
      ? setMessage(
          "Are you sure you want to Approve Work From Office Request(s)?"
        )
      : setMessage(
          "Are you sure you want to Reject Work From Office Request(s)?"
        );
    setApproveClicked(shouldApprove);
  };
  const handleConfirmationResponse = (confirmed) => {
    if (confirmed) {
      approveClicked ? handleApproveWfo() : handleRejectWfo();
    }
    setConfirmationModal(false);
  };

  const handleApproveWfoWithIcon = async (selectedRow) => {
    const data = [selectedRow];
    let URL = `${END_POINT.ltsWFOURL}/api/work-from-office/approve-work-from-office/${empCode}/${loggedInRole}`;
    try {
      console.log(wfoSelectedRows, "selectedRow");
      const response = await axios.post(URL, data);
      if (response.data.message === "WFO approved successfully") {
        console.log(response.data, "wfoapi");
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const rejectWfoWithIcon = async () => {
    const updatedRejectedRow = { ...rejectedRows, approverComment: rejectReason };
    const data = [updatedRejectedRow];
    let URL = `${END_POINT.ltsWFOURL}/api/work-from-office/reject-work-from-office/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, data);
      if (response.data.message === "WFO rejected successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRejectWfoWithIcon = (params) => {
    setRejectedRows(params);
    setRejectModalOpen(true);
  };

  const handleRejectConfirmation = async () => {
    try {
      await rejectWfoWithIcon();
      setRejectReason('');
      setCharacterCount(0);
      setRejectModalOpen(false);
    } catch (error) {
      console.error(error);
    }
  };

  const handleModalClose = () => {
    setRejectReason('');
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
      <Card className="mt-1 me-3 mb-3 ms-3">
        <Card.Header
          className="cardHeader d-flex justify-content-between align-items-center"
          style={{ maxHeight: "45px" }}
          onClick={toggleWorkFromOfficeSection}
        >
          <div className="cardHeading">Approve/Reject Work From Office</div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 305}
            rows={workFromOfficeRowData}
            columns={workFromOfficeColumn}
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
            getSelectedRows={handleWFOSelectedRows}
          />
          <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
            <div className="leaveButton">
              <Button
                className="approvalLeaveButton"
                // disabled={selectedRows.length === 0}
                onClick={handleApprove}
              >
                Approve
              </Button>
              &emsp;
              <Button
                className="rejectLeaveButton"
                // disabled={selectedRows.length === 0}
                onClick={handleReject}
              >
                Reject
              </Button>
              &emsp;
            </div>
          </Row>
        </Card.Body>
      </Card>
      <Modal
        show={userCommentDetailsModal}
        onHide={() => {
          setUserCommentDetailsModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>{heading}</ModalHeader>
        <ModalBody
          style={{ height: "100px", overflowY: "auto", marginBottom: "18px" }}
        >
          <p>{userCommentDetails}</p>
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

export default WFOApproval;
