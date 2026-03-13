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
  Tabs,
  Tab,
} from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import END_POINT from "../../END_POINT";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { useForm } from "react-hook-form";
import { apiGet } from "../Util/Api";
import LeaveApproval from "./LeaveApproval";
import CancelLeaveApproval from "./CancelLeaveApproval";
import { useLocation } from "react-router";

function ApproveRejectRequest() {
  const [rowData, setRowData] = useState([]);
  const [cancellationRowData, setCancellationRowData] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const [isDelegateLoad, setIsDelegateLoad] = useState(false);
  const [showDeligateDetails, setShowDeligateDetails] = useState(false);
  const [isCancellationDataLoad, setIsCancellationDataLoad] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [delegateName, setDelegateName] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedLeaveCancellationRows, setSelectedLeaveCancellationRows] =
    useState([]);
  const [isSectionCollapsed, setIsSectionCollapsed] = useState(true);
  const [isCompOffSectionCollapsed, setIsCompOffSectionCollapsed] =
    useState(true);
  const [isTravelSectionCollapsed, setIsTravelSectionCollapsed] =
    useState(true);
  const [isWorkFromHomeSectionCollapsed, setIsWorkFromHomeSectionCollapsed] =
    useState(true);
  const [
    isLeaveCancellationSectionCollapsed,
    setIsLeaveCancellationSectionCollapsed,
  ] = useState(true);
  const [isShiftSwapSectionCollapsed, setIsShiftSwapSectionCollapsed] =
    useState(true);
  const [
    isWorkFromOfficeSectionCollapsed,
    setIsWorkFromOfficeSectionCollapsed,
  ] = useState(true);
  const [delegateList, setDelegateList] = useState([]);
  const [allDelegateOfManagerList, setAllDelegateOfManagerList] = useState([]);
  const [selectedDelegate, setSelectedDelegate] = useState([]);
  const [delegateListModal, setDelegateListModal] = useState(false);
  const [workFromHomeData, setWorkFromHomeData] = useState([]);
  const [wfhSelectedRows, setWFHSelectedRows] = useState([]);
  const [workFromOfficeRowData, setWorkFromOfficeRowData] = useState([]);
  const [wfoSelectedRows, setWFOSelectedRows] = useState([]);
  const [travelData, setTravelData] = useState([]);
  const [selectedTravelRow, setSelectedTravelRow] = useState([]);
  const [userCommentDetails, setUserCommentDetails] = useState("");
  const [userCommentDetailsModal, setUserCommentDetailsModal] = useState(false);
  const [heading, setHeading] = useState("");
  const location = useLocation();
  const { handleSubmit } = useForm({});

  const loggedInRole = localStorage.getItem("loggedInRole");
  const empCode = localStorage.getItem("empCode");
  const loggedInUser = localStorage.getItem("loggedInUser");

  const handleShowDeligateDetails = () => {
    setShowDeligateDetails(true);
  };

  const handleCloseDeligateDetails = () => {
    setShowDeligateDetails(false);
  };

  const handleShowDeligateList = () => {
    setDelegateListModal(true);
  };

  const handleCloseDeligateList = () => {
    setDelegateListModal(false);
  };

  const CustomCommentsRenderer = (params) => {
    const isSelected = selectedRows.some((row) => row.id === params.data.id);
    return isSelected ? (
      <input
        type="text"
        value={params.value || ""}
        onChange={(e) => {
          params.data.managerComment = e.target.value;
          params.api.refreshCells({ rowNodes: [params.node], force: true });
        }}
      />
    ) : (
      params.value
    );
  };

  const CustomCommentsRendererForCancellation = (params) => {
    const isSelected = selectedLeaveCancellationRows.some(
      (row) => row.id === params.data.id
    );
    return isSelected ? (
      <input
        type="text"
        value={params.value || ""}
        onChange={(e) => {
          params.data.managerComment = e.target.value;
          params.api.refreshCells({ rowNodes: [params.node], force: true });
        }}
      />
    ) : (
      params.value
    );
  };

  const CustomCommentsRendererForTravel = (params) => {
    const isSelected = selectedTravelRow.some(
      (row) => row.id === params.data.id
    );
    return isSelected ? (
      <input
        type="text"
        value={params.value || ""}
        onChange={(e) => {
          params.data.managerComment = e.target.value;
          params.api.refreshCells({ rowNodes: [params.node], force: true });
        }}
      />
    ) : (
      params.value
    );
  };

  const CustomCommentsRendererForWfo = (params) => {
    const isSelected = wfoSelectedRows.some((row) => row.id === params.data.id);
    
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
          maxLength={150}
        />
      );
    } else {
      params.data.approverComment = "";
      return "";
    }
  };

  const handleComments = (data) =>{
    data.map(item => {
      console.log(item)
      if (item.approverComment && item.approverComment.length > 150) {
        NotifyUser(
          appLables.generic.labels.warn,
          "Max 150 characters are allowed for manager comments"
        );
        return false;
      }else
      return true
    }
    )
  };

  const CustomCommentsRendererForWfh = (params) => {
    const isSelected = wfhSelectedRows.some((row) => row.id === params.data.id);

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
          maxLength={150}
        />
      );
    } else {
      params.data.approverComment = "";
      return "";
    }
  };

  const leaveColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 20,
      flex: 0.2,
      headerName: "",
    },
    { headerName: "Name", field: "name" },
    { headerName: "From Date", field: "fromDate" },
    { headerName: "To Date", field: "toDate" },
    { headerName: "No Of Days", field: "noOfDays" },
    { headerName: "Leave Type", field: "leaveType" },
    { headerName: "Leave Status", field: "leaveStatus" },
    { headerName: "Leave Description", field: "leaveDescription" },
    { headerName: "Manager Comments", field: "managerComments" },
  ];

  const compOffColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      wwidth: 20,
      flex: 0.2,
      headerName: "",
    },
    { headerName: "Worked Hours", field: "workedHours" },
    { headerName: "Worked On", field: "workedOn" },
    { headerName: "Registered On", field: "registeredOn" },
    { headerName: "Manager Name", field: "managerName" },
    { headerName: "Resource Name", field: "resourceName" },
    { headerName: "Manager Comments", field: "managerComments" },
  ];
  const travelColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 20,
      flex: 0.2,
      headerName: "",
    },
    { headerName: "Name", field: "empName" },
    { headerName: "From Date", field: "fromDate" },
    { headerName: "To Date", field: "toDate" },
    { headerName: "No Of Days", field: "noOfDays" },
    { headerName: "Travel Mode", field: "travelModeName" },
    { headerName: "Travel Reason", field: "travelReasonName" },
    { headerName: "Travel Status", field: "status" },
    { headerName: "Employee Comments", field: "empComments" },
    {
      headerName: "Manager Comments",
      field: "managerComments",
      cellRenderer: CustomCommentsRendererForTravel,
    },
  ];

  const leaveCancellationColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 20,
      flex: 0.2,
      eaderName: "",
    },
    { headerName: "Name", field: "name" },
    { headerName: "From Date", field: "fromDate" },
    { headerName: "To Date", field: "toDate" },
    { headerName: "No Of Days", field: "noOfDays" },
    { headerName: "Leave Type", field: "leaveType" },
    { headerName: "Leave Status", field: "leaveStatus" },
    { headerName: "Leave Description", field: "leaveDescription" },
    { headerName: "Manager Comments", field: "managerComments" },
  ];
  const shiftSwapColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 20,
      flex: 0.2,
      headerName: "",
    },
    { headerName: "Name", field: "name" },
    { headerName: "Week Off", field: "weekOff" },
    { headerName: "Swap Week Off", field: "swapWeekOff" },
    { headerName: "Swap Resource", field: "swapResource" },
    { headerName: "Swap Status", field: "swapStatus" },
    { headerName: "Comments", field: "comments" },
    { headerName: "Manager Comments", field: "managerComments" },
  ];

  const compOffData = [
    {
      workedHours: "8",
      workedOn: "2023-09-21",
      registeredOn: "2023-09-21",
      managerName: "Pankaj sharma",
      resourceName: "Deepak",
      managerComments: "Testing LTS",
    },
    {
      workedHours: "8",
      workedOn: "2023-09-25",
      registeredOn: "2023-09-25",
      managerName: "Pankaj sharma",
      resourceName: "Suraj",
      managerComments: "Testing LTS",
    },
  ];

  const workFromOfficeColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 20,
      flex: 0.2,
      headerName: "",
    },
    { 
      headerName: "Name",
      field: "userName"
    },
    { 
      headerName: "From Date",
      field: "fromDate",
      sortable: true,
      sort: "desc"
    },
    { 
      headerName: "To Date",
      field: "toDate"
    },
    { 
      headerName: "Work Location",
      field: "officeLocationName"
    },
    { 
      headerName: "Building",
      field: "officeBuildingName"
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
      field: "wfoStatus"
    },
    {
      headerName: "Manager Comment",
      field: "approverComment",
      cellRenderer: CustomCommentsRendererForWfo,
      autoHeight: true,
      autoWidth: true,
    },
  ];

  const workFromHomeColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 20,
      flex: 0.2,
      headerName: "",
    },
    { 
      headerName: "Name", 
      field: "username"
    },
    { 
      headerName: "From Date", 
      field: "fromDate",
      sortable: true,
      sort: "desc",
    },
    { 
      headerName: "To Date", 
      field: "toDate" 
    },
    { 
      headerName: "Reason For WFH", 
      field: "reason" 
    },
    { 
      headerName: "Work Accomplished", 
      field: "workAccomplished" 
    },
    { 
      headerName: "Status", 
      field: "statusName" 
    },
    { 
      headerName: "Manager Comments", 
      field: "approverComment",
      cellRenderer: CustomCommentsRendererForWfh,
      autoHeight: true,
      autoWidth: true,
    },
  ];

  // const travelData = [
  //   {
  //     name: "Sindhu",
  //     fromDate: "2023-09-28",
  //     toDate: "2023-09-29",
  //     noOfDays: "2",
  //     travelMode: "By Air",
  //     travelStatus: "Pending",
  //     reason: "Travel to US",
  //     managerComments: "Testing LTS",
  //   },
  //   {
  //     name: "Harika",
  //     fromDate: "2023-10-28",
  //     toDate: "2023-10-28",
  //     noOfDays: "1",
  //     travelMode: "By Bus",
  //     travelStatus: "Approved",
  //     reason: "Travel to HoneTown",
  //     managerComments: "Testing LTS",
  //   },
  // ];

  const shiftSwapData = [
    {
      name: "Suresh",
      weekOff: "2023-09-15",
      swapWeekOff: "2023-09-20",
      swapResource: "Swami",
      swapStatus: "Pending",
      comments: "Testing",
      managerComments: "LTS Testing",
    },
  ];

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 20,
      flex: 0.2,
      headerName: "",
    },
    {
      headerName: "Name",
      field: "employeeName",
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
    },
    {
      headerName: "Leave Type",
      field: "leaveType.leaveType",
    },
    {
      headerName: "Leave Status",
      field: "leaveStatus",
    },
    {
      headerName: "Leave Description",
      field: "leaveDescription",
    },
    {
      headerName: "Manager Comment",
      field: "managerComment",
      cellRenderer: CustomCommentsRenderer,
    },
  ];

  const cancellationColumnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 20,
      flex: 0.2,
      headerName: "",
    },
    {
      headerName: "Name",
      field: "employeeName",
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
    },
    {
      headerName: "Leave Type",
      field: "leaveType.leaveType",
    },
    {
      headerName: "Leave Status",
      field: "leaveStatus",
    },
    {
      headerName: "Leave Description",
      field: "leaveDescription",
    },
    {
      headerName: "Manager Comment",
      field: "managerComment",
      cellRenderer: CustomCommentsRendererForCancellation,
    },
  ];

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
    console.log(selectedRows);
  };

  const handleTravelSelectedRows = (selectedTravelRow) => {
    setSelectedTravelRow(selectedTravelRow);
    console.log(selectedTravelRow);
  };
  const handleWFHSelectedRows = (selectedRows) => {
    setWFHSelectedRows(selectedRows);
  };

  const handleSelectedLeaveCancellationRows = (selectedRows) => {
    setSelectedLeaveCancellationRows(selectedRows);
  };

  const handleWFOSelectedRows = (selectedRows) => {
    setWFOSelectedRows(selectedRows);
  };

  // const handleApprove = () => {
  //   console.log("Approving selected leave records:", selectedRows);
  // };

  const toggleSection = () => {
    setIsSectionCollapsed(!isSectionCollapsed);
  };
  const toggleCompOffSection = () => {
    setIsCompOffSectionCollapsed(!isCompOffSectionCollapsed);
  };

  const toggleTravelSection = () => {
    setIsTravelSectionCollapsed(!isTravelSectionCollapsed);
  };

  const toggleWorkFromHomeSection = () => {
    setIsWorkFromHomeSectionCollapsed(!isWorkFromHomeSectionCollapsed);
  };

  const toggleLeaveCancellationSection = () => {
    setIsLeaveCancellationSectionCollapsed(
      !isLeaveCancellationSectionCollapsed
    );
  };

  const toggleShiftSwapSection = () => {
    setIsShiftSwapSectionCollapsed(!isShiftSwapSectionCollapsed);
  };

  const toggleWorkFromOfficeSection = () => {
    setIsWorkFromOfficeSectionCollapsed(!isWorkFromOfficeSectionCollapsed);
  };

  const handleApprove = async () => {
    console.log(selectedRows);
    await axios
      .put(`${END_POINT.ltsLeaveURL}/leave/approveLeave`, selectedRows)
      .then((response) => {
        console.log(response.data[0].message);
        if (response.data[0].message === "Leave Approved successfully") {
          NotifyUser(
            appLables.generic.labels.success,
            response.data[0].message
          );
          setIsLoad(!isLoad);
        }
      })
      .catch((error) => console.log(error));
  };

  const handleReject = async () => {
    await axios
      .put(`${END_POINT.ltsLeaveURL}/leave/rejectLeave`, selectedRows)
      .then((response) => {
        console.log(response.data[0].message);
        if (response.data[0].message === "Leave rejected successfully") {
          NotifyUser(
            appLables.generic.labels.success,
            response.data[0].message
          );
          setIsLoad(!isLoad);
        }
      })
      .catch((error) => console.log(error));
  };

  const ApproveLeaveCancellation = async () => {
    await axios
      .put(
        `${END_POINT.ltsLeaveURL}/leave/approveCancel`,
        selectedLeaveCancellationRows
      )
      .then((response) => {
        console.log(response.data[0].message);
        if (response.data[0].message === "Leave cancelled successfully") {
          NotifyUser(
            appLables.generic.labels.success,
            response.data[0].message
          );
          setIsCancellationDataLoad(!isCancellationDataLoad);
        }
      })
      .catch((error) => console.log(error));
  };

  const RejectLeaveCancellation = async () => {
    await axios
      .put(
        `${END_POINT.ltsLeaveURL}/leave/rejectCancel`,
        selectedLeaveCancellationRows
      )
      .then((response) => {
        console.log(response.data[0].message);
        if (response.data[0].message === "Leave rejected successfully") {
          NotifyUser(
            appLables.generic.labels.success,
            response.data[0].message
          );
          setIsCancellationDataLoad(!isCancellationDataLoad);
        }
      })
      .catch((error) => console.log(error));
  };

  const handleTravelApprove = async () => {
    console.log(selectedTravelRow);
    const selectedRole = localStorage.getItem("loggedInRole");
    console.log(selectedRole);
    if (selectedRole === "MANAGER") {
      var url = `${END_POINT.ltsURL}/travel/approve-travel-requests-manager`;
    }
    if (selectedRole === "ACCOUNT HEAD") {
      var url = `${END_POINT.ltsURL}/travel/approve-travel-requests-account-head`;
    }
    console.log(url);
    await axios
      .put(url, selectedTravelRow)
      .then((response) => {
        console.log(response.data[0].message);
        if (
          response.data[0].message === "Travel requests approved successfully"
        ) {
          NotifyUser(
            appLables.generic.labels.success,
            "Travel Request(s) Approved Successfully"
          );
          setIsLoad(!isLoad);
        }
      })
      .catch((error) => console.log(error));
  };

  const handleTravelReject = async () => {
    console.log(selectedTravelRow);
    const selectedRole = localStorage.getItem("loggedInRole");
    console.log(selectedRole);
    if (selectedRole === "MANAGER") {
      var url = `${END_POINT.ltsURL}/travel/reject-travel-requests-manager`;
    }
    if (selectedRole === "ACCOUNT HEAD") {
      var url = `${END_POINT.ltsURL}/travel/reject-travel-requests-account-head`;
    }
    console.log(url);
    await axios
      .put(url, selectedTravelRow)
      .then((response) => {
        console.log(response.data[0].message);
        if (
          response.data[0].message === "Travel requests rejected successfully"
        ) {
          NotifyUser(
            appLables.generic.labels.success,
            "Travel Request(s) Rejected Successfully"
          );
          setIsLoad(!isLoad);
        }
      })
      .catch((error) => console.log(error));
  };

  const handleApproveWfo = async () => {
    if (wfoSelectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to approve work from office."
      );
      return;
    }
    const rowsWithMissingComments = wfoSelectedRows.filter(
      (row) => !row.approverComment || row.approverComment.trim() === ""
    );

    if (rowsWithMissingComments.length > 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please provide comments for all selected rows."
      );

      rowsWithMissingComments.forEach((row) => {
        const element = document.getElementById(`approverComment_${row.id}`);
        console.log(`approverComment_${row.id}`);
        if (element) {
          element.classList.add("error-border");
        }
      });

      return;
    }
    handleComments(wfoSelectedRows);
    let URL = `${END_POINT.ltsWFOURL}/api/work-from-office/approve-work-from-office/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, wfoSelectedRows);
      if (response.data.message === "WFO approved successfully") {
        NotifyUser(
          appLables.generic.labels.success,
          response.data.message
        );
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    } 
  }

  const handleRejectWfo = async () => {
    if (wfoSelectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to reject work from office."
      );
      return;
    }
    const rowsWithMissingComments = wfoSelectedRows.filter(
      (row) => !row.approverComment || row.approverComment.trim() === ""
    );

    if (rowsWithMissingComments.length > 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please provide comments for all selected rows."
      );

      rowsWithMissingComments.forEach((row) => {
        const element = document.getElementById(`approverComment_${row.id}`);
        console.log(`approverComment_${row.id}`);
        if (element) {
          element.classList.add("error-border");
        }
      });

      return;
    }
    handleComments(wfoSelectedRows);
    let URL = `${END_POINT.ltsWFOURL}/api/work-from-office/reject-work-from-office/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, wfoSelectedRows);
      if (response.data.message === "WFO rejected successfully") {
        NotifyUser(
          appLables.generic.labels.success,
          response.data.message
        );
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  }

  const handleApproveWFH = async () => {
    if (wfhSelectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to approve work from home."
      );
      return;
    }
    const rowsWithMissingComments = wfhSelectedRows.filter(
      (row) => !row.approverComment || row.approverComment.trim() === ""
    );

    if (rowsWithMissingComments.length > 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please provide comments for all selected rows."
      );

      rowsWithMissingComments.forEach((row) => {
        const element = document.getElementById(`approverComment_${row.id}`);
        console.log(`approverComment_${row.id}`);
        if (element) {
          element.classList.add("error-border");
        }
      });

      return;
    }
    handleComments(wfhSelectedRows);
    let URL = `${END_POINT.ltsWFHURL}/api/work-from-home/approve-work-from-Home/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, wfhSelectedRows);

      if (response.data.message === "WFH approved successfully") {
        NotifyUser(
          appLables.generic.labels.success,
          response.data.message
        );
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRejectWFH = async () => {
    if (wfhSelectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please select at least one row to reject work from home."
      );
      return;
    }
    const rowsWithMissingComments = wfhSelectedRows.filter(
      (row) => !row.approverComment || row.approverComment.trim() === ""
    );

    if (rowsWithMissingComments.length > 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Please provide comments for all selected rows."
      );

      rowsWithMissingComments.forEach((row) => {
        const element = document.getElementById(`approverComment_${row.id}`);
        console.log(`approverComment_${row.id}`);
        if (element) {
          element.classList.add("error-border");
        }
      });

      return;
    }
    handleComments(wfhSelectedRows);
    let URL = `${END_POINT.ltsWFHURL}/api/work-from-home/reject-work-from-home/${empCode}/${loggedInRole}`;
    try {
      const response = await axios.post(URL, wfhSelectedRows);
      if (response.data.message === "WFH rejected successfully") {
        NotifyUser(
          appLables.generic.labels.success,
          response.data.message
        );
        setIsLoad(!isLoad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const getAllWFHRequests = async () => {
      await axios
        .get(`${END_POINT.ltsWFHURL}/api/work-from-home/get-all-work-from-Home-for-approver/${empCode}`)
        .then((response) => {
          if (response.data.data != null) {
            setWorkFromHomeData(response.data.data);
          }
        })
        .catch((error) => console.error(error));
    }
    getAllWFHRequests();
  }, [isLoad, empCode]);

  useEffect(() => {
    const getAllWorkFromOfficeHistory = async () => {
      await axios
        .get(`${END_POINT.ltsWFOURL}/api/work-from-office/get-all-work-from-office-for-approver/${empCode}`)
        .then((response) => {
          if (response.data.data != null) {
            setWorkFromOfficeRowData(response.data.data);
          }
        })
        .catch((error) => console.error(error));
    }
    getAllWorkFromOfficeHistory();
  }, [isLoad, empCode]);

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      await axios
        .get(
          `${END_POINT.ltsLeaveURL}/leave/getAllLeaveForApproval/rkumar@gmail.com`
        )
        .then((response) => {
          console.log(response.data.data);
          setRowData(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLeaveOfEmployee();
  }, [isLoad]);

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      await axios
        .get(
          `${END_POINT.ltsLeaveURL}/leave/getAllLeaveForCancellation/rkumar@gmail.com`
        )
        .then((response) => {
          console.log(response.data.data);
          setCancellationRowData(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLeaveOfEmployee();
  }, [isCancellationDataLoad]);

  useEffect(() => {
    const getAllDelegateName = async () => {
      await axios
        .get(
          `${END_POINT.ltsUserURL}/user/getEmployeesUnderManagerByUserName/rkumar@gmail.com`
        )
        .then((response) => {
          console.log(response.data.data);
          setDelegateList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllDelegateName();
  }, []);

  useEffect(() => {
    const getAllDelegateForManager = async () => {
      await axios
        .get(
          `${END_POINT.ltsDelegateURL}/delegate/get-all-delegate-by-approver-id/2`
        )
        .then((response) => {
          console.log(response.data.data);
          setAllDelegateOfManagerList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllDelegateForManager();
  }, [isDelegateLoad]);

  useEffect(() => {
    const getAllTravelRequests = async () => {
      const selectedRole = localStorage.getItem("loggedInRole");
      console.log(selectedRole);
      if (selectedRole === "MANAGER") {
        var url = `${END_POINT.ltsURL}/travel/get-travel-request-manager-approval/456`;
      }
      if (selectedRole === "ACCOUNT HEAD") {
        var url = `${END_POINT.ltsURL}/travel/get-travel-request-account-head-approval/789`;
      }
      console.log(url);
      await axios
        .get(url)
        .then((response) => {
          setTravelData(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllTravelRequests();
  }, [isLoad]);

  const getDelegateNameList = () => {
    let optionsSource = [];
    delegateList.map((delegate) =>
      optionsSource.push({
        key: delegate.id,
        value: delegate.id,
        text: delegate.firstName + " " + delegate.lastName,
      })
    );
    return optionsSource;
  };

  const delegateNameHandler = (e, data) => {
    if (data.value) {
      setDelegateName(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedDelegate(item);
        }
      });
    } else {
      setDelegateName("");
    }
  };

  const handleAddDelegate = async () => {
    console.log("Hi");
    if (validateForm()) {
      const data = {
        approverId: 2,
        delegateId: selectedDelegate.key,
        fromDate: fromDate,
        toDate: toDate,
      };
      console.log(data);
      await axios
        .post(`${END_POINT.ltsDelegateURL}/delegate/add-delegate`, data)
        .then((response) => {
          console.log(response.data);
          if (response.data.message === "Delegate added successfully") {
            NotifyUser(appLables.generic.labels.success, response.data.message);
          }
          setIsDelegateLoad(!isDelegateLoad);
          resetForm();
        })
        .catch((error) => console.log(error));
    }
  };

  const removeDelegate = async (item) => {
    await axios
      .post(
        `${END_POINT.ltsDelegateURL}/delegate/remove-delegate-by-id/${item.id}`
      )
      .then((response) => {
        console.log(response.data);
        if (response.data.message === "Delegate removed successfully") {
          NotifyUser(appLables.generic.labels.success, response.data.message);
        }
        resetForm();
        setIsDelegateLoad(!isDelegateLoad);
      })
      .catch((error) => console.log(error));
  };

  const resetForm = (e) => {
    setDelegateName("");
    setFromDate("");
    setToDate("");
  };

  const validateForm = () => {
    let isValid = true;
    if (delegateName === 0 || fromDate == "" || toDate == "") {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
    }
    return isValid;
  };

  return (
    <div>
      <Card className="mt-1 me-2 mb-8">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">Approvals</div>
        </Card.Header>
        {/* <div
          className="d-flex justify-content-end"
          style={{ marginRight: "5%" }}
        >
          <Button
            className="mb-0 mt-3 btn-lg me-3"
            // style={{  width: "12%", marginLeft: "60%" }}
            onClick={handleShowDeligateList}
          >
            View Delegates
          </Button>
          <Button
            className="mb-0 mt-3 btn-lg"
            // style={{ display: "inline", width: "12%", marginLeft: "84%" }}
            onClick={handleShowDeligateDetails}
          >
            Add Delegates
          </Button>
        </div> */}
        <Tabs
          defaultActiveKey={location.state==null ? "leavesApprove":location.state.tabName}
          id="fill-tab-example"
          className="mb-2 tabs"
          fill
        >
          <Tab eventKey="leavesApprove" title="Leaves">
            <LeaveApproval />
          </Tab>
          <Tab eventKey="WFH" title="Work From Home">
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
                      class="approvalLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleApproveWFH}
                    >
                      {appLables.generic.buttons.approve}
                    </Button>
                    &emsp;
                    <Button
                      class="rejectLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleRejectWFH}
                    >
                      {appLables.generic.buttons.reject}
                    </Button>
                    &emsp;
                  </div>
                </Row>
              </Card.Body>
            </Card>
          </Tab>
          <Tab eventKey="WFO" title="Work From Office">
            <Card className="mt-1 me-3 mb-3 ms-3">
              <Card.Header
                className="cardHeader d-flex justify-content-between align-items-center"
                style={{ maxHeight: "45px" }}
                onClick={toggleWorkFromOfficeSection}
              >
                <div className="cardHeading">
                  Approve/Reject Work From Office
                </div>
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
                      class="approvalLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleApproveWfo}
                    >
                      Approve
                    </Button>
                    &emsp;
                    <Button
                      class="rejectLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleRejectWfo}
                    >
                      Reject
                    </Button>
                    &emsp;
                  </div>
                </Row>
              </Card.Body>
            </Card>
          </Tab>
          <Tab eventKey="compOff" title="Reg. Comp-off">
            <Card className="mt-1 me-3 mb-1 ms-3">
              <Card.Header
                className="cardHeader d-flex justify-content-between align-items-center"
                style={{ maxHeight: "45px" }}
                onClick={toggleCompOffSection}
              >
                <div className="cardHeading">Approve/Reject Reg. Comp-off</div>
              </Card.Header>
              <Card.Body>
                <AgGrid
                  height={window.innerHeight - 305}
                  rows={compOffData}
                  columns={compOffColumn}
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
                      class="approvalLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleApprove}
                    >
                      Approve
                    </Button>
                    &emsp;
                    <Button
                      class="rejectLeaveButton"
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
          </Tab>

          <Tab eventKey="LeaveCancel" title="Leave Cancellation">
            <CancelLeaveApproval />
          </Tab>
          <Tab eventKey="Travel" title="Travel Request">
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
                  getSelectedRows={handleTravelSelectedRows}
                />
                <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
                  <div className="leaveButton">
                    <Button
                      class="approvalLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleTravelApprove}
                    >
                      Approve
                    </Button>
                    &emsp;
                    <Button
                      class="rejectLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleTravelReject}
                    >
                      Reject
                    </Button>
                    &emsp;
                  </div>
                </Row>
              </Card.Body>
            </Card>
          </Tab>
          <Tab eventKey="Shift" title="Shift Swap">
            <Card className="mt-1 me-3 mb-3 ms-3">
              <Card.Header
                className="cardHeader d-flex justify-content-between align-items-center"
                style={{ maxHeight: "45px" }}
                onClick={toggleShiftSwapSection}
              >
                <div className="cardHeading">Approve/Reject Shift Swap</div>
              </Card.Header>
              <Card.Body>
                <AgGrid
                  height={window.innerHeight - 305}
                  rows={shiftSwapData}
                  columns={shiftSwapColumn}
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
                      class="approvalLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleApprove}
                    >
                      Approve
                    </Button>
                    &emsp;
                    <Button
                      class="rejectLeaveButton"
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
          </Tab>
        </Tabs>
      </Card>
      <Modal
        show={showDeligateDetails}
        onHide={handleCloseDeligateDetails}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Add Delegates</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit(handleAddDelegate)}>
            <Form.Group controlId="delegateName">
              <Form.Label>Delegate Name</Form.Label>
              <SearchableDropDown
                name="delegateName"
                value={delegateName}
                options={getDelegateNameList()}
                onChange={delegateNameHandler}
              />
            </Form.Group>
            <Form.Group controlId="fromDate" className="mt-2">
              <Form.Label>From Date</Form.Label>
              <Form.Control
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </Form.Group>
            <Form.Group controlId="toDate" className="mt-2">
              <Form.Label>To Date</Form.Label>
              <Form.Control
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </Form.Group>
            <Row className="mt-3" style={{ textAlign: "right" }}>
              <div>
                <button type="submit" class="compoffApplyButton">
                  Save
                </button>
              </div>
            </Row>
          </Form>
        </Modal.Body>
      </Modal>
      <Modal
        show={delegateListModal}
        onHide={() => {
          setDelegateListModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Delegate List </ModalHeader>
        <ModalBody
          className="p-3"
          style={{ maxHeight: "20rem", overflowY: "auto" }}
        >
          {allDelegateOfManagerList.length !== 0 ? (
            <Table className="mt-2" striped bordered>
              <tbody>
                <tr>
                  <th>Delegate Name</th>
                  <th>From Date</th>
                  <th>To Date</th>
                  <th>Action</th>
                </tr>
                {allDelegateOfManagerList.map((item) => (
                  <tr>
                    <td>{item.delegateId}</td>
                    <td>{item.fromDate}</td>
                    <td>{item.toDate}</td>
                    <td>
                      <button
                        class="compoffApplyButton"
                        onClick={(e) => {
                          removeDelegate(item);
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <text>No delegate assigned!</text>
          )}
        </ModalBody>
      </Modal>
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
   
    </div>
  );
}

export default ApproveRejectRequest;
