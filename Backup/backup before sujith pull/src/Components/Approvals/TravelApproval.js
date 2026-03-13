import React, { useEffect, useState } from "react";
import {
  Card,
  Row,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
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
import { faImage } from "@fortawesome/free-solid-svg-icons";

function TravelApproval() {
  const [isLoad, setIsLoad] = useState(false);
  const [travelData, setTravelData] = useState([]);
  const [travelSelectedRows, setTravelSelectedRows] = useState([]);
  const [rejectedRows, setRejectedRows] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [heading, setHeading] = useState("");
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [message, setMessage] = useState("");
  const [approveClicked, setApproveClicked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isTravelSectionCollapsed, setIsTravelSectionCollapsed] =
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

  const CustomCommentsRendererForTravel = (params) => {
    const isSelected = travelSelectedRows.some(
      (row) => row.id === params.data.id
    );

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
  const travelColumn = [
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
            <div
              title="Approve"
              style={{ cursor: "pointer", marginRight: "10px" }}
            >
              <FontAwesomeIcon
                id="approveIcon"
                icon={faCircleCheck}
                onClick={() => handleApproveTravelWithIcon(params.data)}
              />
            </div>
            <div title="Reject" style={{ cursor: "pointer" }}>
              <FontAwesomeIcon
                id="rejectIcon"
                icon={faCircleXmark}
                onClick={() => handleRejectTravelWithIcon(params.data)}
              />
            </div>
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
      headerName: "Origin",
      field: "travelOriginDesc",
    },
    {
      headerName: "Destination",
      field: "travelDestinationDesc",
    },
    {
      headerName: "Travel Mode",
      cellRenderer: (params) => {
        const travelReason = params.data.travelModeDesc;

        const reason =
          travelReason && travelReason.length > 10
            ? `${travelReason.substring(0, 10)}...`
            : travelReason;

        const travelReasonModal = () => {
          if (travelReason && travelReason.length > 10) {
            setReasonDetails(travelReason);
            setReasonModal(true);
          } else {
            console.log("No modal needed. Displaying full text:", travelReason);
          }
        };

        const handleClick = () => {
          travelReasonModal();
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
    {
      headerName: "Travel Reason",
      cellRenderer: (params) => {
        const work = params.data.travelReasonDesc;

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
      field: "travelStatus",
    },
    {
      headerName: "View Image",
      cellRenderer: (params) => {
        const imageIcon = () => {
          if (params.data.fileData) {
            return (
     <FontAwesomeIcon
                icon={faImage}
                style={{ cursor: "pointer" }}
                onClick={() => handleViewImage(params.data)}
              />
            );
          } else {
            return "No Image";
          }
        };
        return (
     <div style={{ display: "grid", placeItems: "center", height: "100%" }}>
            {imageIcon()}
     </div>
        );
      },
     }, 

    // {
    //   headerName: "View Image",
    //   cellRenderer: (params) => {
    //     const fileData = params.data.fileData;

    //     return (
    //       <div
    //         style={{ display: "grid", placeItems: "center", height: "100%" }}
    //       >
    //         <i
    //           class="fa fa-info-circle"
    //           icon={faImage}
    //           style={{ cursor: "pointer" }}
    //           aria-hidden="true"
    //           onClick={(e) => {
    //             setImageModalShow(true);
    //             setSelectedImageSrc(`data:image/png;base64,${fileData}`);
    //           }}
    //         ></i>
    //       </div>
    //     );
    //   },
    // },
    {
      headerName: "Manager Comments",
      field: "approverComment",
      cellRenderer: CustomCommentsRendererForTravel,
      autoHeight: true,
      autoWidth: true,
    },
  ];
  const toggleTravelSection = () => {
    setIsTravelSectionCollapsed(!isTravelSectionCollapsed);
  };

  const handleViewImage = (rowData) => {
    console.log(rowData);
    const base64ImageData = rowData.fileData;
    setSelectedImage(base64ImageData);
    setShowImageModal(true);
  };

  const handleApproveTravel = async () => {
    const data = travelSelectedRows.map(
      ({ id, approverComment, travelStatus }) => ({
        id,
        approverComment,
        travelStatus,
      })
    );
    let URL = `${END_POINT.ltsTravelURL}/api/travel/approve-travel-request/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, data);

      if (response.data.message === "Travel Request approved successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRejectTravel = async () => {
    const data = travelSelectedRows.map(
      ({ id, approverComment, travelStatus }) => ({
        id,
        approverComment,
        travelStatus,
      })
    );
    let URL = `${END_POINT.ltsTravelURL}/api/travel/reject-travel-request/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, data);
      if (response.data.message === "Travel request rejected successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const getAllTravelRequests = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsTravelURL}/api/travel/get-all-travel-request-for-approver/${empCode}`
        )
        .then((response) => {
          if (response.data.data != null) {
            setTravelData(response.data.data);
          }
          setIsLoading(false);
        })
        .catch((error) => console.error(error));
    };
    getAllTravelRequests();
  }, [isLoad, empCode]);
  const handleTravelSelectedRows = (selectedRows) => {
    setTravelSelectedRows(selectedRows);
  };

  const handleApprove = async () => {
    if (validateApprove()) {
      handleConfirmation(true);
    }
  };
  const validateApprove = () => {
    if (travelSelectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to Approve Travel Request."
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
    if (travelSelectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to Reject Travel Request."
      );
      return false;
    }
    return true;
  };

  const handleConfirmation = (shouldApprove) => {
    setConfirmationModal(true);
    shouldApprove
      ? setMessage("Are you sure you want to Approve Travel Request(s)?")
      : setMessage("Are you sure you want to Reject Travel Request(s)?");
    setApproveClicked(shouldApprove);
  };
  const handleConfirmationResponse = (confirmed) => {
    if (confirmed) {
      approveClicked ? handleApproveTravel() : handleRejectTravel();
    }
    setConfirmationModal(false);
  };

  const handleApproveTravelWithIcon = async (selectedRow) => {
    const data = [selectedRow];
    let URL = `${END_POINT.ltsTravelURL}/api/travel/approve-travel-request/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, data);

      if (response.data.message === "Travel Request approved successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };
  const ImageModal = ({ base64ImageData, onClose }) => (
    <Modal show={showImageModal} onHide={onClose}>
      <Modal.Header closeButton>
        <Modal.Title>View Image</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <img
          src={`data:image/png;base64,${base64ImageData}`}
          alt=""
          style={{ maxWidth: "100%" }}
        />
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );

  const rejectTravelWithIcon = async () => {
    const updatedRejectedRow = {
      ...rejectedRows,
      approverComment: rejectReason,
    };
    const data = [updatedRejectedRow];
    let URL = `${END_POINT.ltsTravelURL}/api/travel/reject-travel-request/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, data);
      if (response.data.message === "Travel request rejected successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRejectTravelWithIcon = (params) => {
    setRejectedRows(params);
    setRejectModalOpen(true);
  };

  const handleRejectConfirmation = async () => {
    try {
      await rejectTravelWithIcon();
      setRejectReason("");
      setCharacterCount(0);
      setRejectModalOpen(false);
    } catch (error) {
      console.error(error);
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
          onClick={toggleTravelSection}
        >
          <div className="cardHeading">Approve/Reject Travel Request</div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 305}
            rows={travelData}
            columns={travelColumn}
            rowHeight={33}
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
            getSelectedRows={handleTravelSelectedRows}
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
        <ModalHeader closeButton>Travel Reason</ModalHeader>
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
        <ModalHeader closeButton>Travel Mode</ModalHeader>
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
      <ImageModal
        base64ImageData={selectedImage}
        onClose={() => setShowImageModal(false)}
      />

      <Spinner loading={isLoading} />
    </div>
  );
}
export default TravelApproval;
