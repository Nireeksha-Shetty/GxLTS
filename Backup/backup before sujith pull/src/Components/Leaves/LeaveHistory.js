import React, { useEffect, useRef, useState } from "react";
import END_POINT from "../../END_POINT";
import { Card, Col, Form, Modal, ModalBody, ModalHeader, Row, Table } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import * as XLSX from 'xlsx';
import axios from "axios";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import NotifyUser from "../Notifications/NotifyUser";
import { useForm } from "react-hook-form";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";

function LeaveHistory() {
  const [rowData, setRowData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [leaveTypeList, setLeaveTypeList] = useState([]);
  const [leaveType, setleaveType] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [errorFields, setErrorFields] = useState({});
  const [error, setError] = useState(false);
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [descriptionDetailsModal, setDescriptionDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [descriptionDetails, setDescriptionDetails] = useState("");
  const [heading, setHeading] = useState("");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
    useState(true);
  const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);
  const [isLoad, setIsLoad] = useState(false);
  const gridRef = useRef(null);

  const { handleSubmit } = useForm({});

  const columnDefs = [
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveSubCategory",
      colId: "leaveSubCategory"
      // tooltipField: "leaveType.leaveSubCategory",
    },
    {
      headerName: appLables.applyLeaves.labels.appliedDate,
      field: "appliedDate",
      colId: "appliedDate"
      // tooltipField: "appliedDate",
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      colId: "fromDate"
      // tooltipField: "fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
      colId: "toDate"
      // tooltipField: "toDate",
    },
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",
      colId: "noOfDays"
      // tooltipField: "noOfDays",
    },
  
    {
      headerName: appLables.generic.labels.empComment,
      colId: "userComment",
      cellRenderer: (params) => {
        const empComment = params.data.userComment
        const displayEmpComment = empComment && empComment.length > 10
          ? `${empComment.substring(0, 10)}...`
          : empComment;

        const empCommentDetailsModal = () => {
          if (empComment && empComment.length > 10) {
            setDescriptionDetails(empComment);
            setHeading("Employee Comment")
            setDescriptionDetailsModal(true);
          } else {
            // console.log("No modal needed. Displaying full text:", empComment);
          }
        };

        const handleEmpCommentClick = () => {
          empCommentDetailsModal();
        };

        return (
          <div>
            <div onClick={handleEmpCommentClick} style={{ cursor: 'pointer' }}>
              {displayEmpComment}
            </div>
          </div>
        );
      },
    },
    {
      headerName: appLables.generic.labels.leaveDesc,
      colId: "leaveDesc",
      cellRenderer: (params) => {
        const leaveDesc = params.data.leaveDesc;
        const displayDescription = leaveDesc && leaveDesc.length > 10 ? `${leaveDesc.substring(0, 10)}...` : leaveDesc;

        const descriptionDetailsModal = () => {
          if (leaveDesc && leaveDesc.length > 10) {
            setDescriptionDetails(leaveDesc);
            setDescriptionDetailsModal(true);
            setHeading("Leave Description")

          } else {
            // console.log("No modal needed. Displaying full text:", leaveDesc);
          }
        };

        const handleClick = () => {
          descriptionDetailsModal();
        };

        return (
          <div>
            <div onClick={handleClick} style={{ cursor: 'pointer' }}>
              {displayDescription}
            </div>
          </div>
        );
      },
    },
    {
      headerName: appLables.generic.labels.status,
      field: "leaveStatus",
      colId: "leaveStatus"
      // tooltipField: "leaveStatus",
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
                getLeaveStatus(params.data.id)
                // setStatusDetails(params.data.leaveStatusFlux)
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const getLeaveStatus = async (id) => {
    setIsLoading(true);
    await axios
      .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-status-by-leave-id/${id}`)
      .then((response) => {
        setStatusDetails(response.data.data);
        setIsLoading(false);
      })
      .catch((error) => console.log(error));
      setIsLoading(false);
  };

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsLeaveURL
          }/leave/get-all-leave-of-user/${localStorage.getItem("empCode")}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((response) => {
          setRowData(response.data.data);
          setIsLoading(false);

        })
        .catch((error) => console.log(error));
    };
    setIsLoading(false);
    getAllLeaveOfEmployee();
  }, [isLoad]);

  useEffect(() => {
    const getLeaveTypeOptionList = async (categoryId) => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-sub-category`)
        .then((response) => {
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
      setIsDatePickerOpen(false);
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
      setIsDatePickerOpen(false);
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
    if ((fromDateDisplay === "" || fromDateDisplay === null) && (leaveType === "" || leaveType === null)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill either Leave Sub Category or From Date field"
      );
      if (fromDateDisplay === "" || fromDateDisplay === null) {
        errorFields.fromDateDisplay = true;
      }
      if (leaveType === "" || leaveType === null) {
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
            "To date should be greater than or equal to from date"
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
    // setFilterFlag(false);
    setIsLoad(!isLoad);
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
      try {
        setIsLoading(true);
        const response = await axios.post(
          `${END_POINT.ltsLeaveURL
          }/leave/get-filtered-leave-of-user/${localStorage.getItem(
            "empCode"
          )}`,
          data
        );
        if (response.data.data && response.data.data.length > 0) {
          setRowData(response.data.data);
          setIsLoading(false);
        } else {
          setRowData([]);
          NotifyUser(appLables.generic.labels.warn, "No matching leaves");
        }
      } catch (error) {
        console.log(error);
      }
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (fromDateDisplay === "") {
      setShowCalendarIconFromDate(true)
    }
    if (toDateDisplay === "") {
      setShowCalendarIconToDate(true)
    }

  }, [fromDateDisplay, toDateDisplay])

  const handleExportToExcel = () => {
    const columnKeys = ["leaveSubCategory", "appliedDate", "fromDate", "toDate", "noOfDays", "userComment", "leaveDesc", "leaveStatus"];
    if (gridRef.current.gridApi) {
      const rowData = [];
      gridRef.current.gridApi.forEachNode(node => {
        const row = {};
        columnKeys.forEach(colId => {
          const colDef = gridRef.current.gridApi.getColumnDef(colId);
          const headerName = colDef.headerName;
          row[headerName] = node.data[colDef.colId];
        });
        rowData.push(row);
      });
      const ws = XLSX.utils.json_to_sheet(rowData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      XLSX.writeFile(wb, 'leaves-history.xlsx');
    }
  };

  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.leavesHistory.headings.leaves}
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
                    <Col md={3}>
                      <Row>
                        <Col md={4}>
                          <label>{appLables.generic.labels.fromDate}:</label>
                        </Col>
                        <Col md={7}>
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
                    <Col md={3}>
                      <Row>
                        <Col md={4}>
                          <label>{appLables.generic.labels.toDate}:</label>
                        </Col>
                        <Col md={7}>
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
                      <div className="registerCompOffButton" style={{ textAlign: "right" }}>
                        <button class="compoffApplyButton" type="submit" >
                          {appLables.generic.labels.search}
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton"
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
                      <button
                        class="compoffApplyButton"
                        style={{ float: "right", marginTop: "2px" }}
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
                      rows={rowData}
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
                    <td>{item.status}</td>
                    <td>Level {item.approverLevel}</td>
                    <td>{item.modifiedDate}</td>
                    <td> <p style={{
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
            <text>No approver assigned!</text>
          )}
        </ModalBody>
      </Modal>
      <Modal
        show={descriptionDetailsModal}
        onHide={() => {
          setDescriptionDetailsModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>{heading}</ModalHeader>
        <ModalBody
          style={{ height: "100px", overflowY: "auto", marginBottom: "18px" }}>
          <span>{descriptionDetails}</span>
        </ModalBody>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default LeaveHistory;
