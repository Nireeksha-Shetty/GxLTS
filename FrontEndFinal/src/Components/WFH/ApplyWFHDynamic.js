import React, { useEffect, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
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
import { useForm } from "react-hook-form";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import { apiGet, apiPost, apiPostH } from "../Util/Api";
import Spinner from "../Spinner/Spinner";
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
import CommonDynamicComp from "../CommonComponents/CommonDynamicComp";
import { ColumnGroup } from "ag-grid-community";

function ApplyWFHDynamic() {
  const [wfhDate, setWfhDate] = useState();
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [configDetails, setConfigDetails] = useState([]);
  const [reason, setReason] = useState("");
  const [characterCountForReason, setCharacterCountForReason] = useState(0);
  const [assignedStatus, setAssignedStatus] = useState(true);
  const [workAccomplished, setWorkAccomplished] = useState("");
  const [
    characterCountForWorkAccomplished,
    setCharacterCountForWorkAccomplished,
  ] = useState(0);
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
  const [isLoading, setIsLoading] = useState(false);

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
  const [enabledConstantValue, setEnabledConstantValue] = useState();
  const [inDayConstantValue, setInDayConstantValue] = useState();
  const [constantValueLevel, setConstantValueLevel] = useState();
  const [holidayDates, setHolidayDates] = useState([]);

  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);

  const [level1AuthError, setLevel1AuthError] = useState(false);
  const [level2AuthError, setLevel2AuthError] = useState(false);
  const [level3AuthError, setLevel3AuthError] = useState(false);
  const [level4AuthError, setLevel4AuthError] = useState(false);
  const [readOnlyFlag, setReadOnlyFlag] = useState(0);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedToDate, setSelectedToDate] = useState("");
  const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
    useState(true);
  const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);
  const constantValues = 2;
  const [reasonDetails, setReasonDetails] = useState("");
  const [reasonModal, setReasonModal] = useState(false);
  const [header, setHeader] = useState(appLables.applyWFH.headings.applyWFH);
  const [formData, setFormData] = useState({});
  const [dataObject, setDataObject] = useState([]);
  const [dataConfig, setDataConfig] = useState([]);
  const [reload, setReload] = useState(true);

  const maxLength = 300;

  const columnDefs = [
    {
      headerName: appLables.generic.labels.appliedDate,
      field: "appliedDate",
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
    },
    // {
    //   headerName: appLables.applyWFH.labels.workAccomplished,
    //   field: "workAccomplished",
    //   tooltipField: "workAccomplished"
    // },
    /*  {
      headerName: appLables.applyWFH.labels.reason,
      field: "reason"
    }, */
    {
      headerName: appLables.applyWFH.labels.reason,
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
    {
      headerName: appLables.generic.labels.status,
      field: "wfhStatus",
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
                getWFHStatus(params.data.id);
                // setStatusDetails(params.data.workFromHomeStatusFlux);
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const getWFHStatus = async (id) => {
    setIsLoading(true);
    await apiGet(
      `${END_POINT.ltsWFHURL
      }/work-from-home/get-work-from-home-status-with-approver/${id}`
    )
      .then((response) => {
        setStatusDetails(response.data);
        setIsLoading(false);
      })
      .catch((error) => console.log(error));
    setIsLoading(false);
  };

  useEffect(() => {
    setIsLoading(true);
    const getAllWFHRequests = async () => {
      try {
        const response = await apiGet(
          `${
            END_POINT.ltsWFHURL
          }/work-from-home/get-all-work-from-home-history/${localStorage.getItem(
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
    getAllWFHRequests();
  }, [load]);


  const handleWorkFromHomeSubmit = async () => {
    if (validateSubmitFormDynamic()) {
      setLoader(true);
      try {
        let level1 = [];
        let level2 = [];
        let level3 = [];
        let level4 = [];
        if (readOnlyFlag == 1) {
          if (constantValueLevel == 1) {
            level1 = selectedScopesForLevel1.map((item) => item.value);
          } else if (constantValueLevel == 2) {
            level1 = selectedScopesForLevel1.map((item) => item.value);
            level2 = selectedScopesForLevel2.map((item) => item.value);
          } else if (constantValueLevel == 3) {
            level1 = selectedScopesForLevel1.map((item) => item.value);
            level2 = selectedScopesForLevel2.map((item) => item.value);
            level3 = selectedScopesForLevel3.map((item) => item.value);
          } else if (constantValueLevel == 4) {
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
          userId: null,
          // fromDate: dateFormatChange(selectedDate),
          // toDate: dateFormatChange(selectedToDate),
          fromDate: fromDate,
          toDate: toDate,
          workAccomplished: workAccomplished,
          wfhDescription: null,
          reason: reason,
          managerId: level1,
          accountHeadId: level2,
          indiaHeadId: level3,
          hrHeadId: level4,
        };
        await axios
          .post(
            `${END_POINT.ltsWFHURL}/work-from-home/apply-work-from-home/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            if (response.data.status === "INTERNAL_SERVER_ERROR") {
              NotifyUser(appLables.generic.labels.error, response.data.message);
              // resetForm();
            } else if (
              response.data.message ===
              "Failed to get the work from home history"
            ) {
              NotifyUser(appLables.generic.labels.error, response.data.message);
              // resetForm();
            } else {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetWFHForm();
            }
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

  const approvingAuthorityValidationDynamic = () => {
    let isValid = true;
    const authoritiesList = [
      "approvingAuthorityLevel1",
      "approvingAuthorityLevel2",
      "approvingAuthorityLevel3",
      "approvingAuthorityLevel4",
    ];
    authoritiesList.map((item) => {
      let indexx = dataObject.findIndex((obj) => obj.compDesc === item);
      if (
        dataObject[indexx]?.enabled &&
        dataObject[indexx].required &&
        (formData[dataObject[indexx].compDesc]?.length === 0 ||
          formData[dataObject[indexx].compDesc] === undefined)
      ) {
        isValid = false;
        if (item === "approvingAuthorityLevel1") {
          setLevel1AuthError(true);
        } else if (
          item === "approvingAuthorityLevel2" &&
          constantValueLevel > 1
        ) {
          setLevel2AuthError(true);
        } else if (
          item === "approvingAuthorityLevel3" &&
          constantValueLevel > 2
        ) {
          setLevel3AuthError(true);
        } else if (
          item === "approvingAuthorityLevel4" &&
          constantValueLevel > 3
        ) {
          setLevel4AuthError(true);
        }
      } else {
        if (item === "approvingAuthorityLevel1") {
          setLevel1AuthError(false);
        } else if (item === "approvingAuthorityLevel2") {
          setLevel2AuthError(false);
        } else if (item === "approvingAuthorityLevel3") {
          setLevel3AuthError(false);
        } else if (item === "approvingAuthorityLevel4") {
          setLevel4AuthError(false);
        }
      }
    });
    return isValid;
  };

  const validateWorkAccomplished = (text) => {
    if (text.trim() !== "") {
      setErrorFields({ ...errorFields, workAccomplished: false });
      const element = document.getElementById("workAccomplished");
      if (element) {
        element.classList.remove("error-border");
      }
    }
    let flag = false;
    if (text.length > maxLength) {
      flag = true;
    }
    return flag;
  };

  const validateReason = (text) => {
    if (text.trim() !== "") {
      setErrorFields({ ...errorFields, reason: false });
      const element = document.getElementById("reason");
      if (element) {
        element.classList.remove("error-border");
      }
    }
    let flag = false;
    if (text.length > 50) {
      flag = true;
    }
    return flag;
  };

  const validateSubmitFormDynamic = (status) => {
    let isValid = true;
    let authorityValidation = approvingAuthorityValidationDynamic();
    dataObject.map((item) => {
      if (
        item.compDesc !== "assignedStatus" &&
        item.enabled &&
        item.required &&
        (formData[item.compDesc] === "" ||
          formData[item.compDesc] === null ||
          formData[item.compDesc]?.length === 0 ||
          formData[item.compDesc] === undefined)
      ) {
        isValid = false;
        setErrorFields({ ...errorFields, [item.compDesc]: true });
        const element = document.getElementById(item.compDesc);
        if (element) {
          element.classList.add("error-border");
        }
      } else {
        setErrorFields({ ...errorFields, [item.compDesc]: false });
        const element = document.getElementById(item.compDesc);
        if (element) {
          element.classList.remove("error-border");
        }
      }
    });

    if (!isValid) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
    }
    if (validateWorkAccomplished(workAccomplished)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Work accomplished must have maximum 300 characters"
      );
      isValid = false;
    }
    if (validateReason(reason)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Reason must have maximum 50 characters"
      );
      isValid = false;
    }

    return isValid && authorityValidation;
  };

  const calculateFromEnabledDates = (enabledConstantValue) => {
    const currentDate = startOfDay(new Date());
    let enabledDates = [];
    let date = currentDate;

    while (enabledDates.length < enabledConstantValue) {
      if (!isSaturday(date) && !isSunday(date)) {
        enabledDates.push(addDays(date, 0));
      }

      date = subDays(date, 1);
      if (date.getFullYear() < currentDate.getFullYear() - 1) {
        break;
      }
    }
    return enabledDates.reverse();
  };

  const calculateToEnabledDates = (inDayConstantValue) => {
    const dateSelected = startOfDay(selectedDate);
    let enabledDates = [];
    let date = dateSelected;

    const currentDate = new Date();

    while (date <= currentDate) {
      if (
        !isSaturday(date) &&
        !isSunday(date) &&
        enabledDates.length < inDayConstantValue
      ) {
        enabledDates.push(addDays(date, 0));
      }
      date = addDays(date, 1);

      if (date.getFullYear() < dateSelected.getFullYear() - 1) {
        break;
      }
    }
    return enabledDates.reverse();
  };

  const enabledFromDatesList = calculateFromEnabledDates(enabledConstantValue);
  const enabledToDatesList = calculateToEnabledDates(inDayConstantValue);

  const isFromDateEnabled = (date) =>
    enabledFromDatesList.some(
      (enabledDate) => date.getTime() === enabledDate.getTime()
    );

  const isToDateEnabled = (date) =>
    enabledToDatesList.some(
      (enabledDate) => date.getTime() === enabledDate.getTime()
    );

  const handleFromDateChange = (date) => {
    if (date || date === "") {
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0"); // Adding 1 because months are zero-indexed
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setSelectedToDate("");
      setSelectedDate(date);
      setFormData((prevFormData) => ({
        ...prevFormData,
        selectedDate: date,
        selectedToDate: "",
      }));
      setFromDate(formattedDate);
      setShowCalendarIconFromDate(false);
    } else {
      setFromDate("");
      setFormData((prevFormData) => ({
        ...prevFormData,
        selectedDate: "",
      }));
    }
    setShowCalendarIconFromDate(true);
  };

  const handleToDateChange = (date) => {
    if (date || date === "") {
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0"); // Adding 1 because months are zero-indexed
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setSelectedToDate(date);
      setFormData((prevFormData) => ({
        ...prevFormData,
        selectedToDate: date,
      }));
      setToDate(formattedDate);
      setShowCalendarIconToDate(false);
    } else {
      setToDate("");
      setFormData((prevFormData) => ({
        ...prevFormData,
        selectedToDate: "",
      }));
    }
    setShowCalendarIconToDate(true);
  };

  useEffect(() => {
    const getAllEnabledDates = async () => {
      await axios
        .get(
          `${END_POINT.ltsWFHURL}/work-from-home/get-system-config-by-moduleName-constantName/WFH/WFH_APPLY_ENABLE_DAYS`
        )
        .then((response) => {
          if (response.data.data != null) {
            setEnabledConstantValue(response.data.data.constantValue);
          }
        })
        .catch((error) => console.log(error));
    };
    getAllEnabledDates();
  }, []);

  useEffect(() => {
    const getUserSelectedDates = async () => {
      await axios
        .get(
          `${END_POINT.ltsWFHURL}/work-from-home/get-system-config-by-moduleName-constantName/WFH/WFH_APPLY_IN_DAY`
        )
        .then((response) => {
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
          `${END_POINT.ltsUserURL}/api/user-approver/get-all-user-approver/${localStorage.getItem(
            "empCode"
          )}
          ?moduleName=WFH&approverLevelConstantName=WFH_ APPROVAL_LEVEL&approverSelectionConstantName=WFH_APPORVAL_SELECTION_FLAG
          `
        )
        .then((response) => {
          setConstantValueLevel(response.data.data.approverConstantValue);
          setReadOnlyFlag(response.data.data.approverSelectionConstantValue);

          if (response.data.data.approverLevel1 != null) {
            const userdata = response.data.data.approverLevel1.map((item) => ({
              label: item.firstName + " " +item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel1(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel1(userdata);
              setFormData((prevFormData) => ({
                ...prevFormData,
                approvingAuthorityLevel1: userdata,
              }));
            }
          }
          if (response.data.data.approverLevel2 != null) {
            const userdata = response.data.data.approverLevel2.map((item) => ({
              label: item.firstName + " " +item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel2(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel2(userdata);
              setFormData((prevFormData) => ({
                ...prevFormData,
                approvingAuthorityLevel2: userdata,
              }));
            }
          }
          if (response.data.data.approverLevel3 != null) {
            const userdata = response.data.data.approverLevel3.map((item) => ({
              label: item.firstName + " " +item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel3(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel3(userdata);
              setFormData((prevFormData) => ({
                ...prevFormData,
                approvingAuthorityLevel3: userdata,
              }));
            }
          }
          if (response.data.data.approverLevel4 != null) {
            const userdata = response.data.data.approverLevel4.map((item) => ({
              label: item.firstName + " " +item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel4(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel4(userdata);
              setFormData((prevFormData) => ({
                ...prevFormData,
                approvingAuthorityLevel4: userdata,
              }));
            }
          }
        })
        .catch((error) => console.log(error));
    };
    getAllApprovingAuthorities();
  }, []);

  const handleScopeSelectForLevel1 = (selectedOptions) => {
    setSelectedScopesForLevel1(selectedOptions);
    setFormData((prevFormData) => ({
      ...prevFormData,
      approvingAuthorityLevel1: selectedOptions,
    }));
    setLevel1AuthError(false);
  };

  const handleScopeSelectForLevel2 = (selectedOptions) => {
    setSelectedScopesForLevel2(selectedOptions);
    setFormData((prevFormData) => ({
      ...prevFormData,
      approvingAuthorityLevel2: selectedOptions,
    }));
    setLevel2AuthError(false);
  };

  const handleScopeSelectForLevel3 = (selectedOptions) => {
    setSelectedScopesForLevel3(selectedOptions);
    setFormData((prevFormData) => ({
      ...prevFormData,
      approvingAuthorityLevel3: selectedOptions,
    }));
    setLevel3AuthError(false);
  };

  const handleScopeSelectForLevel4 = (selectedOptions) => {
    setSelectedScopesForLevel4(selectedOptions);
    setFormData((prevFormData) => ({
      ...prevFormData,
      approvingAuthorityLevel4: selectedOptions,
    }));
    setLevel4AuthError(false);
  };

  const handleWorkAccomplished = (data) => {
    if (data || data === "") {
      setErrorFields({ ...errorFields, workAccomplished: false });
      const element = document.getElementById("workAccomplished");
      element.classList.remove("error-border");
      setWorkAccomplished(data);
      // setCharacterCountForWorkAccomplished(data.length)
      setFormData((prevFormData) => ({
        ...prevFormData,
        workAccomplished: data,
      }));
    }
  };

  const handleReason = (data) => {
    if (data || data === "") {
      setErrorFields({ ...errorFields, reason: false });
      const element = document.getElementById("reason");
      element.classList.remove("error-border");
      setReason(data);
      // setCharacterCountForReason(data.length);
      setFormData((prevFormData) => ({
        ...prevFormData,
        reason: data,
      }));
    }
  };


  // const handleAssignedStatus = (text) => {
  //   setAssignedStatus(text);
  //   setFormData((prevFormData) => ({
  //     ...prevFormData,
  //     assignedStatus: text,
  //   }));
  // };

  const resetWFHForm = (e) => {
    setSelectedDate("");
    setSelectedToDate("");
    setReason("");
    setWorkAccomplished("");
    if (readOnlyFlag == 1) {
    setSelectedScopesForLevel1(approvingAuthorityListLevel1);
    setSelectedScopesForLevel2(approvingAuthorityListLevel2);
    setSelectedScopesForLevel3(approvingAuthorityListLevel3);
    setSelectedScopesForLevel4(approvingAuthorityListLevel4);
    }
    else{
      setSelectedScopesForLevel1([]);
      setSelectedScopesForLevel2([]);
      setSelectedScopesForLevel3([]);
      setSelectedScopesForLevel4([]);
    }
    resetFormDynamic();
    getDefaultFormData();
  };

  const resetFormDynamic = () => {
    dataObject.map((item) => {
      if (item.enabled) {
        setErrorFields({ ...errorFields, [item.compDesc]: false });
        const element = document.getElementById(item.compDesc);
        if (element) {
          element.classList.remove("error-border");
        }
      }
    });
    setLevel1AuthError(false);
    setLevel2AuthError(false);
    setLevel3AuthError(false);
    setLevel4AuthError(false);
  };

  useEffect(() => {
    getDefaultFormData();
  }, []);

  useEffect(() => {
    if (selectedDate === "") {
      setShowCalendarIconFromDate(true);
    }
    if (selectedToDate === "") {
      setShowCalendarIconToDate(true);
    }
  }, [selectedDate, selectedToDate]);

  useEffect(() => {
    const dataConfiguration = {
      selectedDate: {
        onChangeHandler: handleFromDateChange,
        filterDate: isFromDateEnabled,
        selected: fromDateDisplay,
        showCalendarIcon: showCalendarIconFromDate,
      },
      selectedToDate: {
        onChangeHandler: handleToDateChange,
        filterDate: isToDateEnabled,
        selected: toDateDisplay,
        showCalendarIcon: showCalendarIconFromDate,
      },
      reason: {
        onChangeHandler: handleReason,
        placeholder: "Enter reason",
        // charactersCount: characterCountForReason,
        maxLength: 50,
      },
      assignedStatus: {
        disabled: true,
      },
      workAccomplished: {
        onChangeHandler: handleWorkAccomplished,
        placeholder: "Enter work accomplished",
        // charactersCount: characterCountForWorkAccomplished,
        maxLength: maxLength,
      },
      approvingAuthorityLevel1: {
        options: approvingAuthorityListLevel1,
        updateSelection: handleScopeSelectForLevel1,
        selectedValues: selectedScopesForLevel1,
        hasSelectAll: true,
        disableSearch: true,
        error: level1AuthError,
        disabled: readOnlyFlag===1,
      },
      approvingAuthorityLevel2: {
        options: approvingAuthorityListLevel2,
        updateSelection: handleScopeSelectForLevel2,
        selectedValues: selectedScopesForLevel2,
        hasSelectAll: true,
        disableSearch: true,
        error: level2AuthError,
        disabled: readOnlyFlag===1,
      },
      approvingAuthorityLevel3: {
        options: approvingAuthorityListLevel3,
        updateSelection: handleScopeSelectForLevel3,
        selectedValues: selectedScopesForLevel3,
        hasSelectAll: true,
        disableSearch: true,
        error: level3AuthError,
        disabled: readOnlyFlag===1,
      },
      approvingAuthorityLevel4: {
        options: approvingAuthorityListLevel4,
        updateSelection: handleScopeSelectForLevel4,
        selectedValues: selectedScopesForLevel4,
        hasSelectAll: true,
        disableSearch: true,
        error: level4AuthError,
        disabled: readOnlyFlag===1,
      },
    };
    setDataConfig(dataConfiguration);
  }, [
    selectedDate,
    selectedToDate,
    level1AuthError,
    level2AuthError,
    level3AuthError,
    level4AuthError,
    constantValueLevel,
  ]);

  useEffect(() => {
    const getScreenComponentDetails = async () => {
      const data = {
        id: null,
        fkScreenId: 3,
        compLabel: null,
        compType: null,
        compDesc: null,
        orderNo: null,
        isEnabled: null,
      };

      await axios
        .post(
          `${END_POINT.ltsConfigURL}/screen-component-config/get-screen-componentsByName`,
          data
        )
        .then((response) => {
          const Data = [];
          response.data[0].data?.map((item) => {
            if (item.compDesc === "approvingAuthorityLevel1") {
              item.enabled = constantValueLevel > 0 ? true : false;
            }
            if (item.compDesc === "approvingAuthorityLevel2") {
              item.enabled = constantValueLevel > 1 ? true : false;
            } else if (item.compDesc === "approvingAuthorityLevel3") {
              item.enabled = constantValueLevel > 2 ? true : false;
            } else if (item.compDesc === "approvingAuthorityLevel4") {
              item.enabled = constantValueLevel > 3 ? true : false;
            }
            Data.push(item);
          });
          let filteredData = Data.filter((item) => item.enabled === true);
          setDataObject(filteredData);
        })
        .catch((error) => console.log(error));
    };
    getScreenComponentDetails();
  }, [constantValueLevel]);

  const getDefaultFormData = () => {
    let data = {};
    dataObject.map((item) => {
        data = {...data, [item.compDesc] : item.compType!=="MultiSelectDropDown"? "" : setPreselectedAuthorityValues(item)};
    });
    setFormData(data);
  };

  const setPreselectedAuthorityValues = (item)=>{
    if(readOnlyFlag===1){
      if(item.compDesc==="approvingAuthorityLevel1")return approvingAuthorityListLevel1;
      if(item.compDesc==="approvingAuthorityLevel2")return approvingAuthorityListLevel2;
      if(item.compDesc==="approvingAuthorityLevel3")return approvingAuthorityListLevel3;
      if(item.compDesc==="approvingAuthorityLevel4")return approvingAuthorityListLevel4;
    }
    else return [];
  }

  return (
    <div>
      <CommonDynamicComp
        header={header}
        dataObject={dataObject}
        dataConfig={dataConfig}
        formData={formData}
        setFormData={setFormData}
        submitHandler={handleWorkFromHomeSubmit}
        resetForm={resetWFHForm}
        reload={reload}
      ></CommonDynamicComp>
      <hr className="horizontalLine" />
      <div className="applyLeaveTable">
        <Card className="mt-3 me-2 mb-2">
          <Card.Header className="cardHeader">
            <div className="cardHeading">
              {appLables.applyWFH.headings.wfhStatus}
            </div>
          </Card.Header>
          <Card.Body>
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
          <ModalHeader>
            Approver Details{" "}
            <button
              type="button"
              class="btn-close btn-close-white"
              aria-label="Close"
              onClick={() => {
                setStatusDetailsModal(false);
              }}
            ></button>
          </ModalHeader>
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
                      <td>{item.statusName}</td>
                      <td>Level {item.approvedLevel}</td>
                      <td>{item.approvedDate}</td>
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
      </div>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default ApplyWFHDynamic;
