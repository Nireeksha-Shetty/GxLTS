import React, { useEffect, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Card, Col, Form, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import { apiGet, apiPost, apiPostH } from "../Util/Api";
import Spinner from "../Spinner/Spinner";
import ReactDatePicker from "react-datepicker";
import {
  startOfWeek,
  startOfDay,
  isSaturday,
  isSunday,
  addDays,
  isWeekend,
  subDays,
  isSameDay,
  isBefore,
  isAfter,
} from "date-fns";

function ApplyWFH() {
  const [wfhDate, setWfhDate] = useState();
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [configDetails, setConfigDetails] = useState([]);
  const [reason, setReason] = useState("");
  const [assignedStatus, setAssignedStatus] = useState("");
  const [workAccomplished, setWorkAccomplished] = useState("");
  const [reportingManager, setReportingManager] = useState([]);
  const [departmentHead, setDepartmentHead] = useState([]);
  const [reportingManagerList, setReportingManagerList] = useState([]);
  const [departmentHeadList, setDepartmentHeadList] = useState([]);
  const [load, setLoad] = useState(false);
  const [rowData, setRowData] = useState([]);
  const [loader, setLoader] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [errorFromDate, setErrorFromDate] = useState(false);
  const [errorToDate, setErrorToDate] = useState(false);

  const [approvingAuthorityListLevel1, setApprovingAuthorityListLevel1] =
    useState([]);
  const [approvingAuthorityListLevel2, setApprovingAuthorityListLevel2] =
    useState([]);
  const [approvingAuthorityListLevel3, setApprovingAuthorityListLevel3] =
    useState([]);
  const [approvingAuthorityListLevel4, setApprovingAuthorityListLevel4] =
    useState([]);
  const [selectedScopesForLevel1, setSelectedScopesForLevel1] = useState([]);
  const [selectedScopesForLevel2, setSelectedScopesForLevel2] = useState([]);
  const [selectedScopesForLevel3, setSelectedScopesForLevel3] = useState([]);
  const [selectedScopesForLevel4, setSelectedScopesForLevel4] = useState([]);
  const [enabledConstantValue, setEnabledConstantValue] = useState(2);
  const [inDayConstantValue, setInDayConstantValue] = useState();
  const [constantValueLevel, setConstantValueLevel] = useState(2);
  const [holidayDates, setHolidayDates] = useState([]);

  const [level1AuthError, setlevel1AuthError] = useState(false);
  const [level2AuthError, setlevel2AuthError] = useState(false);
  const [level3AuthError, setlevel3AuthError] = useState(false);
  const [level4AuthError, setlevel4AuthError] = useState(false);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedToDate, setSelectedToDate] = useState("");
  const constantValues = 2;

  const maxLength = 5000;

  const columnDefs = [
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      tooltipField: "fromDate",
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
  ];

  useEffect(() => {
    const getAllWFHRequests = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsWFHURL}/work-from-home/get-all-work-from-home-history/456`
        );
        const data = await response;
        setRowData(data.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    getAllWFHRequests();
  }, []);

  const approvingAuthorityValidation = () => {
    let isValid = true;
    console.log("inside approvingAuthorityValidation");
    if (constantValueLevel === 1 && selectedScopesForLevel1.length === 0) {
      return (isValid = false);
    } else if (
      constantValueLevel === 2 &&
      (selectedScopesForLevel1.length === 0 ||
        selectedScopesForLevel2.length === 0)
    ) {
      console.log("abcd");
      return (isValid = false);
    } else if (
      constantValueLevel === 3 &&
      (selectedScopesForLevel1.length === 0 ||
        selectedScopesForLevel2.length === 0 ||
        selectedScopesForLevel3.length === 0)
    ) {
      return (isValid = false);
    } else if (
      constantValueLevel === 4 &&
      (selectedScopesForLevel1.length === 0 ||
        selectedScopesForLevel2.length === 0 ||
        selectedScopesForLevel3.length === 0 ||
        selectedScopesForLevel4.length === 0)
    ) {
      return (isValid = false);
    } else {
      return isValid;
    }
  };

  const approvingAuthorityErrorHandler = () => {
    console.log("inside approvingAuthorityErrorHandler");
    if (constantValueLevel === 1) {
      if (selectedScopesForLevel1.length === 0) {
        setlevel1AuthError(true);
      }
    } else if (constantValueLevel === 2) {
      console.log("cyz");
      if (selectedScopesForLevel1.length === 0) {
        setlevel1AuthError(true);
      }
      if (selectedScopesForLevel2.length === 0) {
        setlevel2AuthError(true);
      }
    } else if (constantValueLevel === 3) {
      if (selectedScopesForLevel1.length === 0) {
        setlevel1AuthError(true);
      }
      if (selectedScopesForLevel2.length === 0) {
        setlevel2AuthError(true);
      }
      if (selectedScopesForLevel3.length === 0) {
        setlevel3AuthError(true);
      }
    } else {
      if (selectedScopesForLevel1.length === 0) {
        setlevel1AuthError(true);
      }
      if (selectedScopesForLevel2.length === 0) {
        setlevel2AuthError(true);
      }
      if (selectedScopesForLevel3.length === 0) {
        setlevel3AuthError(true);
      }
      if (selectedScopesForLevel4.length === 0) {
        setlevel4AuthError(true);
      }
    }
  };
  console.log(level1AuthError, "222");

  const applyForm = async () => {
    if (validateForm()) {
      setLoader(true);
      try {
        let level1 = selectedScopesForLevel1.map((item) => item.value);
        let level2 = selectedScopesForLevel2.map((item) => item.value);
        const data = {
          userId: null,
          // fromDate: dateFormatChange(selectedDate),
          // toDate: dateFormatChange(selectedToDate),
          fromDate: selectedDate,
          toDate: selectedToDate,
          workAccomplished: workAccomplished,
          wfhDescription: null,
          reason: reason,
          managerId: level1,
          accoundHeadId: level2,
        };
        console.log(data, "postData");
        await axios
          .post(
            `${END_POINT.ltsWFHURL}/work-from-home/apply-work-from-home/456`,
            data
          )
          .then((response) => {
            if (response.data.status === "INTERNAL_SERVER_ERROR") {
              NotifyUser(appLables.generic.labels.error, response.data.message);
              resetForm();
            } else if (
              response.data.message ===
              "Failed to get the work from home history"
            ) {
              NotifyUser(appLables.generic.labels.error, response.data.message);
              resetForm();
            } else {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetForm();
            }
            console.log(response, "postWfh");
          });
        setLoader(false);
        // window.location.reload();
        setLoad(!load);
      } catch (error) {
        // NotifyUser(
        //       appLables.generic.labels.error,
        //       "Please fill mandatory fields"
        //     );
        console.error(error);
      }
    }
  };

  const validateForm = (status) => {
    let isValid = true;
    let authorityValidation = approvingAuthorityValidation();
    console.log(authorityValidation, "validate");
    if (status === "reset") {
      setErrorFields({
        selectedDate: false,
        selectedToDate: false,
        workAccomplished: false,
        reason: false,
      });
      setlevel1AuthError(false);
      setlevel2AuthError(false);
      setlevel3AuthError(false);
      setlevel4AuthError(false);
      Object.keys(errorFields).forEach((fieldName) => {
        const element = document.getElementById(fieldName);
        if (element) {
          element.classList.remove("error-border");
        }
      });
      return isValid;
    }
    if (
      selectedDate === "" ||
      selectedToDate === "" ||
      workAccomplished === "" ||
      reason === "" ||
      authorityValidation === false
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
      if (selectedDate === "") {
        errorFields.selectedDate = true;
        console.log("From Date is empty");
      }
      if (selectedToDate === "") {
        errorFields.selectedToDate = true;
        console.log("To Date is empty");
      }
      if (workAccomplished === "") {
        errorFields.workAccomplished = true;
        console.log("Work Accomplished is empty");
      }
      if (reason === "") {
        errorFields.reason = true;
        console.log("Reason is empty");
      }
      if (authorityValidation === false) {
        approvingAuthorityErrorHandler();
      }
      isValid = false;
    } else if (handleWorkAccomplished(workAccomplished)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Work Accomplished must have maximum 5000 charecters"
      );
      isValid = false;
    } else if (handleReason(reason)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Reason must have maximum 5000 charecters"
      );
      isValid = false;
    }
    console.log(errorFields, 185);
    Object.keys(errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      console.log(element, 187);
      if (element) {
        if (errorFields[fieldName]) {
          console.log(errorFields[fieldName], 191);
          element.classList.add("error-border");
        } else {
          element.classList.remove("error-border");
        }
      }
    });
    return isValid;
  };

  const datesOneDayBefore = [];
  for (const holiday of holidayDates) {
    const date = new Date(holiday);
    date.setDate(date.getDate() - 1);
    datesOneDayBefore.push(date.toISOString().split("T")[0]);
  }

  const isFromDateEnabled = (date) => {
    const endDate = addDays(new Date(), -enabledConstantValue);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const formattedDate = date.toISOString().split("T")[0];
    const isHoliday = datesOneDayBefore.includes(formattedDate);
    return (
      !isWeekend &&
      !isHoliday &&
      (isSameDay(date, new Date()) ||
        (!isBefore(date, endDate) && !isAfter(date, new Date())))
    );
  };

  const isToDateEnabled = (date) => {
    console.log("wfoApplyInDayConstantValue", inDayConstantValue);
    const endDate = addDays(selectedDate, inDayConstantValue - 1);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const formattedDate = date.toISOString().split("T")[0];
    const isHoliday = datesOneDayBefore.includes(formattedDate);
    return (
      !isWeekend &&
      !isHoliday &&
      !isBefore(date, selectedDate) &&
      !isAfter(date, endDate)
    );
  };

  const handleFromDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, selectedFromDate: false });
    }
    const inputDate = new Date(date);
    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, "0");
    const day = String(inputDate.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;
    setSelectedToDate("");
    setSelectedDate(date);
    setFromDate(formattedDate);
  };

  const handleToDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, selectedToDate: false });
    }
    const inputDate = new Date(date);
    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, "0");
    const day = String(inputDate.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;
    setSelectedToDate(date);
    setToDate(formattedDate);
  };

  // const calculateEnabledDates = (enabledConstantValue) => {
  //   const currentDate = startOfDay(new Date());
  //   let enabledDates = [];
  //   let date = currentDate;
  //   while (enabledDates.length < enabledConstantValue) {
  //     if (!isSaturday(date) && !isSunday(date)) {
  //       enabledDates.push(addDays(date, 0));
  //     }
  //     date = subDays(date, 1);
  //     if (date.getFullYear() < currentDate.getFullYear() - 1) {
  //       break;
  //     }
  //   }
  //   return enabledDates.reverse();
  // };

  // const enabledDatesList = calculateEnabledDates(enabledConstantValue);

  // const isDateEnabled = (date) =>
  //   enabledDatesList.some(
  //     (enabledDate) => date.getTime() === enabledDate.getTime()
  //   );

  // const handleFromDateChange = (date) => {
  //   setSelectedDate(date);
  // };

  // const handleToDateChange = (date) => {
  //   if (selectedDate && date && selectedDate.getTime() === date.getTime()) {
  //     // Dates are the same, perform desired action
  //     // For example, set selectedToDate or trigger another function
  //     setSelectedToDate(date);
  //   } else {
  //     // Dates are not the same, you can handle this case accordingly
  //     // For example, show an error message or reset the selectedToDate
  //     console.error("Selected dates should be the same");
  //     // Reset selectedToDate
  //     setSelectedToDate(null);
  //   }
  // };

  useEffect(() => {
    console.log("string");
    const getAllEnabledDates = async () => {
      await axios
        .get(
          `${END_POINT.ltsWFHURL}/work-from-home/get-system-config-by-moduleName-constantName/WFH/WFH_APPLY_ENABLE_DAYS`
        )
        .then((response) => {
          console.log(response.data.data.constantValue, "enabledays");
          if (response.data.data != null) {
            setEnabledConstantValue(response.data.data.constantValue);
          }
        })
        .catch((error) => console.log(error));
    };
    getAllEnabledDates();
  }, []);

  useEffect(() => {
    console.log("string2");
    const getUserSelectedDates = async () => {
      await axios
        .get(
          `${END_POINT.ltsWFHURL}/work-from-home/get-system-config-by-moduleName-constantName/WFH/WFH_APPLY_IN_DAY`
        )
        .then((response) => {
          console.log(response.data.data.constantValue, "constantValue");
          if (response.data.data != null) {
            setInDayConstantValue(response.data.data.constantValue);
          }
        })
        .catch((error) => console.log(error));
    };
    getUserSelectedDates();
  }, []);

  useEffect(() => {
    const getAllApprovingAuthorities = async () => {
      await axios
        .get(
          `${END_POINT.ltsUserURL}/api/user-approver/get-all-user-approver/456`
        )
        .then((response) => {
          if (response.data.data.approverLevel1 != null) {
            const userdata = response.data.data.approverLevel1.map((item) => ({
              label: item.firstName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel1(userdata);
          }
          if (response.data.data.approverLevel2 != null) {
            const userdata = response.data.data.approverLevel2.map((item) => ({
              label: item.firstName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel2(userdata);
          }
          if (response.data.data.approverLevel3 != null) {
            const userdata = response.data.data.approverLevel3.map((item) => ({
              label: item.firstName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel3(userdata);
          }
          if (response.data.data.approverLevel4 != null) {
            const userdata = response.data.data.approverLevel4.map((item) => ({
              label: item.firstName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel4(userdata);
          }
        })
        .catch((error) => console.log(error));
    };
    getAllApprovingAuthorities();
  }, []);

  const handleScopeSelectForLevel1 = (selectedOptions) => {
    setSelectedScopesForLevel1(selectedOptions);
    setlevel1AuthError(false);
  };

  const handleScopeSelectForLevel2 = (selectedOptions) => {
    setSelectedScopesForLevel2(selectedOptions);
    setlevel2AuthError(false);
  };

  const handleScopeSelectForLevel3 = (selectedOptions) => {
    setSelectedScopesForLevel3(selectedOptions);
    setlevel3AuthError(false);
  };

  const handleScopeSelectForLevel4 = (selectedOptions) => {
    setSelectedScopesForLevel4(selectedOptions);
    setlevel4AuthError(false);
  };

  const handleWorkAccomplished = (text) => {
    if (text !== "") {
      setErrorFields({ ...errorFields, workAccomplished: false });
      const element = document.getElementById("workAccomplished");
      if (element) {
        element.classList.remove("error-border");
      }
    }
    let flag = false;
    console.log("Length", text.length);
    if (text.length > maxLength) {
      flag = true;
    }
    setWorkAccomplished(text);
    return flag;
  };

  const handleReason = (text) => {
    if (text.trim() !== "") {
      setErrorFields({ ...errorFields, reason: false });
      const element = document.getElementById("reason");
      if (element) {
        element.classList.remove("error-border");
      }
    }
    let flag = false;
    console.log("Length", text.length);
    if (text.length > maxLength) {
      flag = true;
    }
    setReason(text);
    return flag;
  };

  const resetForm = (e) => {
    setReason("");
    // setDepartmentHead("");
    // setReportingManager("");
    setWorkAccomplished("");
    //   setWfhDate(maxDate);
    setSelectedDate("");
    setSelectedToDate("");
    validateForm("reset");
    setSelectedScopesForLevel1([]);
    setSelectedScopesForLevel2([]);
    setSelectedScopesForLevel3([]);
    setSelectedScopesForLevel4([]);
  };

  // const dateFormatChange = (date) => {
  //   if (date) {
  //     setErrorFields({ ...errorFields, selectedDate: false });
  //   }
  //   const inputDate = new Date(date);
  //   const year = inputDate.getFullYear();
  //   const month = String(inputDate.getMonth() + 1).padStart(2, "0"); // Adding 1 because months are zero-indexed
  //   const day = String(inputDate.getDate()).padStart(2, "0");
  //   const formattedDate = `${year}-${month}-${day}`;
  //   console.log(formattedDate);
  //   return formattedDate;
  //   // setSelectedDate(formattedDate);
  //   // setFromDateDisplay(date);
  //   // setFromDate(formattedDate);
  // };

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.applyWFH.headings.applyWFH}
          </div>
          {/*<RotatingLines
                      strokeColor="grey"
                      strokeWidth="5"
                      animationDuration="0.75"
                      width="96"
                      visible={true}
                      position= "absolute"
                      left= "50%"
                       top= "35%"
                  display= "none"
                  background= "transparent"
                  z-index="1000"
                  height= "31px"
                  />*/}
          <Spinner loading={loader}></Spinner>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            // onSubmit={handleSubmit(handleLeaveSubmit)}
            >
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.generic.labels.fromDate}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <ReactDatePicker
                        id="selectedDate"
                        name="selectedDate"
                        selected={selectedDate}
                        onChange={handleFromDateChange}
                        // filterDate={(date) => isDateEnabled(date)}
                        filterDate={isFromDateEnabled}
                        className="custom-datepicker"
                        placeholderText="yyyy-MM-dd"
                        dateFormat="yyyy-MM-dd"
                        isClearable
                        autoComplete="off"
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.generic.labels.toDate}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <ReactDatePicker
                        id="selectedToDate"
                        name="selectedToDate"
                        selected={selectedToDate}
                        onChange={handleToDateChange}
                        // filterDate={(date) => isDateEnabled(date)}
                        filterDate={isToDateEnabled}
                        className="custom-datepicker"
                        placeholderText={"yyyy-MM-dd"}
                        dateFormat="yyyy-MM-dd"
                        isClearable
                        autoComplete="off"
                        disabled={!selectedDate}
                        // minDate={new Date(fromDateDisplay)}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.applyWFH.labels.workAccomplished}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <textarea
                        className="h-200 description rows={4}"
                        id="workAccomplished"
                        name="workAccomplished"
                        placeholder="Enter Work Accomplished"
                        value={workAccomplished}
                        onChange={(e) => {
                          console.log(e.target.value);
                          handleWorkAccomplished(e.target.value);
                        }}
                      ></textarea>
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.applyWFH.labels.reason}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="reason"
                        class="form-control form-control-sm"
                        placeholder="Enter Reason"
                        name="reason"
                        value={reason}
                        onChange={(e) => {
                          console.log(e.target.value);
                          handleReason(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.applyWFH.labels.assignedStatus}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="assignedStatus"
                        class="form-control form-control-sm"
                        name="assignedStatus"
                        value="Non Billable"
                        onChange={(e) => {
                          setAssignedStatus(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
                {constantValueLevel === 1 && (
                  <Col md={6}>
                    <Row>
                      <Col md={5}>
                        <label>
                          <b>
                            {appLables.applyWFH.labels.selectedScopesForLevel1}
                          </b>
                          :<span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <MultiSelectDropDown
                          className={
                            level1AuthError ? "error-border-multi-select" : ""
                          }
                          options={approvingAuthorityListLevel1}
                          updateSelection={handleScopeSelectForLevel1}
                          selectedValues={selectedScopesForLevel1}
                          hasSelectAll={true}
                          disableSearch={true}
                        />
                      </Col>
                    </Row>
                  </Col>
                )}

                {constantValueLevel === 2 && (
                  <>
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            {appLables.applyWFH.labels.selectedScopesForLevel1}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={6}>
                          <MultiSelectDropDown
                            className={
                              level1AuthError ? "error-border-multi-select" : ""
                            }
                            options={approvingAuthorityListLevel1}
                            updateSelection={handleScopeSelectForLevel1}
                            selectedValues={selectedScopesForLevel1}
                            hasSelectAll={true}
                            disableSearch={true}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Form>
                      <Row className="mb-3 mt-2">
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel2
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={6}>
                              <MultiSelectDropDown
                                className={
                                  level2AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                }
                                options={approvingAuthorityListLevel2}
                                updateSelection={handleScopeSelectForLevel2}
                                selectedValues={selectedScopesForLevel2}
                                hasSelectAll={true}
                                disableSearch={true}
                              />
                            </Col>
                          </Row>
                        </Col>
                      </Row>
                    </Form>
                  </>
                )}
                {constantValueLevel === 3 && (
                  <>
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            {appLables.applyWFH.labels.selectedScopesForLevel1}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={6}>
                          <MultiSelectDropDown
                            className={
                              level1AuthError ? "error-border-multi-select" : ""
                            }
                            options={approvingAuthorityListLevel1}
                            updateSelection={handleScopeSelectForLevel1}
                            selectedValues={selectedScopesForLevel1}
                            hasSelectAll={true}
                            disableSearch={true}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Form>
                      <Row className="mb-3 mt-2">
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel2
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={6}>
                              <MultiSelectDropDown
                                className={
                                  level2AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                }
                                options={approvingAuthorityListLevel2}
                                updateSelection={handleScopeSelectForLevel2}
                                selectedValues={selectedScopesForLevel2}
                                hasSelectAll={true}
                                disableSearch={true}
                              />
                            </Col>
                          </Row>
                        </Col>
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel3
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={6}>
                              <MultiSelectDropDown
                                className={
                                  level3AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                }
                                options={approvingAuthorityListLevel3}
                                updateSelection={handleScopeSelectForLevel3}
                                selectedValues={selectedScopesForLevel3}
                                hasSelectAll={true}
                                disableSearch={true}
                              />
                            </Col>
                          </Row>
                        </Col>
                      </Row>
                    </Form>
                  </>
                )}

                {constantValueLevel === 4 && (
                  <>
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            {appLables.applyWFH.labels.selectedScopesForLevel1}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={6}>
                          <MultiSelectDropDown
                            className={
                              level1AuthError ? "error-border-multi-select" : ""
                            }
                            options={approvingAuthorityListLevel1}
                            updateSelection={handleScopeSelectForLevel1}
                            selectedValues={selectedScopesForLevel1}
                            hasSelectAll={true}
                            disableSearch={true}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Form>
                      <Row className="mb-3 mt-2">
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel2
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={6}>
                              <MultiSelectDropDown
                                className={
                                  level2AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                }
                                options={approvingAuthorityListLevel2}
                                updateSelection={handleScopeSelectForLevel2}
                                selectedValues={selectedScopesForLevel2}
                                hasSelectAll={true}
                                disableSearch={true}
                              />
                            </Col>
                          </Row>
                        </Col>
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel3
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={6}>
                              <MultiSelectDropDown
                                className={
                                  level3AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                }
                                options={approvingAuthorityListLevel3}
                                updateSelection={handleScopeSelectForLevel3}
                                selectedValues={selectedScopesForLevel3}
                                hasSelectAll={true}
                                disableSearch={true}
                              />
                            </Col>
                          </Row>
                        </Col>
                      </Row>
                      <Row className="mb-3">
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel4
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={6}>
                              <MultiSelectDropDown
                                className={
                                  level4AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                }
                                options={approvingAuthorityListLevel4}
                                updateSelection={handleScopeSelectForLevel4}
                                selectedValues={selectedScopesForLevel4}
                                hasSelectAll={true}
                                disableSearch={true}
                              />
                            </Col>
                          </Row>
                        </Col>
                      </Row>
                    </Form>
                  </>
                )}
              </Row>
              <Row className="mb-1" style={{ textAlign: "right" }}>
                <div>
                  <button
                    class="compoffApplyButton"
                    onClick={(e) => {
                      e.preventDefault();
                      applyForm(e);
                      // resetForm();
                      // setCreateButtonClicked(true);
                    }}
                  >
                    {appLables.generic.buttons.apply}
                  </button>
                  &emsp;
                  <button
                    class="compoffResetButton "
                    type="button"
                    onClick={() => {
                      resetForm();
                    }}
                  >
                    {appLables.generic.buttons.reset}
                  </button>
                  &emsp;
                </div>
              </Row>
              <hr />
              <div className="compOffRegisteredTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header className=" cardHeader">
                    <div className="cardHeading">
                      {appLables.applyWFH.headings.wfhStatus}{" "}
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 400}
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
    </div>
  );
}

export default ApplyWFH;
