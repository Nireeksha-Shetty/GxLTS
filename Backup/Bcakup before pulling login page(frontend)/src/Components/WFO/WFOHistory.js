import React, { useEffect, useState } from "react";
import END_POINT from "../../END_POINT";
import { Card, Col, Form, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { apiGet } from "../Util/Api";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import NotifyUser from "../Notifications/NotifyUser";
import { useForm } from "react-hook-form";

function WorkFromOfficeHistory() {
  const [rowData, setRowData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fromDate, setFromDate] = useState();
  const [toDate, setToDate] = useState();
  const [filteredRowData, setFilteredRowData] = useState([]);
  const [errorFields, setErrorFields] = useState({});
  const [error, setError] = useState(false);
  const [filterFlag, setFilterFlag] = useState(false);

  const { handleSubmit } = useForm({});

  const columnDefs = [
    { headerName: appLables.applyWfo.tableHeader.fromDate, field: "fromDate" },
    { headerName: appLables.applyWfo.tableHeader.toDate, field: "toDate" },
    { headerName: appLables.applyWfo.tableHeader.location, field: "officeCityName" },
    { headerName: appLables.applyWfo.tableHeader.office, field: "officeBuildingName" },
    { headerName: appLables.applyWfo.tableHeader.status, field: "wfoStatus" },
    { headerName: appLables.applyWfo.tableHeader.approverName, field: "approverName" }
  ];

  useEffect(() => {
    setIsLoading(true);
    const getAllWFORequests = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsWFOURL}/api/work-from-office/get-work-from-office-history/123`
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

  const fromDateHandler = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, fromDate: false });
      const element = document.getElementById("fromDate");
      element.classList.remove("error-border");
      setFromDate(e.target.value);
    } else {
      setFromDate("");
    }
  };

  const toDateHandler = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, toDate: false });
      const element = document.getElementById("fromDate");
      element.classList.remove("error-border");
      setToDate(e.target.value);
    } else {
      setToDate("");
    }
  };

  const getFilteredLeaveHistoryDetails = async () => {

    if (validateForm()) {
      const data = {
        fromDate: fromDate,
        toDate: toDate,
      };
      try {
        const response = await axios.post(
          `${END_POINT.ltsWFOURL}/api/work-from-office/get-filtered-work-from-office/123`,
          data
        );

        console.log(response.data.data);

        if (response.data.data && response.data.data.length > 0) {
          setFilterFlag(true);
          setFilteredRowData(response.data.data);
        } else {
          NotifyUser(appLables.generic.labels.warn, "No matching records");
          resetForm();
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
    if (
      fromDate === ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill From Date field"
      );
      if (fromDate === "") {
        errorFields.fromDate = true;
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
    setFromDate("");
    setToDate("");
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
    setErrorFields({
      leaveType: false,
      fromDate: false,
      toDate: false,
    });
    const fields = ["leaveType", "fromDate", "toDate"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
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
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>{appLables.generic.labels.fromDate}:</label>
                        </Col>
                        <Col md={6}>
                          <input
                            type="date"
                            id="fromDate"
                            class="form-control form-control-sm"
                            name="fromDate"
                            value={fromDate}
                            onChange={fromDateHandler}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>{appLables.generic.labels.toDate}:</label>
                        </Col>
                        <Col md={6}>
                          <input
                            type="date"
                            id="toDate"
                            class="form-control form-control-sm"
                            name="toDate"
                            value={toDate}
                            min={fromDate}
                            onChange={toDateHandler}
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
                        class="compoffApplyButton" style={{ marginLeft: "1010px", marginTop: "2px" }}
                        type="button"
                        onClick={() => { }} >
                        {appLables.generic.buttons.exportToExcel}
                      </button>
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
      <Spinner loading={isLoading} />
    </div>
  );
}

export default WorkFromOfficeHistory;
