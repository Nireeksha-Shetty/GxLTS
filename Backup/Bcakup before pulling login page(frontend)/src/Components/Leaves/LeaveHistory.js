import React, { useEffect, useState } from "react";
import END_POINT from "../../END_POINT";
import { Card, Col, Form, Modal, ModalBody, ModalHeader, Row, Table } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import NotifyUser from "../Notifications/NotifyUser";
import { useForm } from "react-hook-form";
import ReactDatePicker from "react-datepicker";
import { faL } from "@fortawesome/free-solid-svg-icons";

function LeaveHistory() {
  const [rowData, setRowData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [leaveTypeList, setLeaveTypeList] = useState([]);
  const [leaveType, setleaveType] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [filteredRowData, setFilteredRowData] = useState([]);
  const [errorFields, setErrorFields] = useState({});
  const [error, setError] = useState(false);
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [filterFlag, setFilterFlag] = useState(false);

  const { handleSubmit } = useForm({});

  const columnDefs = [
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveSubCategory",
      tooltipField: "leaveType.leaveSubCategory",
    },
    {
      headerName: appLables.applyLeaves.labels.appliedDate,
      field: "appliedDate",
      tooltipField: "appliedDate",
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      tooltipField: "fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
      tooltipField: "toDate",
    },
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",
      tooltipField: "noOfDays",
    },
    {
      headerName: appLables.generic.labels.leaveDesc,
      field: "leaveDesc",
      tooltipField: "leaveDesc",
    },
    {
      headerName: "View Approvers",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-info"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                setStatusDetails(params.data.leaveStatusFlux)
                setStatusDetailsModal(true);
                
                // setCategoryDeleteData(params.data);
                // setCategoryConfirmationModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-all-leave-of-user1/${localStorage.getItem(
            "LoggedInUser"
          )}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((response) => {
          console.log(response.data.data);
          setRowData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    getAllLeaveOfEmployee();
  }, []);

  useEffect(() => {
    const getLeaveTypeOptionList = async (categoryId) => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-sub-category`)
        .then((response) => {
          console.log(response.data.data);
          setLeaveTypeList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getLeaveTypeOptionList();
  }, []);

  const getLeaveTypeOptionList = () => {
    let optionsSource = [];
    leaveTypeList.map((leave) =>
      optionsSource.push({
        key: leave.id,
        value: leave.id,
        text: leave.leaveSubCategory,
      })
    );
    return optionsSource;
  };

  const leaveTypeHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, leaveType: false });
      setleaveType(data.value);
      const element = document.getElementById("fromDateDisplay");
      element.classList.remove("error-border");
    } else {
      setleaveType("");
    }
  };

  const handleFromDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, fromDateDisplay: false });
      const element = document.getElementById("leaveType");
      element.classList.remove("error-border");
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0");
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setFromDate(formattedDate);
    } else {
      setFromDate("");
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
    } else {
      setToDate("");
    }
    setToDateDisplay(date);
  };

  const validateForm = (e) => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};
    if (fromDateDisplay === "" && leaveType === "") {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill either Leave Sub Category or From Date field"
      );
      if (fromDateDisplay === "") {
        errorFields.fromDateDisplay = true;
      }
      if (leaveType === "") {
        errorFields.leaveType = true;
      }
      isValid = false;
    }

    if (isValid) {
      const yearPattern = /^(202[4-9]|[2-9]\d{3})$/;
      const isFromDateYearValid = yearPattern.test(
        new Date(fromDateDisplay).getFullYear().toString()
      );
      const isToDateYearValid = yearPattern.test(
        new Date(toDateDisplay).getFullYear().toString()
      );

      if (!isFromDateYearValid && fromDateDisplay) {
        NotifyUser(appLables.generic.labels.error, "Please enter valid date");
        errorFields.fromDateDisplay = true;
        isValid = false;
      }
      if (!isToDateYearValid && toDateDisplay) {
        NotifyUser(appLables.generic.labels.error, "Please enter valid date");
        errorFields.toDateDisplay = true;
        isValid = false;
      }

      if (isValid && fromDateDisplay) {
        if (toDateDisplay && fromDateDisplay > toDateDisplay) {
          errorFields.toDateDisplay = true;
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
    setleaveType("");
    setFromDateDisplay("");
    setToDateDisplay("");
    setFromDate("");
    setToDate("");
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
    setErrorFields({
      leaveType: false,
      fromDateDisplay: false,
      toDateDisplay: false,
    });
    const fields = ["leaveType", "fromDateDisplay", "toDate"];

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
        leaveId: leaveType,
        fromDate: fromDate,
        toDate: toDate,
      };
      console.log(data, 261);
      try {
        setIsLoading(true);
        const response = await axios.post(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-filtered-leave-of-user/${localStorage.getItem(
            "LoggedInUser"
          )}`,
          data
        );

        console.log(response.data.data);

        if (response.data.data && response.data.data.length > 0) {
          setFilterFlag(true);

          setFilteredRowData(response.data.data);
          setIsLoading(false);
        } else {
          NotifyUser(appLables.generic.labels.warn, "No matching leaves");
        }
      } catch (error) {
        console.log(error);
      }

      setIsLoading(false);
    }
  };

  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.leavesHistory.headings.leavesHistory}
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
                        <Col md={5}>
                          <label>{appLables.generic.labels.leaveType}:</label>
                        </Col>
                        <Col md={6}>
                          <SearchableDropDown
                            name="leaveType"
                            id="leaveType"
                            value={leaveType}
                            options={getLeaveTypeOptionList()}
                            onChange={leaveTypeHandler}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Col md={4}>
                      <Row>
                        <Col md={4}>
                          <label>{appLables.generic.labels.fromDate}:</label>
                        </Col>
                        <Col md={6}>
                          <ReactDatePicker
                            id="fromDateDisplay"
                            selected={fromDateDisplay}
                            onChange={handleFromDateChange}
                            className="custom-datepicker"
                            placeholderText="dd/mm/yyyy"
                            autoComplete="off"
                            isClearable={fromDateDisplay ? true : false}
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
                          <ReactDatePicker
                            id="toDateDisplay"
                            selected={toDateDisplay}
                            onChange={handleToDateChange}
                            className="custom-datepicker"
                            placeholderText={"dd/mm/yyyy"}
                            autoComplete="off"
                            minDate={new Date(fromDateDisplay)}
                            isClearable={toDateDisplay ? true : false}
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
                      {appLables.leavesHistory.headings.leavesHistory}
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 350}
                      rows={!filterFlag ? rowData : filteredRowData}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      pagination={true}
                      pageSize={5}
                      showPageSize={true}
                      showSearch={true}
                      defaultColDef={{
                        //   filter: true,
                        // sortable: true,
                        cellStyle: { wordBreak: "break-word" },
                        resizable: true,
                        flex: 1,
                        minWidth: 100,
                        // wrapText: true,
                      }}
                    />
                  </Card.Body>
                </Card>
                <Row className="mb-2" style={{ textAlign: "right" }}>
                  <div className="registerCompOffButton">
                    <button class="compoffApplyButton" onClick={() => {}}>
                      {appLables.generic.buttons.exportToExcel}
                    </button>
                    &emsp;
                  </div>
                </Row>
              </div>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
      <Modal
        show={statusDetailsModal}
        onHide={() => {
          setStatusDetailsModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Approver Details</ModalHeader>
        <ModalBody
          className="p-3"
          style={{ maxHeight: "20rem", overflowY: "auto" }}
        >
          {statusDetails.length !== 0 ? (
            <Table className="mt-2" striped bordered>
              <tbody>
                <tr>
                  <th>Approver Name</th>
                  <th>Status</th>
                  <th>Approver Comment</th>
                </tr>
                {statusDetails.map((item) => (
                  <tr>
                    <td>{item.approverName}</td>
                    <td>{item.status}</td>
                    <td>{item.approverComment}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <text>No approver assigned!</text>
          )}
        </ModalBody>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default LeaveHistory;
