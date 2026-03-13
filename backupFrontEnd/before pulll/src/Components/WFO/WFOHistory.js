import React, { useEffect, useRef, useState } from "react";
import END_POINT from "../../END_POINT";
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
import * as XLSX from 'xlsx';
import axios from "axios";
import { apiGet } from "../Util/Api";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import NotifyUser from "../Notifications/NotifyUser";
import { useForm } from "react-hook-form";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";

function WorkFromOfficeHistory() {
  const [rowData, setRowData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fromDate, setFromDate] = useState();
  const [toDate, setToDate] = useState();
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [filteredRowData, setFilteredRowData] = useState([]);
  const [errorFields, setErrorFields] = useState({});
  const [error, setError] = useState(false);
  const [filterFlag, setFilterFlag] = useState(false);
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
    useState(true);
  const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);
  const [wfoId, setWfoId] = useState();

  const { handleSubmit } = useForm({});
  const gridRef = useRef(null);

  const columnDefs = [
    {
      headerName: appLables.applyWfo.tableHeader.fromDate,
      field: "fromDate",
      colId: "fromDate",
    },
    {
      headerName: appLables.applyWfo.tableHeader.toDate,
      field: "toDate",
      colId: "toDate",
    },
    {
      headerName: appLables.applyWfo.tableHeader.location,
      field: "officeCityName",
      colId: "officeCityName"
    },
    {
      headerName: appLables.applyWfo.tableHeader.office,
      field: "officeBuildingName",
      colId: "officeBuildingName",
    },
    {
      headerName: appLables.generic.labels.status,
      field: "wfoStatus",
      colId: "wfoStatus",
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
                //setStatusDetails(params.data.workFromOfficeStatusFlux);
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    setIsLoading(true);
    const getApprovarDetails = async () => {
      if (statusDetailsModal) {
        if (wfoId !== undefined) {
          try {
            const response = await apiGet(
              `${END_POINT.ltsWFOURL}/api/work-from-office/get-work-from-office-status-with-approver/${wfoId}`
            );
            if (response.data != null) {
              setStatusDetails(response.data);
            }
          } catch (error) {
            console.error(error);
          }
        }
      };
    }
    setIsLoading(false);
    getApprovarDetails();
  }, [statusDetailsModal]);

  useEffect(() => {
    setIsLoading(true);
    const getAllWFORequests = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsWFOURL
          }/api/work-from-office/get-work-from-office-history/${localStorage.getItem(
            "empCode"
          )}`
        );
        if (response.data != null) {
          setRowData(response.data);
        }
      } catch (error) {
        console.error(error);
      }
      setIsLoading(false);
    };
    getAllWFORequests();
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
      setToDateDisplay("");
      setShowCalendarIconFromDate(true);
      setShowCalendarIconToDate(true);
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

  const getFilteredLeaveHistoryDetails = async () => {
    if (validateForm()) {
      const data = {
        fromDate: fromDate,
        toDate: toDate,
      };
      setIsLoading(true);
      try {
        const response = await axios.post(
          `${END_POINT.ltsWFOURL
          }/api/work-from-office/get-filtered-work-from-office/${localStorage.getItem(
            "empCode"
          )}`,
          data
        );
        setFilterFlag(true);
        if (response.data.data && response.data.data.length > 0) {
          setFilteredRowData(response.data.data);
          setIsLoading(false);
        } else {
          setFilteredRowData(response.data.data);
          NotifyUser(appLables.generic.labels.warn, "No matching records");
        }
      } catch (error) {
        console.log(error);
      }

      setIsLoading(false);
    }
  };

  const validateForm = (e) => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};
    if (fromDateDisplay === "" || toDateDisplay === "" || fromDateDisplay === null || toDateDisplay === null) {
      NotifyUser(appLables.generic.labels.error, "Please fill mandatory fields");
      setFilteredRowData(rowData);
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

  const handleExportToExcel = () => {
    const columnKeys = ["fromDate", "toDate", "officeCityName", "officeBuildingName", "wfoStatus"];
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
      XLSX.writeFile(wb, 'work-from-office-history.xlsx');
    }
  };

  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.wfoHistory.headings.wfoHistory}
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
                          <label>{appLables.generic.labels.fromDate}:<span className="classification_star">*</span></label>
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
                          <label>{appLables.generic.labels.toDate}:<span className="classification_star">*</span></label>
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
                      {appLables.wfoHistory.headings.wfoHistory}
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
                      height={window.innerHeight - 364}
                      rows={!filterFlag ? rowData : filteredRowData}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      pagination={true}
                      pageSize={5}
                      showPageSize={true}
                      showSearch={true}
                      defaultColDef={{
                        cellStyle: { wordBreak: "break-word" },
                        resizable: true,
                        flex: 1,
                        minWidth: 100,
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
                    <td>Level {item.approverLevel}</td>
                    <td>{item.approvedDate}</td>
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
            <text>No Approver Assigned!</text>
          )}
        </ModalBody>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default WorkFromOfficeHistory;
