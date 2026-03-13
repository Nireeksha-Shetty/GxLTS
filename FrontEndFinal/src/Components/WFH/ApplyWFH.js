import React, { useEffect, useState } from "react";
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
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import { apiGet } from "../Util/Api";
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
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";

function ApplyWFH() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [assignedStatus, setAssignedStatus] = useState(true);
  const [workAccomplished, setWorkAccomplished] = useState("");
  const [load, setLoad] = useState(false);
  const [rowData, setRowData] = useState([]);
  const [loader, setLoader] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [authoritiesLoader, setAuthoritiesLoader] = useState(false);
  const [readOnlyFlag, setReadOnlyFlag] = useState(0);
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
  const [newJoineeEnabledConstantValue, setNewJoineeEnabledConstantValue] = useState();
  const [inDayConstantValue, setInDayConstantValue] = useState();
  const [constantValueLevel, setConstantValueLevel] = useState();

  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [reasonDetails, setReasonDetails] = useState("");
  const [reasonModal, setReasonModal] = useState(false);

  const [level1AuthError, setlevel1AuthError] = useState(false);
  const [level2AuthError, setlevel2AuthError] = useState(false);
  const [level3AuthError, setlevel3AuthError] = useState(false);
  const [level4AuthError, setlevel4AuthError] = useState(false);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedToDate, setSelectedToDate] = useState("");
  const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
    useState(true);
  const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);
  const [isNewJoiner, setIsNewJoiner] = useState(false);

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
    //  {
    //    headerName: appLables.applyWFH.labels.reason,
    //    field: "reason"
    //  },
    {
      headerName: appLables.applyWFH.labels.reason,
      valueGetter: (params) => params.data.reason,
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
          } else {
            console.log("No modal needed. Displaying full text:", wfhReason);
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
          <div
            style={{ display: "grid", placeItems: "center", height: "100%" }}
          >
            <i
              class="fa fa-info-circle"
              style={{ cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                getApprovarDetails(params.data.id);
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const getApprovarDetails = async (id) => {
    setIsLoading(true);
    try {
      const response = await apiGet(
        `${END_POINT.ltsWFHURL}/work-from-home/get-work-from-home-status-with-approver/${id}`
      );
      if (response.data != null) {
        setStatusDetails(response.data);
      }
    } catch (error) {
      console.error(error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    const getAllWFHRequests = async () => {
      setIsLoading(true);
      try {
        const response = await apiGet(
          `${END_POINT.ltsWFHURL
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

  const approvingAuthorityValidation = () => {
    let isValid = true;
    if (constantValueLevel === 1 && selectedScopesForLevel1.length === 0) {
      return (isValid = false);
    } else if (
      constantValueLevel === 2 &&
      (selectedScopesForLevel1.length === 0 ||
        selectedScopesForLevel2.length === 0)
    ) {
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
    if (constantValueLevel === 1) {
      if (selectedScopesForLevel1.length === 0) {
        setlevel1AuthError(true);
      }
    } else if (constantValueLevel === 2) {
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

  const applyForm = async () => {
    if (validateForm()) {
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
            `${END_POINT.ltsWFHURL
            }/work-from-home/apply-work-from-home/${localStorage.getItem(
              "empCode"
            )}`,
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
              resetForm();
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

  const validateForm = (status) => {
    let isValid = true;
    let authorityValidation = approvingAuthorityValidation();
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
    }
    // else if (handleWorkAccomplished(workAccomplished)) {
    //   NotifyUser(
    //     appLables.generic.labels.error,
    //     "Work Accomplished must have maximum 1000 charecters"
    //   );
    //   isValid = false;
    // } else if (handleReason(reason)) {
    //   NotifyUser(
    //     appLables.generic.labels.error,
    //     "Reason must have maximum 5000 charecters"
    //   );
    //   isValid = false;
    // }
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

  // const calculateFromEnabledDates = (enabledConstantValue) => {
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios
          .get(`${END_POINT.ltsUserURL}/api/user/get-user-by-empCode/${localStorage.getItem(
            "empCode"
          )}`)

        const userData = response.data.data;

        const currentDate = new Date();
        const joiningDate = new Date(userData.joiningDate);
        const differenceInDays = Math.floor((currentDate - joiningDate) / (1000 * 60 * 60 * 24));

        if (differenceInDays < 15) {
          setIsNewJoiner(true);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchData();
  }, []);
  const calculateFromEnabledDates = (enabledConstantValue, isNewJoiner, newJoineeEnabledConstantValue) => {
    const currentDate = startOfDay(new Date());
    let enabledDates = [];
    let date = currentDate;

    if (isNewJoiner) {
      while (enabledDates.length < newJoineeEnabledConstantValue) {
        if (!isSaturday(date) && !isSunday(date)) {
          enabledDates.push(addDays(date, 0));
        }
        date = subDays(date, 1);
        if (date.getFullYear() < currentDate.getFullYear() - 1) {
          break;
        }
      }
    } else {
      while (enabledDates.length < enabledConstantValue) {
        if (!isSaturday(date) && !isSunday(date)) {
          enabledDates.push(addDays(date, 0));
        }
        date = subDays(date, 1);
        if (date.getFullYear() < currentDate.getFullYear() - 1) {
          break;
        }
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

  const enabledFromDatesList = calculateFromEnabledDates(enabledConstantValue, isNewJoiner, newJoineeEnabledConstantValue);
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
    if (!date) {
      setSelectedDate("");
      setSelectedToDate("");
      setToDate("");
      setFromDate("");
      setShowCalendarIconFromDate(true);
      return;
    }
    else {
      setErrorFields({ ...errorFields, selectedDate: false, selectedToDate: false });

      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0");
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      // setSelectedToDate("");
      setToDate(formattedDate);
      setSelectedToDate(date);
      setSelectedDate(date);
      setFromDate(formattedDate);
      setShowCalendarIconFromDate(false);
  };
}

  const handleToDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, selectedToDate: false });
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0");
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setSelectedToDate(date);
      setToDate(formattedDate);
      setShowCalendarIconToDate(false);
    } else {
      setSelectedToDate("");
      setToDate("");
      setShowCalendarIconToDate(true);
    }
  };

  useEffect(() => {
    const getWfoSystemConfig = async () => {
      try {
        const response = await axios.get(
          `${END_POINT.ltsConfigURL}/common/get-system-config-by-module-name/WFH`
        );

        if (response.data.data != null && response.data.data.length > 0) {
          // Extracting and updating state for each system config
          const applyInDayConfig = response.data.data.find(
            (config) => config.constantName === "WFH_APPLY_IN_DAY"
          );
          if (applyInDayConfig) {
            setInDayConstantValue(applyInDayConfig.constantValue);
          }

          const enableDaysConfig = response.data.data.find(
            (config) => config.constantName === "WFH_APPLY_ENABLE_DAYS"
          );
          if (enableDaysConfig) {
            setEnabledConstantValue(enableDaysConfig.constantValue);
          }

          const newJoineeEnableDaysConfig = response.data.data.find(
            (config) => config.constantName === "NEW_JOINEE_WFH_APPLY_ENABLE_DAYS"
          );
          if (newJoineeEnableDaysConfig) {
            setNewJoineeEnabledConstantValue(newJoineeEnableDaysConfig.constantValue);
          }
        }
      } catch (error) {
        console.log(error);
      }
    };

    getWfoSystemConfig();
  }, []);

  useEffect(() => {
    const getAllApprovingAuthorities = async () => {
      setAuthoritiesLoader(true);
      await axios
        .get(
          `${END_POINT.ltsUserURL
          }/api/user-approver/get-all-user-approver/${localStorage.getItem(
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
              label: item.firstName + " " + item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel1(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel1(userdata);
            }
          }
          if (response.data.data.approverLevel2 != null) {
            const userdata = response.data.data.approverLevel2.map((item) => ({
              label: item.firstName + " " + item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel2(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel2(userdata);
            }
          }
          if (response.data.data.approverLevel3 != null) {
            const userdata = response.data.data.approverLevel3.map((item) => ({
              label: item.firstName + " " + item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel3(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel3(userdata);
            }
          }
          if (response.data.data.approverLevel4 != null) {
            const userdata = response.data.data.approverLevel4.map((item) => ({
              label: item.firstName + " " + item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel4(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel4(userdata);
            }
          }
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setAuthoritiesLoader(false);
        })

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
    const trimmedValue = text.slice(0, 300);
    setWorkAccomplished(trimmedValue);
    // let flag = false;
    // if (text.length > maxLength) {
    //   flag = true;
    // }
    // setWorkAccomplished(text);
    // setCharacterCountForWorkAccomplished(text.length);
    // return flag;
  };
  const characterCountForWorkAccomplished = workAccomplished.length;
  const isMaxLimitReachedForWorkAccomplished =
    characterCountForWorkAccomplished === 300;

  const handleReason = (text) => {
    if (text.trim() !== "") {
      setErrorFields({ ...errorFields, reason: false });
      const element = document.getElementById("reason");
      if (element) {
        element.classList.remove("error-border");
      }
    }
    const trimmedValue = text.slice(0, 50);
    setReason(trimmedValue);
    // let flag = false;
    // console.log("Length", text.length);
    // if (text.length > maxLength) {
    //   flag = true;
    // }
    // setReason(text);
    // setCharacterCountForReason(text.length);
    // return flag;
  };
  const characterCountForReason = reason.length;
  const isMaxLimitReachedForReason = characterCountForReason === 50;

  const resetForm = (e) => {
    setReason("");
    setWorkAccomplished("");
    setSelectedDate("");
    setSelectedToDate("");
    validateForm("reset");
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

  useEffect(() => {
    if (selectedDate === "") {
      setShowCalendarIconFromDate(true);
    }
    if (selectedToDate === "") {
      setShowCalendarIconToDate(true);
    }
  }, [selectedDate, selectedToDate]);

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
                    <Col md={7}>
                      <CustomReactDatePicker
                        id="selectedDate"
                        name="selectedDate"
                        selected={selectedDate}
                        onChange={handleFromDateChange}
                        filterDate={isFromDateEnabled}
                        className="custom-datepicker"
                        isClearable={selectedDate ? true : false}
                        autoComplete="off"
                        showCalendarIcon={showCalendarIconFromDate}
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
                    <Col md={7}>
                      <CustomReactDatePicker
                        id="selectedToDate"
                        name="selectedToDate"
                        selected={selectedToDate}
                        onChange={handleToDateChange}
                        filterDate={isToDateEnabled}
                        className="custom-datepicker"
                        isClearable={selectedToDate ? true : false}
                        autoComplete="off"
                        minDate={new Date(selectedDate)}
                        showCalendarIcon={showCalendarIconToDate}
                        disabled={!selectedDate}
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
                        {appLables.applyWFH.labels.reason}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <input
                        type="text"
                        id="reason"
                        class="form-control form-control-sm"
                        placeholder="Enter Reason"
                        name="reason"
                        value={reason}
                        onChange={(e) => {
                          handleReason(e.target.value);
                        }}
                        maxLength={50}
                      />
                      <p
                        style={{
                          fontSize: "x-small",
                          float: "right",
                          marginRight: "5px",
                        }}
                      >
                        {isMaxLimitReachedForReason
                          ? "Maximum count reached 50/50"
                          : `${characterCountForReason}/50 characters filled`}
                      </p>
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.applyWFH.labels.assignedStatus}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <input
                        type="text"
                        id="assignedStatus"
                        class="form-control form-control-sm"
                        name="assignedStatus"
                        value="Non Billable"
                        onChange={(e) => {
                          setAssignedStatus(e.target.value);
                        }}
                        disabled={assignedStatus}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-2">
                <Col md={12}>
                  <Row>
                    <Col md={3} className="discriptionLabel">
                      <label>
                        {appLables.applyWFH.labels.workAccomplished}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={9} className="discriptionTest">
                      <textarea
                        // className="h-100 description rows={2}"
                        id="workAccomplished"
                        name="workAccomplished"
                        placeholder="Enter Work Accomplished"
                        value={workAccomplished}
                        onChange={(e) => {
                          handleWorkAccomplished(e.target.value);
                        }}
                        // maxLength={300}
                        style={{ width: "100%" }}
                      ></textarea>
                      <p style={{ fontSize: "x-small", float: "right" }}>
                        {isMaxLimitReachedForWorkAccomplished
                          ? "Maximum count reached 300/300"
                          : `${characterCountForWorkAccomplished}/300 characters filled`}
                      </p>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <hr
                className="mb-3 mt-1"
                style={{ width: "99%", backgroundColor: "black" }}
              />
              <Row className="mb-3">
                {constantValueLevel === 1 && (
                  <Col md={6}>
                    <Row className="mb-2">
                      <Col md={5}>
                        <label>
                          {appLables.applyWFH.labels.selectedScopesForLevel1}:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={7}>
                        <MultiSelectDropDown
                          className={`${level1AuthError ? "error-border-multi-select" : ""
                            } multi-select rmsc`}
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

                {constantValueLevel === 2 && (
                  <>
                    <Form>
                      <Row className="mt-3">
                        <Col md={6}>
                          <Row className="mb-2">
                            <Col md={5}>
                              <label>
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel1
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${level1AuthError
                                  ? "error-border-multi-select"
                                  : ""
                                  } multi-select rmsc`}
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
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel2
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${level2AuthError
                                  ? "error-border-multi-select"
                                  : ""
                                  } multi-select rmsc`}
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
                    </Form>
                  </>
                )}

                {constantValueLevel === 3 && (
                  <>
                    <Form>
                      <Row className="mt-2">
                        <Col md={6}>
                          <Row className="mb-2">
                            <Col md={5}>
                              <label>
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel1
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${level1AuthError
                                  ? "error-border-multi-select"
                                  : ""
                                  } multi-select rmsc`}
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
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel2
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${level2AuthError
                                  ? "error-border-multi-select"
                                  : ""
                                  } multi-select rmsc`}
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
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel3
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${level3AuthError
                                  ? "error-border-multi-select"
                                  : ""
                                  } multi-select rmsc`}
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

                {constantValueLevel === 4 && (
                  <>
                    <Form>
                      <Row className="mt-2">
                        <Col md={6}>
                          <Row className="mb-2">
                            <Col md={5}>
                              <label>
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel1
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${level1AuthError
                                  ? "error-border-multi-select"
                                  : ""
                                  } multi-select rmsc`}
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
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel2
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${level2AuthError
                                  ? "error-border-multi-select"
                                  : ""
                                  } multi-select rmsc`}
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
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel3
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${level3AuthError
                                  ? "error-border-multi-select"
                                  : ""
                                  } multi-select rmsc`}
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
                                {
                                  appLables.applyWFH.labels
                                    .selectedScopesForLevel4
                                }
                                :<span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={7}>
                              <MultiSelectDropDown
                                className={`${level4AuthError
                                  ? "error-border-multi-select"
                                  : ""
                                  } multi-select rmsc`}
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
                  <button
                    class="compoffApplyButton"
                    onClick={(e) => {
                      e.preventDefault();
                      applyForm(e);
                      // resetForm();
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
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
      <hr style={{ width: "99%" }} />

      <Card className="mt-3 me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">
            {appLables.applyWFH.headings.wfhStatus}{" "}
          </div>
        </Card.Header>
        <Card.Body style={{ marginRight: "10px" }}>
          <AgGrid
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

      <Modal
        className="approverDetailsModal"
        show={statusDetailsModal}
        onHide={() => {
          setStatusDetailsModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>
          Approver Details{" "}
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
      <Spinner loading={isLoading || authoritiesLoader} />
    </div>
  );
}

export default ApplyWFH;
