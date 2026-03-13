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

function HRCompOff() {
  const [rowData, setRowData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [managerNameList, setManagerNameSet] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [managerName, setManagerName] = useState("");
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
        headerName: appLables.generic.labels.resourceName,
        field: "resourceName",tooltipField:"resourceName",
      },
      
      {
        headerName: appLables.generic.labels.workedHours,
        field: "workedHours",tooltipField:"workedHours",
      },
      {
        headerName: appLables.generic.labels.workedOn,
        field: "workedOn",tooltipField:"workedOn",
      },
      {
        headerName: appLables.generic.labels.registeredOn,
        field: "registeredOn",tooltipField:"registeredOn",
      },
      {
        headerName: appLables.generic.labels.managerName,
        field: "managerName",tooltipField:"managerName",
      },
      {
        headerName: appLables.hrCompOff.tableHeader.approvedOn,
        field: "approvedOn",tooltipField:"approvedOn",
      },
      {
        headerName: appLables.generic.labels.managerComments,
        field: "managerComments",tooltipField:"managerComments",
      },
      {
        headerName: appLables.hrCompOff.tableHeader.adminComment,
        field: "adminComment",tooltipField:"adminComment",
      },
  ];

  
 

  const getManagerNameOptionList = () => {
   
  };

  const managerNameHandler = (e, data) => {

  };

  const handleFromDateChange = (date) => {
   
  };

  const handleToDateChange = (date) => {
   
  };

  const validateForm = (e) => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};
    if ((fromDateDisplay === "" || fromDateDisplay === null) && (managerName === "" || managerName === null)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill either Leave Sub Category or From Date field"
      );
      if (fromDateDisplay === "" || fromDateDisplay === null) {
        errorFields.fromDateDisplay = true;
      }
      if (managerName === "" || e === null) {
        errorFields.leaveType = true;
      }
      isValid = false;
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
    setManagerName("");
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



  useEffect(() => {
    if (fromDateDisplay === "") {
      setShowCalendarIconFromDate(true)
    }
    if (toDateDisplay === "") {
      setShowCalendarIconToDate(true)
    }

  }, [fromDateDisplay, toDateDisplay])

  const handleExportToExcel = () => {
  };

  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.hrCompOff.headings.hrCompOff}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            >
              <div className="registerCompOffFormContainer">
                <div className="registerCompOffFormContent">
                  <Row className="mb-3">
                    <Col md={4}>
                      <Row>
                        <Col md={5}>
                          <label>{appLables.generic.labels.managerName}:</label>
                        </Col>
                        <Col md={6}>
                          <SearchableDropDown
                            name="managerName"
                            id="managerName"
                            value={managerName}
                            options={getManagerNameOptionList()}
                            onChange={managerNameHandler}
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
                      {appLables.hrCompOff.headings.hrCompOff}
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
      {/* <Spinner loading={isLoading} /> */}
    </div>
  );
}

export default HRCompOff;
