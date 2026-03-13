import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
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
import { appLables } from "../../LabelConfig";
import axios from "axios";
import NotifyUser from "../Notification/NotifyUser";
import END_POINT from "../../END_POINT";
import { apiGet } from "../Util/Api";
import Spinner from "../Spinner/Spinner";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";

function ApplyCompOff() {
  const [date, setDate] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [compOffDescription, setCompOffDescription] = useState("");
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
  const [hours, setHours] = useState("");
  const [hasInteracted, setHasInteracted] = useState(false);
  const [level1AuthError, setLevel1AuthError] = useState(false);
  const [level2AuthError, setLevel2AuthError] = useState(false);
  const [level3AuthError, setLevel3AuthError] = useState(false);
  const [level4AuthError, setLevel4AuthError] = useState(false);
  const [rowData, setRowData] = useState([]);
  const [errorFields, setErrorFields] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [load, setLoad] = useState(false);
  const [authorityConstantValue, setAuthorityConstantValue] = useState();
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [showCalendarIconDate, setShowCalendarIconDate] = useState(true);
  const [readOnlyFlag, setReadOnlyFlag] = useState(0);
  const [descriptionDetailsModal, setDescriptionDetailsModal] = useState(false);
  const [dataCollected, setDataCollected] = useState(false);
  const [descriptionDetails, setDescriptionDetails] = useState("");
  const [heading, setHeading] = useState("");
  const { handleSubmit } = useForm({});

  const columnDefs = [
    {
      headerName: appLables.applyCompOff.tableHeader.registeredOn,
      field: "registeredOn",
    },
    {
      headerName: appLables.applyCompOff.tableHeader.workedHours,
      field: "workedHours",
    },
    {
      headerName: appLables.applyCompOff.tableHeader.workedOn,
      field: "workedOn",
    },
    {
      headerName: appLables.applyCompOff.tableHeader.description,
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

  const handleCompOffSubmit = async () => {
    if (validateSubmitForm()) {
      let level1 = [];
      let level2 = [];
      let level3 = [];
      let level4 = [];
      if (readOnlyFlag == 1) {
        if (authorityConstantValue == 1) {
          level1 = selectedScopesForLevel1.map((item) => item.value);
        } else if (authorityConstantValue == 2) {
          level1 = selectedScopesForLevel1.map((item) => item.value);
          level2 = selectedScopesForLevel2.map((item) => item.value);
        } else if (authorityConstantValue == 3) {
          level1 = selectedScopesForLevel1.map((item) => item.value);
          level2 = selectedScopesForLevel2.map((item) => item.value);
          level3 = selectedScopesForLevel3.map((item) => item.value);
        } else if (authorityConstantValue == 4) {
          level1 = selectedScopesForLevel1.map((item) => item.value);
          level2 = selectedScopesForLevel2.map((item) => item.value);
          level3 = selectedScopesForLevel3.map((item) => item.value);
          level4 = selectedScopesForLevel4.map((item) => item.value);
        }
      } else {
        level1 = selectedScopesForLevel1.map((item) => item.value);
        level2 = selectedScopesForLevel2.map((item) => item.value);
        level3 = selectedScopesForLevel3.map((item) => item.value);
        level4 = selectedScopesForLevel4.map((item) => item.value);
      }
      const data = {
        workedHours: hours,
        workedOn: date,
        compOffDescription: compOffDescription,
        managerId: level1,
        accountHeadId: level2,
        indiaHeadId: level3,
        hrHeadId: level4,
      };
      await axios
        .post(
          `${END_POINT.ltsLeaveURL}/leave/add-compOff/${localStorage.getItem(
            "empCode"
          )}`,
          data
        )
        .then((response) => {
          if (response.data.message === "Comp-Off applied sucessfully") {
            resetForm();
            setLoad(!load);
            if(dataCollected){
                setTimeout(() => {
                  NotifyUser(
                    appLables.generic.labels.success,
                    response.data.message
                  );
                }, 500);
                setDataCollected(false);
              }
          } else if (
            response.data.message ===
            "Comp Off with coinciding dates already exists"
          ) {
            NotifyUser(appLables.generic.labels.warn, response.data.message);
          } else {
            NotifyUser(
              appLables.generic.labels.error,
              response.data.data.message
            );
          }
        })
        .catch((error) => console.log(error));
    }
  };

  const resetForm = (e) => {
    setHasInteracted(false);
    setHours("");
    setDate("");
    setSelectedDate("");
    setCompOffDescription("");
    if (readOnlyFlag == 1) {
      setSelectedScopesForLevel1(approvingAuthorityListLevel1);
      setSelectedScopesForLevel2(approvingAuthorityListLevel2);
      setSelectedScopesForLevel3(approvingAuthorityListLevel3);
      setSelectedScopesForLevel4(approvingAuthorityListLevel4);
    } else {
      setSelectedScopesForLevel1([]);
      setSelectedScopesForLevel2([]);
      setSelectedScopesForLevel3([]);
      setSelectedScopesForLevel4([]);
    }
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
    let fields = [];
    setErrorFields({
      hours: false,
      date: false,
      selectedDate: false,
      compOffDescription: false,
    });
    fields = ["hours", "selectedDate", "compOffDescription"];

    setLevel1AuthError(false);
    setLevel2AuthError(false);
    setLevel3AuthError(false);
    setLevel4AuthError(false);

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const validateSubmitForm = () => {
    let isValid = true;
    let errorFields = {};
    let errorMessage;

    let authorityValidation = approvingAuthorityValidation();

    if (
      hours === "" ||
      selectedDate === "" ||
      compOffDescription === "" ||
      authorityValidation === false
    ) {
      Object.assign(errorFields, {
        hours: hours === "",
        selectedDate: selectedDate === "",
        compOffDescription: compOffDescription === "",
      });
      errorMessage = "Please fill mandatory fields";
      if (authorityValidation === false) {
        approvingAuthorityErrorHandler();
      }

      isValid = false;
    }

    if (isValid) {
      const datePattern =
        /^(202[3-9]|[2-9]\d{3})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
      const isDateValid = datePattern.test(
        new Date(date).getFullYear().toString()
      );

      if (!isDateValid) {
        errorMessage = "Please enter valid date";
        Object.assign(errorFields, {
          selectedDate: true,
        });
        isValid = false;
      }
    }
    NotifyUser(appLables.generic.labels.error, errorMessage);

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

  const validateDescription = (text) => {
    const trimmedValue = text.slice(0, 300);
    setCompOffDescription(trimmedValue);
    if (text.trim() !== "") {
      setErrorFields({ ...errorFields, compOffDescription: false });
      const element = document.getElementById("compOffDescription");
      if (element) {
        element.classList.remove("error-border");
      }
    }
  };

  const characterCountForComments = compOffDescription.length;
  const isMaxLimitReached = characterCountForComments === 300;

  useEffect(() => {
    const getAllApprovingAuthorities = async () => {
      await axios
        .get(
          `${
            END_POINT.ltsUserURL
          }/api/user-approver/get-all-user-approver/${localStorage.getItem(
            "empCode"
          )}/LEAVE/LEAVE_APPROVAL_LEVEL/LEAVE_APPORVAL_SELECTION_FLAG`
        )
        .then((response) => {
          setAuthorityConstantValue(response.data.data.approverConstantValue);
          setReadOnlyFlag(response.data.data.approverSelectionConstantValue);
          if (response.data.data.approverLevel1 != null) {
            const userdata = response.data?.data?.approverLevel1.map(
              (item) => ({
                label: item.firstName,
                value: item.id,
              })
            );
            setApprovingAuthorityListLevel1(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel1(userdata);
            }
          }
          if (response.data.data.approverLevel2 != null) {
            const userdata = response.data?.data?.approverLevel2.map(
              (item) => ({
                label: item.firstName,
                value: item.id,
              })
            );
            setApprovingAuthorityListLevel2(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel2(userdata);
            }
          }
          if (response.data.data.approverLevel3 != null) {
            const userdata = response.data?.data?.approverLevel3.map(
              (item) => ({
                label: item.firstName,
                value: item.id,
              })
            );
            setApprovingAuthorityListLevel3(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel3(userdata);
            }
          }
          if (response.data.data.approverLevel4 != null) {
            const userdata = response.data?.data?.approverLevel4.map(
              (item) => ({
                label: item.firstName,
                value: item.id,
              })
            );
            setApprovingAuthorityListLevel4(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel4(userdata);
            }
          }
        })
        .catch((error) => console.log(error));
    };
    getAllApprovingAuthorities();
  }, []);

  const handleScopeSelectForLevel1 = (selectedOptions) => {
    setSelectedScopesForLevel1(selectedOptions);
    setLevel1AuthError(false);
  };

  const handleScopeSelectForLevel2 = (selectedOptions) => {
    setSelectedScopesForLevel2(selectedOptions);
    setLevel2AuthError(false);
  };

  const handleScopeSelectForLevel3 = (selectedOptions) => {
    setSelectedScopesForLevel3(selectedOptions);
    setLevel3AuthError(false);
  };

  const handleScopeSelectForLevel4 = (selectedOptions) => {
    setSelectedScopesForLevel4(selectedOptions);
    setLevel4AuthError(false);
  };

  const approvingAuthorityValidation = () => {
    let isValid = true;
    if (authorityConstantValue === 1 && selectedScopesForLevel1.length === 0) {
      return (isValid = false);
    } else if (
      authorityConstantValue === 2 &&
      (selectedScopesForLevel1.length === 0 ||
        selectedScopesForLevel2.length === 0)
    ) {
      return (isValid = false);
    } else if (
      authorityConstantValue === 3 &&
      (selectedScopesForLevel1.length === 0 ||
        selectedScopesForLevel2.length === 0 ||
        selectedScopesForLevel3.length === 0)
    ) {
      return (isValid = false);
    } else if (
      authorityConstantValue === 4 &&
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
    if (authorityConstantValue === 1) {
      if (selectedScopesForLevel1.length === 0) {
        setLevel1AuthError(true);
      }
    } else if (authorityConstantValue === 2) {
      if (selectedScopesForLevel1.length === 0) {
        setLevel1AuthError(true);
      }
      if (selectedScopesForLevel2.length === 0) {
        setLevel2AuthError(true);
      }
    } else if (authorityConstantValue === 3) {
      if (selectedScopesForLevel1.length === 0) {
        setLevel1AuthError(true);
      }
      if (selectedScopesForLevel2.length === 0) {
        setLevel2AuthError(true);
      }
      if (selectedScopesForLevel3.length === 0) {
        setLevel3AuthError(true);
      }
    } else {
      if (selectedScopesForLevel1.length === 0) {
        setLevel1AuthError(true);
      }
      if (selectedScopesForLevel2.length === 0) {
        setLevel2AuthError(true);
      }
      if (selectedScopesForLevel3.length === 0) {
        setLevel3AuthError(true);
      }
      if (selectedScopesForLevel4.length === 0) {
        setLevel4AuthError(true);
      }
    }
  };

  const handleDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, selectedDate: false });
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0");
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setSelectedDate(date);
      setDate(formattedDate);
      setShowCalendarIconDate(false);
    } else {
      setDate("");
      setSelectedDate("");
      setShowCalendarIconDate(true);
    }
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
          setDataCollected(true);
        }
      } catch (error) {
        console.error(error);
      }
      setIsLoading(false);
    };
    getAllCompOffRequests();
  }, [load]);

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
    if (selectedDate === "") {
      setShowCalendarIconDate(true);
    }
  }, [selectedDate]);

  const validateInput = () => {
    const isValid = /^(0?[0-9]|1[0-9]|2[0-4])$/.test(hours.trim());
    return isValid;
  };

  const handleInputChange = (e) => {
    setHours(e.target.value);

    if (e.target.value.length != "") {
      setErrorFields({ ...errorFields, hours: false });
      const element = document.getElementById("hours");
      if (element) {
        element.classList.remove("error-border");
      }
      setHasInteracted(true);
    } else {
      setHasInteracted(false);
    }
  };

  const onlyNumbers = (e) => {
    const charCode = e.which || e.keyCode;
    if (!(charCode >= 48 && charCode <= 57) && charCode !== 8) {
      e.preventDefault();
    }
  };

  const isDateEnabled = (date) => {
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const formattedDate = date.toISOString().split("T")[0];
    return !isWeekend;
  };

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.applyCompOff.headings.applyCompOff}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(handleCompOffSubmit)}>
              <Row
                className={hasInteracted && !validateInput() ? "mb-0" : "mb-4"}
              >
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>{appLables.applyCompOff.labels.workedFor}</b>:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <input
                        type="text"
                        value={hours}
                        id="hours"
                        placeholder="Enter hours (0-24)"
                        maxLength={2}
                        onKeyPress={(e) => onlyNumbers(e)}
                        onChange={handleInputChange}
                        style={{
                          borderColor:
                            hasInteracted && !validateInput()
                              ? "red"
                              : "initial",
                        }}
                      />
                      {hasInteracted && !validateInput() && (
                        <span
                          style={{
                            color: "red",
                            fontSize: "x-small",
                            padding: "0px",
                            marginTop: "0px",
                          }}
                        >
                          Please enter a valid number of hours between 0 and 24
                        </span>
                      )}{" "}
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>{appLables.applyCompOff.labels.workedOn}</b>:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <CustomReactDatePicker
                        id="selectedDate"
                        selected={selectedDate}
                        onChange={handleDateChange}
                        filterDate={isDateEnabled}
                        className="custom-datepicker"
                        isClearable={selectedDate ? true : false}
                        autoComplete="off"
                        showCalendarIcon={showCalendarIconDate}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row >
                <Col md={12}>
                  <Row>
                    <Col md={3} className="discriptionLabel">
                      <label>
                        <b>{appLables.applyCompOff.labels.description}</b>:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={9} className="discriptionTest">
                      <textarea
                        id="compOffDescription"
                        name="compOffDescription"
                        value={compOffDescription}
                        placeholder="Enter Description"
                        onChange={(e) => {
                          validateDescription(e.target.value);
                        }}
                        style={{ width: "100%" }}
                      ></textarea>
                      <p style={{ fontSize: "x-small", float: "right" }}>
                        {isMaxLimitReached
                          ? "Maximum count reached 300/300"
                          : `${characterCountForComments}/300 characters filled`}
                      </p>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <hr
                className="mb-3 mt-2"
                style={{ width: "99%", backgroundColor: "black" }}
              />
              <Row className="mb-3">
                {authorityConstantValue === 1 && (
                  <Col md={6}>
                    <Row>
                      <Col md={5}>
                        <label>
                          <b>
                            {appLables.applyCompOff.labels.reportingManager}
                          </b>
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={7}>
                        <MultiSelectDropDown
                          className={`${
                            level1AuthError ? "error-border-multi-select" : ""
                          } multi-select rmsc`}
                          value={selectedScopesForLevel1}
                          options={approvingAuthorityListLevel1}
                          updateSelection={handleScopeSelectForLevel1}
                          selectedValues={selectedScopesForLevel1}
                          hasSelectAll={true}
                          disableSearch={true}
                          disabled={readOnlyFlag === 1}
                        />
                      </Col>
                    </Row>
                  </Col>
                )}
                {authorityConstantValue === 2 && (
                  <>
                    <Form>
                      <Row className="mt-3">
                        <Col md={6}>
                          <Row className="mb-2">
                            <Col md={5}>
                              <label>
                                <b>
                                  {
                                    appLables.applyCompOff.labels
                                      .reportingManager
                                  }
                                </b>
                                <span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${
                                  level1AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                value={selectedScopesForLevel1}
                                options={approvingAuthorityListLevel1}
                                updateSelection={handleScopeSelectForLevel1}
                                selectedValues={selectedScopesForLevel1}
                                hasSelectAll={true}
                                disableSearch={true}
                                disabled={readOnlyFlag === 1}
                              />
                            </Col>
                          </Row>
                        </Col>
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                <b>
                                  {appLables.applyCompOff.labels.departmentHead}
                                </b>
                                <span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${
                                  level2AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                value={selectedScopesForLevel2}
                                options={approvingAuthorityListLevel2}
                                updateSelection={handleScopeSelectForLevel2}
                                selectedValues={selectedScopesForLevel2}
                                hasSelectAll={true}
                                disableSearch={true}
                                disabled={readOnlyFlag === 1}
                              />
                            </Col>
                          </Row>
                        </Col>
                        {/* </Row> */}
                      </Row>
                      {/* </Form> */}
                    </Form>
                  </>
                )}
                {authorityConstantValue === 3 && (
                  <>
                    <Form>
                      <Row className="mb-3 mt-2">
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                <b>
                                  {
                                    appLables.applyCompOff.labels
                                      .reportingManager
                                  }
                                </b>
                                <span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${
                                  level1AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                value={selectedScopesForLevel1}
                                options={approvingAuthorityListLevel1}
                                updateSelection={handleScopeSelectForLevel1}
                                selectedValues={selectedScopesForLevel1}
                                hasSelectAll={true}
                                disableSearch={true}
                                disabled={readOnlyFlag === 1}
                              />
                            </Col>
                          </Row>
                        </Col>
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                <b>
                                  {appLables.applyCompOff.labels.departmentHead}
                                </b>
                                <span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${
                                  level2AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                value={selectedScopesForLevel2}
                                options={approvingAuthorityListLevel2}
                                updateSelection={handleScopeSelectForLevel2}
                                selectedValues={selectedScopesForLevel2}
                                hasSelectAll={true}
                                disableSearch={true}
                                disabled={readOnlyFlag === 1}
                              />
                            </Col>
                          </Row>
                        </Col>
                      </Row>
                      <Row className="mt-2">
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                <b>{appLables.applyCompOff.labels.indiaHead}</b>
                                <span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${
                                  level3AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                value={selectedScopesForLevel3}
                                options={approvingAuthorityListLevel3}
                                updateSelection={handleScopeSelectForLevel3}
                                selectedValues={selectedScopesForLevel3}
                                hasSelectAll={true}
                                disableSearch={true}
                                disabled={readOnlyFlag === 1}
                              />
                            </Col>
                          </Row>
                        </Col>
                      </Row>
                    </Form>
                  </>
                )}
                {authorityConstantValue === 4 && (
                  <>
                    <Form>
                      <Row className="mt-2">
                        <Col md={6}>
                          <Row className="mb-2">
                            <Col md={5}>
                              <label>
                                <b>
                                  {
                                    appLables.applyCompOff.labels
                                      .reportingManager
                                  }
                                </b>
                                <span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${
                                  level1AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                value={selectedScopesForLevel1}
                                options={approvingAuthorityListLevel1}
                                updateSelection={handleScopeSelectForLevel1}
                                selectedValues={selectedScopesForLevel1}
                                hasSelectAll={true}
                                disableSearch={true}
                                disabled={readOnlyFlag === 1}
                              />
                            </Col>
                          </Row>
                        </Col>
                        <Col md={6}>
                          <Row className="mb-2">
                            <Col md={5}>
                              <label>
                                <b>
                                  {appLables.applyCompOff.labels.departmentHead}
                                </b>
                                <span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${
                                  level2AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                value={selectedScopesForLevel2}
                                options={approvingAuthorityListLevel2}
                                updateSelection={handleScopeSelectForLevel2}
                                selectedValues={selectedScopesForLevel2}
                                hasSelectAll={true}
                                disableSearch={true}
                                disabled={readOnlyFlag === 1}
                              />
                            </Col>
                          </Row>
                        </Col>
                      </Row>
                      <Row className="mt-2">
                        <Col md={6}>
                          <Row className="mb-2">
                            <Col md={5}>
                              <label>
                                <b>{appLables.applyCompOff.labels.indiaHead}</b>
                                <span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${
                                  level3AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                value={selectedScopesForLevel3}
                                options={approvingAuthorityListLevel3}
                                updateSelection={handleScopeSelectForLevel3}
                                selectedValues={selectedScopesForLevel3}
                                hasSelectAll={true}
                                disableSearch={true}
                                disabled={readOnlyFlag === 1}
                              />
                            </Col>
                          </Row>
                        </Col>
                        <Col md={6}>
                          <Row className="mb-2">
                            <Col md={5}>
                              <label>
                                <b>{appLables.applyCompOff.labels.hrHead}</b>
                                <span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${
                                  level4AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                value={selectedScopesForLevel4}
                                options={approvingAuthorityListLevel4}
                                updateSelection={handleScopeSelectForLevel4}
                                selectedValues={selectedScopesForLevel4}
                                hasSelectAll={true}
                                disableSearch={true}
                                disabled={readOnlyFlag === 1}
                              />
                            </Col>
                          </Row>
                        </Col>
                      </Row>
                    </Form>
                  </>
                )}
              </Row>
              <Row className="mb-1">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginLeft: "8px",
                  }}
                >
                  <button className="compoffApplyButton" type="submit">
                    {appLables.generic.buttons.apply}
                  </button>
                  &emsp;
                  <button
                    className="compoffApplyButton"
                    type="button"
                    onClick={resetForm}
                  >
                    {appLables.generic.buttons.reset}
                  </button>
                  &emsp;
                </div>
              </Row>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
      <hr style={{ width: "99%" }} />
      <Card className="mt-4 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.applyCompOff.headings.compOffHistory}
          </div>
        </Card.Header>
        <Card.Body style={{ marginRight: "10px" }}>
          <AgGrid
            height={window.innerHeight - 350}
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

export default ApplyCompOff;
