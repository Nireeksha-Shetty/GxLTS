import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  Col,
  Form,
  Row,
  Modal,
  ModalBody,
  ModalHeader,
  Table,
} from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import * as XLSX from "xlsx";
import axios from "axios";
import { appLables } from "../../LabelConfig";
import END_POINT from "../../END_POINT";
import { apiGet } from "../Util/Api";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notifications/NotifyUser";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";
import Spinner from "../Spinner/Spinner";

function WorkFromHomeHistory() {
  const [rowData, setRowData] = useState([]);
  const [wfhHistory, setWfhHistory] = useState([]);
  const { handleSubmit } = useForm({});
  const [isLoading, setIsLoading] = useState(true);
  const [fromDate, setFromDate] = useState();
  const [toDate, setToDate] = useState();
  const [filteredRowData, setFilteredRowData] = useState([]);
  const [errorFields, setErrorFields] = useState({});
  const [error, setError] = useState(false);
  const [filterFlag, setFilterFlag] = useState(false);
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
    useState(true);
  const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);
  const [workAccomplishedDetails, setWorkAccomplishedDetails] = useState("");
  const [workAccomplishedModal, setWorkAccomplishedModal] = useState(false);
  const [reasonDetails, setReasonDetails] = useState("");
  const [reasonModal, setReasonModal] = useState(false);
  const gridRef = useRef(null);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      colId: "fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
      colId: "toDate",
    },
    {
      headerName: appLables.wfhHistory.tableHeader.reasonForWFH,
      colId: "reason",
      valueGetter: (params) => params.data.reason,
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
    {
      headerName: appLables.wfhHistory.tableHeader.workAccomplished,
      colId: "workAccomplished",
      valueGetter: (params) => params.data.workAccomplished,
      cellRenderer: (params) => {
        const work = params.data.workAccomplished;
        const workAccomplished =
          work && work.length > 20 ? `${work.substring(0, 20)}...` : work;
        const workAccomplishedModal = () => {
          if (work && work.length > 20) {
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
      headerName: appLables.generic.labels.status,
      field: "wfhStatus",
      colId: "wfhStatus",
    },
    {
      headerName: "View Approvers",
      cellRenderer: (params) => {
        return (
          <div
            style={{ display: "grid", placeItems: "center", height: "100%" }}
          >
            <i
              class="fa fa-info-circle"
              style={{ cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                getApprovarDetails(params.data.id);
                //  setStatusDetails(params.data.workFromHomeStatusFlux);
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const getApprovarDetails = async (id) => {
    setIsLoading(true);
    try {
      const response = await apiGet(
        `${END_POINT.ltsWFHURL}/work-from-home/get-work-from-home-status-with-approver/${id}`
      );
      if (response.data != null) {
        setStatusDetails(response.data);
      }
    } catch (error) {
      console.error(error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    const getAllWFHRequests = async () => {
      setIsLoading(true);
      try {
        const response = await apiGet(
          `${
            END_POINT.ltsWFHURL
          }/work-from-home/get-all-work-from-home-history/${localStorage.getItem(
            "empCode"
          )}`
        );
        const data = await response;
        setRowData(data.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
      setIsLoading(false);
    };
    getAllWFHRequests();
  }, []);

  const handleFromDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, fromDateDisplay: false });
      const element = document.getElementById("fromDateDisplay");
      element.classList.remove("error-border");
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0");
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setFromDate(formattedDate);
      setShowCalendarIconFromDate(false);
    } else {
      setFromDate("");
      setShowCalendarIconFromDate(true);
    }
    setFromDateDisplay(date);
  };

  const handleToDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, toDateDisplay: false });
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0");
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setToDate(formattedDate);
      setShowCalendarIconToDate(false);
    } else {
      setToDate("");
      setShowCalendarIconToDate(true);
    }
    setToDateDisplay(date);
  };

  const validateForm = (e) => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};
    if (
      fromDateDisplay === "" ||
      toDateDisplay === "" ||
      fromDateDisplay === null ||
      toDateDisplay === null
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (fromDateDisplay === "" || fromDateDisplay === null) {
        errorFields.fromDateDisplay = true;
      }
      if (toDateDisplay === "" || toDateDisplay === null) {
        errorFields.toDateDisplay = true;
      }
      isValid = false;
    }
    if (isValid) {
      const yearPattern = /^(202[4-9]|[2-9]\d{3})$/;
      const isFromDateYearValid = yearPattern.test(
        new Date(fromDate).getFullYear().toString()
      );
      const isToDateYearValid = yearPattern.test(
        new Date(toDate).getFullYear().toString()
      );
      if (!isFromDateYearValid && fromDate) {
        NotifyUser(appLables.generic.labels.error, "Please Enter Valid Date");
        errorFields.fromDate = true;
        isValid = false;
      }
      if (!isToDateYearValid && toDate) {
        NotifyUser(appLables.generic.labels.error, "Please Enter Valid Date");
        errorFields.toDate = true;
        isValid = false;
      }
      if (isValid && fromDate) {
        if (toDate && fromDate > toDate) {
          errorFields.toDate = true;
          NotifyUser(
            appLables.generic.labels.error,
            "To Date should be greater than or equal to From Date"
          );
          isValid = false;
        }
      }
    }
    setError(hasError);
    Object.keys(errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        if (errorFields[fieldName]) {
          element.classList.add("error-border");
        } else {
          element.classList.remove("error-border");
        }
      }
    });

    return isValid;
  };
  const resetForm = (e) => {
    setFilterFlag(false);
    setFromDate("");
    setToDate("");
    setFromDateDisplay("");
    setToDateDisplay("");
    resetFormErrors();
  };
  const resetFormErrors = (e) => {
    setErrorFields({
      fromDateDisplay: false,
      toDateDisplay: false,
    });
    const fields = ["fromDateDisplay", "toDateDisplay"];
    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };
  const getFilteredLeaveHistoryDetails = async () => {
    if (validateForm()) {
      const data = {
        fromDate: fromDate,
        toDate: toDate,
      };
      try {
        const response = await axios.post(
          `${
            END_POINT.ltsWFHURL
          }/work-from-home/get-filtered-work-from-home-of-user/${localStorage.getItem(
            "empCode"
          )}`,
          data
        );
        if (response.data.data && response.data.data.length > 0) {
          setFilterFlag(true);
          setFilteredRowData(response.data.data);
          setIsLoading(false);
          // resetForm();
        } else { 
          setFilteredRowData(response.data.data);
          NotifyUser(
            appLables.generic.labels.warn,
            "No Matching Work From Home"
          );  
          setRowData([]);
        }
      } catch (error) {
        console.log(error);
      }
      setIsLoading(false);
    }
  };
  console.log("rowData:", rowData);
console.log("filteredRowData:", filteredRowData);

  const handleExportToExcel = () => {
    const columnKeys = [
      "fromDate",
      "toDate",
      "reason",
      "workAccomplished",
      "wfhStatus",
    ];
    if (gridRef.current.gridApi) {
      const rowData = [];
      gridRef.current.gridApi.forEachNode((node) => {
        const row = {};
        columnKeys.forEach((colId) => {
          const colDef = gridRef.current.gridApi.getColumnDef(colId);
          const headerName = colDef.headerName;
          row[headerName] = node.data[colDef.colId];
        });
        rowData.push(row);
      });
      const ws = XLSX.utils.json_to_sheet(rowData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      XLSX.writeFile(wb, "work-from-home-history.xlsx");
    }
  };

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.wfhHistory.headings.wfhHistory}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
              onSubmit={handleSubmit(getFilteredLeaveHistoryDetails)}
              noValidate
            >
              <div className="registerCompOffFormContainer">
                <div className="registerCompOffFormContent">
                  <Row className="mb-3">
                    <Col md={4}>
                      <Row>
                        <Col md={4}>
                          <label>
                            {appLables.generic.labels.fromDate}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={6}>
                          <CustomReactDatePicker
                            id="fromDateDisplay"
                            selected={fromDateDisplay}
                            onChange={handleFromDateChange}
                            className="custom-datepicker"
                            isClearable={fromDateDisplay ? true : false}
                            autoComplete="off"
                            showCalendarIcon={showCalendarIconFromDate}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Col md={4}>
                      <Row>
                        <Col md={4}>
                          <label>
                            {appLables.generic.labels.toDate}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={6}>
                          <CustomReactDatePicker
                            id="toDateDisplay"
                            selected={toDateDisplay}
                            onChange={handleToDateChange}
                            className="custom-datepicker"
                            isClearable={toDateDisplay ? true : false}
                            autoComplete="off"
                            minDate={new Date(fromDateDisplay)}
                            showCalendarIcon={showCalendarIconToDate}
                          />
                        </Col>
                      </Row>
                    </Col>
                  </Row>
                  <Row className="mb-2" style={{ textAlign: "right" }}>
                    <Col>
                      <div className="registerCompOffButton">
                        <button class="compoffApplyButton" type="submit">
                          {appLables.generic.labels.search}
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="reset"
                          onClick={() => {
                            resetForm();
                          }}
                        >
                          {appLables.generic.buttons.reset}
                        </button>
                        &emsp;
                      </div>
                    </Col>
                  </Row>
                </div>
              </div>
              <hr className="horizontalLine" />
              <div className="compOffRegisteredTable">
                <Card className="mb-2">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">
                      {appLables.resourceWfhHistory.headings.resourceWfhHistory}
                      <button
                        class="compoffApplyButton"
                        style={{ float: "right", marginTop: "0px" }}
                        type="button"
                        onClick={handleExportToExcel}
                      >
                        {appLables.generic.buttons.exportToExcel}
                      </button>
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      ref={gridRef}
                      height={247}
                      rows={!filterFlag ? rowData : filteredRowData}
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
                    />
                  </Card.Body>
                </Card>
              </div>
            </Form>
          </Card.Text>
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
                    <td>{item.statusName}</td>
                    <td>Level {item.approvedLevel}</td>
                    <td>{item.approvedDate}</td>{" "}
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
            <text>No Approver Assigned!</text>
          )}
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
      <Spinner loading={isLoading} />
    </div>
  );
}

export default WorkFromHomeHistory;
