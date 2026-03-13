import React, { useEffect, useState } from "react";
import { Card, Row, Button, Collapse } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronUp, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import END_POINT from "../../END_POINT";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";

function Delegate() {
  const [rowData, setRowData] = useState([]);
  const [cancellationRowData, setCancellationRowData] = useState([]);
  const [isCancellationDataLoad, setIsCancellationDataLoad] = useState(false);
  const [selectedLeaveCancellationRows, setSelectedLeaveCancellationRows] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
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
    const isSelected = selectedLeaveCancellationRows.some((row) => row.id === params.data.id);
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

  const leaveColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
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
      width: 50,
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
      width: 50,
      headerName: "",
    },
    { headerName: "Name", field: "name" },
    { headerName: "From Date", field: "fromDate" },
    { headerName: "To Date", field: "toDate" },
    { headerName: "No Of Days", field: "noOfDays" },
    { headerName: "Travel Mode", field: "travelMode" },
    { headerName: "Travel Status", field: "travelStatus" },
    { headerName: "Reason", field: "reason" },
    { headerName: "Manager Comments", field: "managerComments" },
  ];
  const workFromHomeColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    { headerName: "Name", field: "name" },
    { headerName: "Date", field: "date" },
    { headerName: "Status", field: "status" },
    { headerName: "Reason For WFH", field: "reasonForWfh" },
    { headerName: "Work Account", field: "workAccount" },
    { headerName: "Manager", field: "manager" },
    { headerName: "Department Head", field: "departmentHead" },
    { headerName: "Manager Comments", field: "managerComments" },
  ];
  const leaveCancellationColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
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
  const shiftSwapColumn = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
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

  const leaveData = [
    {
      name: "Susmitha",
      fromDate: "2023-09-15",
      toDate: "2023-09-20",
      noOfDays: "5",
      leaveType: "Earned Leave",
      leaveStatus: "Pending",
      leaveDescription: "Family Emergency",
      managerComments: "Testing LTS",
    },
    {
      name: "Varsha",
      fromDate: "2023-09-15",
      toDate: "2023-09-15",
      noOfDays: "1",
      leaveType: "Medical Leave",
      leaveStatus: "Pending",
      leaveDescription: "No feeling well",
      managerComments: "Testing LTS",
    },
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

  const travelData = [
    {
      name: "Sindhu",
      fromDate: "2023-09-28",
      toDate: "2023-09-29",
      noOfDays: "2",
      travelMode: "By Air",
      travelStatus: "Pending",
      reason: "Travel to US",
      managerComments: "Testing LTS",
    },
    {
      name: "Harika",
      fromDate: "2023-10-28",
      toDate: "2023-10-28",
      noOfDays: "1",
      travelMode: "By Bus",
      travelStatus: "Approved",
      reason: "Travel to HoneTown",
      managerComments: "Testing LTS",
    },
  ];

  const workFromHomeData = [
    {
      name: "Badri",
      date: "2023-09-19",
      status: "pending",
      reasonForWfh: "Covid-19",
      workAccount: "Eagle",
      manager: "Pankaj Sharma",
      departmentHead: "Sesha",
      managerComments: "Testing",
    },
  ];

  const leaveCancellationData = [
    {
      name: "Hani",
      fromDate: "2023-09-19",
      toDate: "2023-09-20",
      noOfDays: "2",
      leaveType: "Earned Leave",
      leaveStatus: "Pending",
      leaveDescription: "Personal work",
      managerComments: "testing",
    },
  ];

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

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

  const handleSelectedLeaveCancellationRows = (selectedRows) => {
    setSelectedLeaveCancellationRows(selectedRows);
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

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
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
      width: 50,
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

  const handleApprove = async () => {
    await axios
      .put(`${END_POINT.ltsLeaveURL}/leave/delegateApproveLeave`, selectedRows)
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
      .put(`${END_POINT.ltsLeaveURL}/leave/delegateRejectLeave`, selectedRows)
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
      .put(`${END_POINT.ltsLeaveURL}/leave/delegateApproveCancel`, selectedLeaveCancellationRows)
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
      .put(`${END_POINT.ltsLeaveURL}/leave/delegateRejectCancel`, selectedLeaveCancellationRows)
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

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      await axios
        .get(
          `${END_POINT.ltsLeaveURL}/leave/getAllLeaveForDelegateApproval/sgupta@gmail.com`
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
          `${END_POINT.ltsLeaveURL}/leave/getAllLeaveForDelegateCancellation/sgupta@gmail.com`
        )
        .then((response) => {
          console.log(response.data.data);
          setCancellationRowData(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLeaveOfEmployee();
  }, [isCancellationDataLoad]);

  return (
    <div>
      <Card className="mt-1 me-2 mb-8">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">Approvals</div>
        </Card.Header>
        <Card className="mt-3 me-5 mb-1 ms-3">
          <Card.Header
            className="cardHeader d-flex justify-content-between align-items-center"
            style={{ maxHeight: "45px" }}
            onClick={toggleSection}
          >
            <div className="cardHeading">Approve/Reject Leaves</div>
            <FontAwesomeIcon
              icon={isSectionCollapsed ? faChevronDown : faChevronUp}
              size="lg"
              style={{ cursor: "pointer" }}
            />
          </Card.Header>
          <Collapse in={!isSectionCollapsed}>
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
          </Collapse>
        </Card>
        <Card className="mt-1 me-5 mb-1 ms-3">
          <Card.Header
            className="cardHeader d-flex justify-content-between align-items-center"
            style={{ maxHeight: "45px" }}
            onClick={toggleCompOffSection}
          >
            <div className="cardHeading">Approve/Reject Reg. Comp-off</div>
            <FontAwesomeIcon
              icon={isCompOffSectionCollapsed ? faChevronDown : faChevronUp}
              size="lg"
              style={{ cursor: "pointer" }}
            />
          </Card.Header>
          <Collapse in={!isCompOffSectionCollapsed}>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 305}
                rows={compOffData}
                columns={compOffColumn}
                rowHeight={35}
                headerHeight={40}
                pagination={true}
                // pageSize={5}
                // showPageSize={true}
                // showSearch={true}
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
          </Collapse>
        </Card>
        <Card className="mt-1 me-5 mb-1 ms-3">
          <Card.Header
            className="cardHeader d-flex justify-content-between align-items-center"
            style={{ maxHeight: "45px" }}
            onClick={toggleTravelSection}
          >
            <div className="cardHeading">Approve/Reject Travel Request</div>
            <FontAwesomeIcon
              icon={isTravelSectionCollapsed ? faChevronDown : faChevronUp}
              size="lg"
              style={{ cursor: "pointer" }}
            />
          </Card.Header>
          <Collapse in={!isTravelSectionCollapsed}>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 305}
                rows={travelData}
                columns={travelColumn}
                rowHeight={35}
                headerHeight={40}
                pagination={true}
                // pageSize={5}
                // showPageSize={true}
                // showSearch={true}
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
          </Collapse>
        </Card>
        <Card className="mt-1 me-5 mb-1 ms-3">
          <Card.Header
            className="cardHeader d-flex justify-content-between align-items-center"
            style={{ maxHeight: "45px" }}
            onClick={toggleWorkFromHomeSection}
          >
            <div className="cardHeading">
              Dept Head Approve/Reject Work From Home
            </div>
            <FontAwesomeIcon
              icon={
                isWorkFromHomeSectionCollapsed ? faChevronDown : faChevronUp
              }
              size="lg"
              style={{ cursor: "pointer" }}
            />
          </Card.Header>
          <Collapse in={!isWorkFromHomeSectionCollapsed}>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 305}
                rows={workFromHomeData}
                columns={workFromHomeColumn}
                rowHeight={35}
                headerHeight={40}
                pagination={true}
                // pageSize={5}
                // showPageSize={true}
                // showSearch={true}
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
          </Collapse>
        </Card>
        <Card className="mt-1 me-5 mb-1 ms-3">
          <Card.Header
            className="cardHeader d-flex justify-content-between align-items-center"
            style={{ maxHeight: "45px" }}
            onClick={toggleLeaveCancellationSection}
          >
            <div className="cardHeading">Approve/Reject Leave Cancellation</div>
            <FontAwesomeIcon
              icon={
                isLeaveCancellationSectionCollapsed
                  ? faChevronDown
                  : faChevronUp
              }
              size="lg"
              style={{ cursor: "pointer" }}
            />
          </Card.Header>
          <Collapse in={!isLeaveCancellationSectionCollapsed}>
            <Card.Body>
            <AgGrid
                height={window.innerHeight - 305}
                rows={cancellationRowData}
                columns={cancellationColumnDefs}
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
                getSelectedRows={handleSelectedLeaveCancellationRows}
              />
              <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
                <div className="leaveButton">
                  <Button
                    class="approvalLeaveButton"
                    // disabled={selectedRows.length === 0}
                    onClick={ApproveLeaveCancellation}
                  >
                    Approve
                  </Button>
                  &emsp;
                  <Button
                    class="rejectLeaveButton"
                    // disabled={selectedRows.length === 0}
                    onClick={RejectLeaveCancellation}
                  >
                    Reject
                  </Button>
                  &emsp;
                </div>
              </Row>
            </Card.Body>
          </Collapse>
        </Card>
        <Card className="mt-1 me-5 mb-3 ms-3">
          <Card.Header
            className="cardHeader d-flex justify-content-between align-items-center"
            style={{ maxHeight: "45px" }}
            onClick={toggleShiftSwapSection}
          >
            <div className="cardHeading">Approve/Reject Shift Swap</div>
            <FontAwesomeIcon
              icon={isShiftSwapSectionCollapsed ? faChevronDown : faChevronUp}
              size="lg"
              style={{ cursor: "pointer" }}
            />
          </Card.Header>
          <Collapse in={!isShiftSwapSectionCollapsed}>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 305}
                rows={shiftSwapData}
                columns={shiftSwapColumn}
                rowHeight={35}
                headerHeight={40}
                pagination={true}
                // pageSize={5}
                // showPageSize={true}
                // showSearch={true}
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
          </Collapse>
        </Card>
      </Card>
    </div>
  );
}

export default Delegate;
