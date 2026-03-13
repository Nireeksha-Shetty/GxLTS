import React, { useState, useEffect } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { appLables } from "../../LabelConfig";
import END_POINT from "../../END_POINT";
import { apiGet } from "../Util/Api";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notifications/NotifyUser";
import ReactDatePicker from "react-datepicker";

function WorkFromHomeHistory() {
  const [rowData, setRowData] = useState([]);
  const [wfhHistory, setWfhHistory] = useState([]);
  const { handleSubmit } = useForm({});
  const [isLoading, setIsLoading] = useState(false);
  const [fromDate, setFromDate] = useState();
  const [toDate, setToDate] = useState();
  const [filteredRowData, setFilteredRowData] = useState([]);
  const [errorFields, setErrorFields] = useState({});
  const [error, setError] = useState(false);
  const [filterFlag, setFilterFlag] = useState(false);
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");

  const columnDefs = [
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
      headerName: "Status",
      field: "status",
      cellRenderer: (params) => {
        return (
          <div>
            <p> {params.data.status.statusName} </p>
          </div>
        );
      },
    },
    {
      headerName: appLables.wfhHistory.tableHeader.reasonForWFH,
      field: "reason",
    },
    {
      headerName: appLables.wfhHistory.tableHeader.workAccomplished,
      field: "workAccomplished",
    },
    // { headerName: appLables.generic.labels.managerName, field: "approverName" },
    {
      headerName: appLables.cancelWFH.tableHeader.approvalManager,
      field: "approverName",
    },
    // {
    //   headerName: appLables.wfhHistory.tableHeader.empComments,
    //   field: "empComments",
    // },
    {
      headerName: appLables.generic.labels.managerComments,
      field: "managerComments",
    },
  ];

  useEffect(() => {
    const getAllWFHRequests = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsWFHURL}/work-from-home/get-all-work-from-home-history/${localStorage.getItem("empCode")}`
        );
        const data = await response;
        // console.log(data.data, "historyData");
        // Assuming the payload structure is in data.data
        // setWfhHistory(data.data);
        setRowData(data.data);
      } catch (error) {
        console.error("Error fetching data:", error);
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
    if (fromDateDisplay === "") {
      NotifyUser(appLables.generic.labels.error, "Please fill From Date field");
      if (fromDateDisplay === "") {
        errorFields.fromDateDisplay = true;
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
          `${END_POINT.ltsWFHURL}/work-from-home/get-filtered-work-from-home-of-user/${localStorage.getItem("empCode")}`,
          data
        );

        console.log(response.data.data);

        if (response.data.data && response.data.data.length > 0) {
          setFilterFlag(true);
          setFilteredRowData(response.data.data);
          // resetForm();
        } else {
          NotifyUser(appLables.generic.labels.warn, "No matching leaves");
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
                      {appLables.resourceWfhHistory.headings.resourceWfhHistory}
                      <button
                        class="compoffApplyButton"
                        style={{ float: "right", marginTop: "2px" }}
                        type="button"
                        onClick={() => {}}
                      >
                        {appLables.generic.buttons.exportToExcel}
                      </button>
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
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
                {/* <Row className="mb-2" style={{ textAlign: "right" }}>
                  <div className="registerCompOffButton">
                  
                    &emsp;
                  </div>
                </Row> */}
              </div>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
      {/* <Spinner loading={isLoading} /> */}
    </div>
  );
}

export default WorkFromHomeHistory;
