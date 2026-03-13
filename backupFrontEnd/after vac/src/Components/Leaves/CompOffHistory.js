import React, { useEffect, useRef, useState } from "react";
import END_POINT from "../../END_POINT";
import {
  Card,
  Col,
  Form,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
  Table,
} from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import * as XLSX from 'xlsx';
import axios from "axios";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import NotifyUser from "../Notifications/NotifyUser";
import { useForm } from "react-hook-form";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";
import { apiGet } from "../Util/Api";

function CompOffHistory() {
  const [rowData, setRowData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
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
      headerName: appLables.applyCompOff.tableHeader.registeredOn,
      field: "registeredOn",
      colId: "registeredOn",
    },
    {
      headerName: appLables.applyCompOff.tableHeader.workedHours,
      field: "workedHours",
      colId: "workedHours",
    },
    {
      headerName: appLables.applyCompOff.tableHeader.workedOn,
      field: "workedOn",
      colId: "workedOn",
    },
    {
      headerName: appLables.applyCompOff.tableHeader.description,
      colId: "compOffDescription",
      cellRenderer: (params) => {
        const compOffDesc = params.data.compOffDescription;

        const displayDescription =
          compOffDesc && compOffDesc.length > 10
            ? `${compOffDesc.substring(0, 10)}...`
            : compOffDesc;

        const descriptionDetailsModal = () => {
          if (compOffDesc && compOffDesc.length > 10) {
            setDescriptionDetails(compOffDesc);
            setDescriptionDetailsModal(true);
            setHeading("Comp-Off Description");
          } else {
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
      headerName: appLables.generic.labels.status,
      field: "compOffStatus",
      colId: "compOffStatus",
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
                getCompOffStatus(params.data.id);
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const getCompOffStatus = async (id) => {
    setIsLoading(true);
    await axios
      .get(`${END_POINT.ltsLeaveURL}/leave/get-all-approver-status-by-id/${id}`)
      .then((response) => {
        setStatusDetails(response.data.data);
        setIsLoading(false);
      })
      .catch((error) => console.log(error));
    setIsLoading(false);
  };

  useEffect(() => {
    setIsLoading(true);
    const getAllCompOffRequests = async () => {
      try {
        const response = await apiGet(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-all-comp-off-of-user/${localStorage.getItem("empCode")}`
        );
        if (response.data != null) {
          setRowData(response.data);
          setIsLoading(false);
        }
      } catch (error) {
        console.error(error);
      }
      setIsLoading(false);
    };
    getAllCompOffRequests();
  }, [isLoad]);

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
    if (fromDateDisplay === "" || toDateDisplay=== "" || fromDateDisplay===null || toDateDisplay===null ) {
      NotifyUser(appLables.generic.labels.error, "Please fill all the mandatory fields");
      if (fromDateDisplay === "" || fromDateDisplay===null) {
        errorFields.fromDateDisplay = true;
      }
      
      isValid = false;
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
    setIsLoad(!isLoad);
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

  const getFilteredCompOffHistoryDetails = async () => {
    if (validateForm()) {
      const data = {
        fromDate: fromDate,
        toDate: toDate,
      };
      setIsLoading(true);
      try {
        const response = await axios.post(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-filtered-comp-off/${localStorage.getItem("empCode")}`,
          data
        );
        if (response.data.data && response.data.data.length > 0) {
          setRowData(response.data.data);
          setIsLoading(false);
        } else {
          setRowData([]);
          NotifyUser(appLables.generic.labels.warn, "No matching records");
        }
      } catch (error) {
        console.log(error);
      }

      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (fromDateDisplay === "") {
      setShowCalendarIconFromDate(true);
    }
    if (toDateDisplay === "") {
      setShowCalendarIconToDate(true);
    }
  }, [fromDateDisplay, toDateDisplay]);

  const handleExportToExcel = () => {
    const columnKeys = ["registeredOn", "workedHours", "workedOn", "compOffDescription", "compOffStatus"];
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
      XLSX.writeFile(wb, 'comp-off-history.xlsx');
    }
  };

  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.applyCompOff.headings.compOff}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
              onSubmit={handleSubmit(getFilteredCompOffHistoryDetails)}
              noValidate
            >
              <Row className="mb-3">
                <Col md={3}>
                  <Row>
                  <Col md={5}>
                      <label>{appLables.generic.labels.fromDate}:
                      <span className="classification_star">*</span></label>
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
                    <label>{appLables.generic.labels.toDate}:<span className="classification_star">*</span></label>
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
                <Col className="text-md-right mt-md-0 mt-3">
                  <div
                    className="registerCompOffButton"
                    style={{ textAlign: "right" }}
                  >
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

              <hr className="horizontalLine" />

              <div className="compOffRegisteredTable">
                <Card className="mb-2">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">
                      {appLables.applyCompOff.headings.compOffHistory}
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
                    <td>{item.status}</td>
                    <td>Level {item.approverLevel}</td>
                    <td>{item.modifiedDate}</td>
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
          style={{ height: "100px", overflowY: "auto", marginBottom: "18px" }}
        >
          <p>{descriptionDetails}</p>
        </ModalBody>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default CompOffHistory;
