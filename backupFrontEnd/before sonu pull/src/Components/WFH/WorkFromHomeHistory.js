import React, { useState, useEffect } from "react";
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
  const [wfoId, setWfoId] = useState();

  const columnDefs = [
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate"
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate"
    },
    // {
    //   headerName: appLables.generic.labels.status,
    //   field: "status.statusName",
    // },
   /*  {
      headerName: appLables.wfhHistory.tableHeader.reasonForWFH,
      field: "reason",
    }, */
    {
      headerName: appLables.wfhHistory.tableHeader.reasonForWFH,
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
    // {
    //   headerName: appLables.wfhHistory.tableHeader.workAccomplished,
    //   field: "workAccomplished",
    // },
    {
      headerName: appLables.wfhHistory.tableHeader.workAccomplished,
      cellRenderer: (params) => {
        const work = params.data.workAccomplished;

        const workAccomplished =
          work && work.length > 20
            ? `${work.substring(0, 20)}...`
            : work;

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
    // {
    //   headerName: appLables.cancelWFH.tableHeader.approvalManager,
    //   field: "approverName",
    // },
    {
      headerName: appLables.generic.labels.status,
      field: "wfhStatus"
    },
    {
      headerName: "View Approvers",
      cellRenderer: (params) => {
        return (
          <div style={{ display: "grid", placeItems: "center", height: "100%" }}>
          <i
            class="fa fa-info-circle"
              style={{ cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                setWfoId(params.data.id);
              //  setStatusDetails(params.data.workFromHomeStatusFlux);
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
    // {
    //   headerName: appLables.generic.labels.managerComments,
    //   field: "managerComments",
    // },
  ];

  useEffect(() => {
    setIsLoading(true);
    const getApprovarDetails = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsWFHURL
          }/work-from-home/get-work-from-home-status-with-approver/${wfoId}`
        );
        if (response.data != null) {
          setStatusDetails(response.data);
        }
      } catch (error) {
        console.error(error);
      }
      setIsLoading(false);
    };
    getApprovarDetails();
  }, [statusDetailsModal]);

  useEffect(() => {
    const getAllWFHRequests = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsWFHURL
          }/work-from-home/get-all-work-from-home-history/${localStorage.getItem(
            "empCode"
          )}`
        );
        const data = await response;
        setRowData(data.data);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setIsLoading(false);
      }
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
    if (fromDateDisplay === "" || toDateDisplay === "" || fromDateDisplay===null|| toDateDisplay=== null) {
      NotifyUser(appLables.generic.labels.error, "Please select From Date and To Date field");
      if (fromDateDisplay === "" || fromDateDisplay===null) {
        errorFields.fromDateDisplay = true;
      }
      if(toDateDisplay === "" || toDateDisplay=== null){
        errorFields.toDateDisplay =true;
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
        NotifyUser(appLables.generic.labels.error, "Please enter valid date");
        errorFields.fromDate = true;
        isValid = false;
      }
      if (!isToDateYearValid && toDate) {
        NotifyUser(appLables.generic.labels.error, "Please enter valid date");
        errorFields.toDate = true;
        isValid = false;
      }

      if (isValid && fromDate) {
        if (toDate && fromDate > toDate) {
          errorFields.toDate = true;
          NotifyUser(
            appLables.generic.labels.error,
            "ToDate should be greater than or equal to FromDate"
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
          `${END_POINT.ltsWFHURL
          }/work-from-home/get-filtered-work-from-home-of-user/${localStorage.getItem(
            "empCode"
          )}`,
          data
        );

        console.log(response.data.data);

        if (response.data.data && response.data.data.length > 0) {
          setFilterFlag(true);
          setFilteredRowData(response.data.data);
          // resetForm();
        } else {
          NotifyUser(appLables.generic.labels.warn, "No Matching Work From Home");
          // resetForm();
        }
      } catch (error) {
        console.log(error);
      }

      setIsLoading(false);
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
                          <label>{appLables.generic.labels.fromDate}:</label>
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
                          <label>{appLables.generic.labels.toDate}:</label>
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
                        onClick={() => { }}
                      >
                        {appLables.generic.buttons.exportToExcel}
                      </button>
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 359}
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
        <ModalBody
          className="p-3"
        >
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
                    <td>{item.approvedDate}</td>  <td> <p style={{
                      maxHeight: "6rem",
                      overflowY: "auto",
                      whiteSpace: "pre-wrap",
                      wordWrap: "break-word",
                    }}
                    >
                      {item.approverComment}
                    </p></td>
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
