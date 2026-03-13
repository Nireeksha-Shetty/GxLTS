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
import { TextArea } from "semantic-ui-react";
import Spinner from "../Spinner/Spinner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleXmark,
  faEye,
} from "@fortawesome/free-regular-svg-icons";
import { faImage, faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { Document, Page, pdfjs } from "react-pdf";
import SystemConfiguration from "../Configurations/SystemConfiguration";

function LeaveApproval() {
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
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const maxCharacterLimit = 150;
  const [pdfUrl, setPdfUrl] = useState("");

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
      flex: 0.2,
    },

    {
      headerName: "Leave Type",
      field: "leaveSubCategory",
      flex: 1.5,
      cellRenderer: (params) => {
        const leaveTypeContent = params.data.leaveSubCategory;
        const viewImageContent =
          params.data.document !== null ? (
            <FontAwesomeIcon
              icon={faInfoCircle}
              style={{ cursor: "pointer", textAlign: "center" }}
              onClick={() => {
                if (
                  params.data.documentType === "png" ||
                  params.data.documentType === "jpeg"
                ) {
                  handleViewImage(params.data);
                } else if (params.data.documentType === "pdf") {
                  fetchPdf(params.data.documentId);
                }
              }}
            />
          ) : null;

        return (
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ marginRight: 8 }}>{leaveTypeContent}</div>
            {viewImageContent}
          </div>
        );
      },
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
      headerName: "Leave Status",
      field: "leaveStatus",
      flex: 0.2,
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
      await axios
        .get(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-all-leave-of-approver/${localStorage.getItem(
            "empCode"
          )}/${localStorage.getItem("loggedInRole")}`
        )
        .then((response) => {
          console.log(response.data.data);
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

  const approveLeave = async () => {
    const data = selectedRows.map(
      ({
        id,
        approverComment,
        leaveStatus,
        leaveId,
        userId,
        noOfDays,
        approverId,
      }) => ({
        id,
        approverComment,
        leaveStatus,
        leaveId,
        userId,
        noOfDays,
        approverId,
      })
    );
    let URL = `${
      END_POINT.ltsLeaveURL
    }/leave/approve-leave/${localStorage.getItem(
      "empCode"
    )}/${localStorage.getItem("loggedInRole")}`;

    try {
      const response = await axios.post(URL, data);
      if (response.data.message === "Leave approved successfully") {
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
      ({
        id,
        approverComment,
        leaveStatus,
        leaveId,
        userId,
        noOfDays,
        approverId,
      }) => ({
        id,
        approverComment,
        leaveStatus,
        leaveId,
        userId,
        noOfDays,
        approverId,
      })
    );
    let URL = `${
      END_POINT.ltsLeaveURL
    }/leave/reject-leave/${localStorage.getItem(
      "empCode"
    )}/${localStorage.getItem("loggedInRole")}`;

    try {
      const response = await axios.post(URL, data);

      if (response.data.message === "Leave rejected successfully") {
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
    }/leave/approve-leave/${localStorage.getItem(
      "empCode"
    )}/${localStorage.getItem("loggedInRole")}`;

    try {
      const response = await axios.post(URL, data);
      if (response.data.message === "Leave approved successfully") {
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
    }/leave/reject-leave/${localStorage.getItem(
      "empCode"
    )}/${localStorage.getItem("loggedInRole")}`;

    try {
      const response = await axios.post(URL, data);

      if (response.data.message === "Leave rejected successfully") {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsLoad(!isLoad);
        const responseData = response.data.data;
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
    if (validateRejectConfirmation()) {
      try {
        await rejectLeaveWithIcon();
        setRejectReason("");
        setCharacterCount(0);
        setRejectModalOpen(false);
      } catch (error) {
        console.error("Error rejecting leave", error);
      }
    }
  };

  const validateRejectConfirmation = () => {
    if (rejectReason === "") {
      NotifyUser(appLables.generic.labels.warn, "Please enter the reason.");
      const element = document.getElementById("rejectReason");
      if (element) {
        element.classList.add("error-border");
      }
      return false;
    }
    return true;
  };

  const handleModalClose = () => {
    setRejectReason("");
    setCharacterCount(0);
    setRejectModalOpen(false);
  };

  const handleTextareaChange = (e) => {
    const element = document.getElementById("rejectReason");
    if (element) {
      element.classList.remove("error-border");
    }
    const inputText = e.target.value;
    setRejectReason(inputText);
    const newCharacterCount = inputText.length;
    setCharacterCount(newCharacterCount);
    if (newCharacterCount === maxCharacterLimit) {
      console.log(
        "Maximum count reached",
        newCharacterCount,
        "/",
        maxCharacterLimit
      );
    } else {
      console.log(
        newCharacterCount,
        "/",
        maxCharacterLimit,
        "characters filled"
      );
    }
  };

  const fetchPdf = async (id) => {
    try {
      const response = await axios.get(
        `${END_POINT.ltsLeaveURL}/leave/api/documents/${id}`,
        {
          responseType: "arraybuffer",
        }
      );

      const blob = new Blob([response.data], { type: "application/pdf" });
      const pdfUrl = URL.createObjectURL(blob);
      setPdfUrl(pdfUrl);
      const newWindow = window.open();
      newWindow.document.write(
        `<iframe src="${pdfUrl}" width="100%" height="100%"></iframe>`
      );
    } catch (error) {
      console.error("Error fetching PDF:", error);
    }
  };

  const handleViewImage = (rowData) => {
    const base64ImageData = rowData.document;
    setSelectedImage(base64ImageData);
    setShowImageModal(true);
  };

  const ImageModal = ({ base64ImageData, onClose }) => (
    <Modal show={showImageModal} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Medical Document</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <img
          src={`data:image/png;base64,${base64ImageData}`}
          alt=""
          style={{ maxWidth: "100%" }}
        />
      </Modal.Body>
    </Modal>
  );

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
            id="rejectReason"
            value={rejectReason}
            onChange={handleTextareaChange}
            maxLength={maxCharacterLimit}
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
      {/* <Modal show={showImageModal} onHide={setShowImageModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>View Image</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <img
            src={`data:image/png;base64,${selectedImage}`}
            alt=""
            style={{ maxWidth: "100%" }}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={setShowImageModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal> */}
      <Spinner loading={isLoading} />
    </div>
  );
}

export default LeaveApproval;
