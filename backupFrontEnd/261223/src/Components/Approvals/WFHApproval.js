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

function WFHApproval() {
  const [isLoad, setIsLoad] = useState(false);
  const [workFromHomeData, setWorkFromHomeData] = useState([]);
  const [wfhSelectedRows, setWFHSelectedRows] = useState([]);
  const [rejectedRows, setRejectedRows] = useState([]);

  const [heading, setHeading] = useState("");
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [message, setMessage] = useState("");
  const [approveClicked, setApproveClicked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isWorkFromHomeSectionCollapsed, setIsWorkFromHomeSectionCollapsed] =
    useState(true);

  const [workAccomplishedDetails, setWorkAccomplishedDetails] = useState("");
  const [workAccomplishedModal, setWorkAccomplishedModal] = useState(false);
  const [reasonDetails, setReasonDetails] = useState("");
  const [reasonModal, setReasonModal] = useState(false);
  const [userCommentDetails, setUserCommentDetails] = useState("");
  const [userCommentDetailsModal, setUserCommentDetailsModal] = useState(false);
  const [isRejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [characterCount, setCharacterCount] = useState(0);
  const maxCharacterLimit = 300;
  const loggedInRole = localStorage.getItem("loggedInRole");
  const empCode = localStorage.getItem("empCode");
  const loggedInUser = localStorage.getItem("loggedInUser");

  const CustomCommentsRendererForWfh = (params) => {
    const isSelected = wfhSelectedRows.some((row) => row.id === params.data.id);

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
  const workFromHomeColumn = [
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
              onClick={() => handleApproveWfhWithIcon(params.data)} // Call your approve function here
              
            /></div>
            <div title="Reject" style={{ cursor: "pointer" }}>
            <FontAwesomeIcon
              id="rejectIcon"
              icon={faCircleXmark}
              onClick={() => handleRejectWFHWithIcon(params.data)} // Call your reject function here
              
            /></div>
          </div>
        );
      },
    },
    {
      headerName: "Name",
      field: "username",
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
    /* { 
          headerName: "Reason For WFH", 
          field: "reason" 
        }, */
    {
      headerName: "Reason For WFH",
      cellRenderer: (params) => {
        const wfhReason = params.data.reason;

        const reason =
          wfhReason && wfhReason.length > 10
            ? `${wfhReason.substring(0, 10)}...`
            : wfhReason;

        const wfhReasonModal = () => {
          if (wfhReason && wfhReason.length > 10) {
            setReasonDetails(wfhReason);
            setReasonModal(true);
          } else {
            console.log("No modal needed. Displaying full text:", wfhReason);
          }
        };

        const handleClick = () => {
          wfhReasonModal();
        };

        return (
          <div>
            <div onClick={handleClick} style={{ cursor: "pointer" }}>
              {reason}
            </div>
          </div>
        );
      },
    },
    /* { 
          headerName: "Work Accomplished", 
          field: "workAccomplished" 
        }, */
    {
      headerName: "Work Accomplished",
      cellRenderer: (params) => {
        const work = params.data.workAccomplished;

        const workAccomplished =
          work && work.length > 10 ? `${work.substring(0, 10)}...` : work;

        const workAccomplishedModal = () => {
          if (work && work.length > 10) {
            setWorkAccomplishedDetails(work);
            setWorkAccomplishedModal(true);
          } else {
            console.log("No modal needed. Displaying full text:", work);
          }
        };

        const handleClick = () => {
          workAccomplishedModal();
        };

        return (
          <div>
            <div onClick={handleClick} style={{ cursor: "pointer" }}>
              {workAccomplished}
            </div>
          </div>
        );
      },
    },
    {
      headerName: "Status",
      field: "statusName",
    },
    {
      headerName: "Manager Comments",
      field: "approverComment",
      cellRenderer: CustomCommentsRendererForWfh,
      autoHeight: true,
      autoWidth: true,
    },
  ];
  const toggleWorkFromHomeSection = () => {
    setIsWorkFromHomeSectionCollapsed(!isWorkFromHomeSectionCollapsed);
  };
  const handleApproveWFH = async () => {
    const data = wfhSelectedRows.map(({ wfhId, approverComment,wfhStatus }) => ({  wfhId, approverComment,wfhStatus }));
    let URL = `${END_POINT.ltsWFHURL}/api/work-from-home/approve-work-from-Home/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, data);

      if (response.data.message === "WFH approved successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRejectWFH = async () => {
    const data = wfhSelectedRows.map(({ wfhId, approverComment,wfhStatus }) => ({  wfhId, approverComment,wfhStatus }));
    let URL = `${END_POINT.ltsWFHURL}/api/work-from-home/reject-work-from-home/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, data);
      if (response.data.message === "WFH rejected successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const getAllWFHRequests = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsWFHURL}/api/work-from-home/get-all-work-from-Home-for-approver/${empCode}`
        )
        .then((response) => {
          if (response.data.data != null) {
            setWorkFromHomeData(response.data.data);
          }
          setIsLoading(false);
        })
        .catch((error) => console.error(error));
    };
    getAllWFHRequests();
  }, [isLoad, empCode]);
  const handleWFHSelectedRows = (selectedRows) => {
    setWFHSelectedRows(selectedRows);
  };

  const handleApprove = async () => {
    if (validateApprove()) {
      handleConfirmation(true);
    }
  };
  const validateApprove = () => {
    if (wfhSelectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to Approve Work From Home."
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
    if (wfhSelectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to Reject Work From Home."
      );
      return false;
    }
    return true;
  };

  const handleConfirmation = (shouldApprove) => {
    setConfirmationModal(true);
    shouldApprove
      ? setMessage(
          "Are you sure you want to Approve Work From Home Request(s)?"
        )
      : setMessage(
          "Are you sure you want to Reject Work From Home Request(s)?"
        );
    setApproveClicked(shouldApprove);
  };
  const handleConfirmationResponse = (confirmed) => {
    if (confirmed) {
      approveClicked ? handleApproveWFH() : handleRejectWFH();
    }
    setConfirmationModal(false);
  };

  const handleApproveWfhWithIcon = async (selectedRow) => {
    const data = [selectedRow];
    let URL = `${END_POINT.ltsWFHURL}/api/work-from-home/approve-work-from-Home/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, data);

      if (response.data.message === "WFH approved successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const rejectWfhWithIcon = async () => {
    const updatedRejectedRow = { ...rejectedRows, approverComment: rejectReason };
    const data = [updatedRejectedRow];
    let URL = `${END_POINT.ltsWFHURL}/api/work-from-home/reject-work-from-home/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, data);
      if (response.data.message === "WFH rejected successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRejectWFHWithIcon = (params) => {
    setRejectedRows(params);
    setRejectModalOpen(true);
  };

  const handleRejectConfirmation = async () => {
    try {
      await rejectWfhWithIcon();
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
      <Card className="mt-1 me-3 mb-1 ms-3">
        <Card.Header
          className="cardHeader d-flex justify-content-between align-items-center"
          style={{ maxHeight: "45px" }}
          onClick={toggleWorkFromHomeSection}
        >
          <div className="cardHeading">Approve/Reject Work From Home</div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 305}
            rows={workFromHomeData}
            columns={workFromHomeColumn}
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
            getSelectedRows={handleWFHSelectedRows}
          />
          <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
            <div className="leaveButton">
              <Button
                className="approvalLeaveButton"
                // disabled={selectedRows.length === 0}
                onClick={handleApprove}
              >
                {appLables.generic.buttons.approve}
              </Button>
              &emsp;
              <Button
                className="rejectLeaveButton"
                // disabled={selectedRows.length === 0}
                onClick={handleReject}
              >
                {appLables.generic.buttons.reject}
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
        show={workAccomplishedModal}
        onHide={() => {
          setWorkAccomplishedModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Work Accomplished</ModalHeader>
        <ModalBody style={{ height: "100px", overflowY: "auto" }}>
          <span>{workAccomplishedDetails}</span>
        </ModalBody>
      </Modal>
      <Modal
        show={reasonModal}
        onHide={() => {
          setReasonModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Reason For WFH</ModalHeader>
        <ModalBody style={{ height: "100px", overflowY: "auto" }}>
          <span>{reasonDetails}</span>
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
export default WFHApproval;
