import React, { useEffect, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import {
  Button,
  Card,
  Col,
  Form,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Table,
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notifications/NotifyUser";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import Spinner from "../Spinner/Spinner";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import "react-datepicker/dist/react-datepicker.css";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";

function ApplyLeaves() {
  const [leaveCategory, setleaveCategory] = useState("");
  const [leaveType, setleaveType] = useState("");
  const [leaveDescription, setleaveDescription] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [toDate, setToDate] = useState("");
  const [leaveCategoryList, setLeaveCategoryList] = useState([]);
  const [lopCycleList, setLopCycleList] = useState([]);
  const [leaveTypeList, setLeaveTypeList] = useState([]);
  const [file, setFile] = useState(null);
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
  const [holidayDates, setHolidayDates] = useState([]);
  const [rowData, setRowData] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const [authoritiesLoader, setAuthoritiesLoader] = useState(false);
  const [error, setError] = useState(false);
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [confirmationModalFor0Balance, setConfirmationModalFor0Balance] =
    useState(false);
  const { handleSubmit } = useForm({});
  const [load, setLoad] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [constantValue, setConstantValue] = useState(0);
  const [readOnlyFlag, setReadOnlyFlag] = useState(0);
  const [balanceForLeaveType, setBalanceForLeaveType] = useState();
  const [limitForLeaveType, setLimitForLeaveType] = useState();
  const [balanceLeaveList, setBalanceLeaveList] = useState([]);
  const [leaveLimitList, setLeaveLimitList] = useState([]);
  const [level1AuthError, setLevel1AuthError] = useState(false);
  const [level2AuthError, setLevel2AuthError] = useState(false);
  const [level3AuthError, setLevel3AuthError] = useState(false);
  const [level4AuthError, setLevel4AuthError] = useState(false);
  const [heading, setHeading] = useState("");
  const [employeeListForApprover, setEmployeeListForApprover] = useState([]);
  const [employeeName, setEmployeeName] = useState("");
  const [employeeNameText, setEmployeeNameText] = useState("");
  const [allowApplyingForOthers, setAllowApplyingForOthers] = useState(false);
  const [applyFor, setApplyFor] = useState(false);
  const [loggedInRole, setLoggedInRole] = useState(
    localStorage.getItem("loggedInRole")
  );
  const [loggedInUser, setLoggedInUser] = useState(
    localStorage.getItem("empCode")
  );
  const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
    useState(true);
  const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [descriptionDetails, setDescriptionDetails] = useState("");
  const [descriptionDetailsModal, setDescriptionDetailsModal] = useState(false);
  const [dataCollected, setDataCollected] = useState(false);
  const [lopSelected, setLopSelected] = useState(false);
  const [uploadDocument, setUploadDocument] = useState(false);
  const [selectedLopCycle, setSelectedLopCycle] = useState("");
  const [medicalLeaveConstant, setMedicalLeaveConstant] = useState("");

  const columnDefs = [
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveSubCategory",
      // tooltipField: "leaveType.leaveSubCategory",
    },
    {
      headerName: appLables.applyLeaves.labels.appliedDate,
      field: "appliedDate",
      // tooltipField: "appliedDate",
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      // tooltipField: "fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
      // tooltipField: "toDate",
    },
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",
      // tooltipField: "noOfDays",
    },

    {
      headerName: appLables.generic.labels.empComment,
      cellRenderer: (params) => {
        const empComment = params.data.userComment;

        const displayEmpComment =
          empComment && empComment.length > 10
            ? `${empComment.substring(0, 10)}...`
            : empComment;

        const empCommentDetailsModal = () => {
          if (empComment && empComment.length > 10) {
            setDescriptionDetails(empComment);
            setHeading("Employee Comment");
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
            <div onClick={handleEmpCommentClick} style={{ cursor: "pointer" }}>
              {displayEmpComment}
            </div>
          </div>
        );
      },
    },

    {
      headerName: appLables.generic.labels.leaveDesc,
      cellRenderer: (params) => {
        const leaveDesc = params.data.leaveDesc;

        const displayDescription =
          leaveDesc && leaveDesc.length > 10
            ? `${leaveDesc.substring(0, 10)}...`
            : leaveDesc;

        const descriptionDetailsModal = () => {
          if (leaveDesc && leaveDesc.length > 10) {
            setDescriptionDetails(leaveDesc);
            setDescriptionDetailsModal(true);
            setHeading("Leave Description");
          } else {
            // console.log("No modal needed. Displaying full text:", leaveDesc);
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
      field: "leaveStatus",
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
                getLeaveStatus(params.data.id);
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const getLeaveStatus = async (id) => {
    try {
      setIsLoading(true);

      const response = await axios.get(
        `${END_POINT.ltsLeaveURL}/leave/get-all-leave-status-by-leave-id/${id}`
      );

      setStatusDetails(response.data.data);
      setIsLoading(false);
      setStatusDetailsModal(true);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const getAllLeaveCategory = async () => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-category`)
        .then((response) => {
          setLeaveCategoryList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLeaveCategory();
  }, []);

  useEffect(() => {
    const getAllLopCycle = async () => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-lop-cycle`)
        .then((response) => {
          setLopCycleList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLopCycle();
  }, []);

  useEffect(() => {
    const getAllHolidays = async () => {
      try {
        const response = await axios.get(
          `${END_POINT.holidayURL}/holiday/get-all-user-holiday-for-all-year/${loggedInUser}`
        );
        const holidays = response.data.data.map(
          (holiday) => holiday.holidayDate
        );
        setHolidayDates(holidays);
      } catch (error) {
        console.error(error);
      }
    };

    getAllHolidays();
  }, [loggedInUser]);

  useEffect(() => {
    const getAllApprovingAuthorities = async () => {
      setAuthoritiesLoader(true);
      await axios
        .get(
          `${END_POINT.ltsUserURL}/api/user-approver/get-all-user-approver/${loggedInUser}?moduleName=LEAVE&approverLevelConstantName=LEAVE_APPROVAL_LEVEL&approverSelectionConstantName=LEAVE_APPORVAL_SELECTION_FLAG`
        )
        .then((response) => {
          setConstantValue(response.data.data?.approverConstantValue);
          setReadOnlyFlag(response.data.data?.approverSelectionConstantValue);
          if (response.data.data?.approverLevel1 != null) {
            const userdata = response.data.data.approverLevel1.map((item) => ({
              label: item.firstName + " " + item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel1(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel1(userdata);
            }
          }
          if (response.data.data?.approverLevel2 != null) {
            const userdata = response.data.data.approverLevel2.map((item) => ({
              label: item.firstName + " " + item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel2(userdata);
            if (response.data.data?.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel2(userdata);
            }
          }
          if (response.data.data?.approverLevel3 != null) {
            const userdata = response.data.data.approverLevel3.map((item) => ({
              label: item.firstName + " " + item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel3(userdata);
            if (response.data.data.approverSelectionConstantValue == 1) {
              setSelectedScopesForLevel3(userdata);
            }
          }
          if (response.data.data?.approverLevel4 != null) {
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
  }, [loggedInUser]);

  useEffect(() => {
    setIsLoading(true);
    const fetchUserDetails = async () => {
      try {
        const response = await axios.get(
          `${END_POINT.ltsLeaveURL}/leave/get-all-leave-of-user/${loggedInUser}`
        );
        setRowData(response.data.data);
        setDataCollected(true);
      } catch (error) {
        console.error("Error fetching user details:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserDetails();
  }, [load, loggedInUser]);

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

  useEffect(() => {
    const getMedicalLeaveSystemConfig = async () => {
      try {
        const response = await axios.get(
          `${END_POINT.ltsConfigURL}/common/get-system-config-by-moduleName-constantName/LEAVE/LEAVE_DURATION_FOR_MEDICAL_DOCUMENT`
        );

        setMedicalLeaveConstant(response.data.data.constantValue);
      } catch (error) {
        console.log(error);
      }
    };

    getMedicalLeaveSystemConfig();
  }, []);

  const handleLeaveSubmit = async () => {
    if (validateForm()) {

      let level1 = constantValue >= 1? selectedScopesForLevel1.map((item) => item.value) : [];
      let level2 = constantValue >= 2? selectedScopesForLevel2.map((item) => item.value) : [];
      let level3 = constantValue >= 3? selectedScopesForLevel3.map((item) => item.value) : [];
      let level4 = constantValue >= 4? selectedScopesForLevel4.map((item) => item.value) : [];

      const formData = {
        cycleId: selectedLopCycle,
        leaveId: leaveType,
        fromDate: fromDate,
        toDate: toDate,
        empCode: loggedInUser,
        leaveDesc: leaveDescription,
        managerId: level1,
        accountHeadId: level2,
        indiaHeadId: level3,
        hrHeadId: level4,
      };
      const data = new FormData();
      data.append(
        "leaveRequest",
        new Blob([JSON.stringify(formData)], { type: "application/json" })
      );
      if (file) data.append("file", file);
      setIsLoading(true)
      await axios
        .post(
          `${END_POINT.ltsLeaveURL}/leave/add-leave/${localStorage.getItem(
            "empCode"
          )}/${loggedInRole}`,
          data,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        )
        .then((response) => {
          if (response.data.message === "Leave applied successfully") {
            setLoad(!load);
            if (dataCollected) {
              setTimeout(() => {
                NotifyUser(
                  appLables.generic.labels.success,
                  response.data.message
                );
              }, 500);
              setDataCollected(false);
            }

            resetForm();
          } else if (
            response.data.message ===
              "Insufficient leave balance to apply this leave" &&
            (leaveType === 1 || leaveType === 2 || leaveType === 3)
          ) {
            if (balanceForLeaveType == 0 || balanceForLeaveType < 0) {
              setConfirmationModalFor0Balance(true);
            } else {
              setConfirmationModal(true);
            }
          } else if (
            response.data.message ===
            "This special leave has already been taken."
          ) {
            NotifyUser(appLables.generic.labels.warn, response.data.message);
          } else if (
            response.data.message ===
            "Duration is greater than the duration allowed"
          ) {
            NotifyUser(appLables.generic.labels.warn, response.data.message);
          } else {
            NotifyUser(appLables.generic.labels.warn, response.data.message);
          }
          resetFormErrors();
        })
        .catch((error) => {
          console.log(error);
          NotifyUser(appLables.generic.labels.error, error);
        });
        setIsLoading(false)
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      const allowedFileTypes = ["image/jpeg", "image/png", "application/pdf"];
      const isFileTypeAllowed = allowedFileTypes.includes(file.type);

      if (isFileTypeAllowed) {
        setFile(file);
      } else {
        NotifyUser(
          appLables.generic.labels.error,
          "Please upload a valid image (.jpeg, .jpg, .png) or PDF file."
        );
        e.target.value = null;
      }
    }
  };

  const handleNegetiveLeaveAdd = async () => {
    let level1 = selectedScopesForLevel1.map((item) => item.value);
    let level2 = selectedScopesForLevel2.map((item) => item.value);
    let level3 = selectedScopesForLevel3.map((item) => item.value);
    let level4 = selectedScopesForLevel4.map((item) => item.value);
    if (validateForm()) {
      const formData = {
        leaveId: leaveType,
        fromDate: fromDate,
        toDate: toDate,
        empCode: loggedInUser,
        leaveDesc: leaveDescription,
        managerId: level1,
        accountHeadId: level2,
        indiaHeadId: level3,
        hrHeadId: level4,
      };
      const data = new FormData();
      data.append(
        "leaveRequest",
        new Blob([JSON.stringify(formData)], { type: "application/json" })
      );
      if (file) data.append("file", file);
      setIsLoading(true)
      await axios
        .post(
          `${
            END_POINT.ltsLeaveURL
          }/leave/add-negetive-leave/${localStorage.getItem(
            "empCode"
          )}/${loggedInRole}`,
          data,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        )
        .then((response) => {
          if (response.data.message === "Leave applied successfully") {
            setLoad(!load);
            if (dataCollected) {
              setTimeout(() => {
                NotifyUser(
                  appLables.generic.labels.success,
                  response.data.message
                );
              }, 500);
              setDataCollected(false);
            }
            resetForm();
          } else if (
            response.data.message ===
            "Insufficient negetive leave balance to apply this leave"
          ) {
            NotifyUser(appLables.generic.labels.warn, response.data.message);
          } else {
            NotifyUser(appLables.generic.labels.error, response.data.message);
          }
          resetFormErrors();
        })
        .catch((error) => {
          console.log(error);
          NotifyUser(appLables.generic.labels.error, error);
        });
        setIsLoading(false)
    }
  };
  const approvingAuthorityValidation = () => {
    let isValid = true;
    if (constantValue === 1 && selectedScopesForLevel1.length === 0) {
      return (isValid = false);
    } else if (
      constantValue === 2 &&
      (selectedScopesForLevel1.length === 0 ||
        selectedScopesForLevel2.length === 0)
    ) {
      return (isValid = false);
    } else if (
      constantValue === 3 &&
      (selectedScopesForLevel1.length === 0 ||
        selectedScopesForLevel2.length === 0 ||
        selectedScopesForLevel3.length === 0)
    ) {
      return (isValid = false);
    } else if (
      constantValue === 4 &&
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
    if (constantValue >= 1 && selectedScopesForLevel1.length === 0) {
      setLevel1AuthError(true);
    }
    if (constantValue >= 2 && selectedScopesForLevel2.length === 0) {
      setLevel2AuthError(true);
    }
    if (constantValue >= 3 && selectedScopesForLevel3.length === 0) {
      setLevel3AuthError(true);
    }
    if (constantValue >= 4 && selectedScopesForLevel4.length === 0) {
      setLevel4AuthError(true);
    }
  };

  const validateForm = () => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};
    let errorMessage;

    let authorityValidation = approvingAuthorityValidation();

    if (applyFor === true && employeeName === "") {
      errorMessage = "Please fill mandatory fields";
      errorFields.employeeName = true;
      isValid = false;
    }

    if (lopSelected === true && selectedLopCycle === "") {
      errorMessage = "Please fill mandatory fields";
      errorFields.lopCycle = true;
      isValid = false;
    }

    if (uploadDocument === true && file === null) {
      errorMessage = "Please fill mandatory fields";
      errorFields.lopCycle = true;
      isValid = false;
    }

    if (
      leaveCategory === "" ||
      leaveType === "" ||
      fromDateDisplay === "" ||
      toDateDisplay === "" ||
      leaveDescription === "" ||
      authorityValidation === false
    ) {
      Object.assign(errorFields, {
        leaveCategory: leaveCategory === "",
        leaveType: leaveType === "",
        fromDateDisplay: fromDateDisplay === "",
        toDateDisplay: toDateDisplay === "",
        leaveDescription: leaveDescription === "",
      });
      errorMessage = "Please fill mandatory fields";
      if (authorityValidation === false) {
        approvingAuthorityErrorHandler();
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

      if (!isFromDateYearValid && !isToDateYearValid) {
        errorMessage = "Please enter valid date";
        Object.assign(errorFields, {
          fromDateDisplay: true,
          toDateDisplay: true,
        });
        isValid = false;
      } else if (!isFromDateYearValid) {
        errorMessage = "Please enter valid date";
        errorFields.fromDateDisplay = true;
        isValid = false;
      } else if (!isToDateYearValid) {
        errorMessage = "Please enter valid date";
        errorFields.toDateDisplay = true;
        isValid = false;
      }
    }

    setError(hasError);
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

  const handleLeaveDescription = (text) => {
    if (text.trim() !== "") {
      setErrorFields({ ...errorFields, leaveDescription: false });
      const element = document.getElementById("leaveDescription");
      if (element) {
        element.classList.remove("error-border");
      }
    }
    const trimmedValue = text.slice(0, 300);
    setleaveDescription(trimmedValue);
    // return flag;
  };

  const characterCount = leaveDescription.length;
  const isMaxLimitReached = characterCount === 300;
  
  const getLeaveCategoryOptionList = () => {
    let optionsSource = [];
    leaveCategoryList.map((leave) =>
      optionsSource.push({
        key: leave.id,
        value: leave.id,
        text: leave.leaveCategory,
      })
    );
    return optionsSource;
  };

  const getLopCycleOptionList = () => {
    let optionsSource = [];
    lopCycleList.map((cycle) =>
      optionsSource.push({
        key: cycle.id,
        value: cycle.id,
        text: cycle.cycleName,
      })
    );
    return optionsSource;
  };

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

  const getLeaveTypeByLeaveCategory = async (categoryId) => {
    await axios
      .get(
        `${
          END_POINT.ltsLeaveURL
        }/leave/get-all-leave-sub-category-by-gender/${localStorage.getItem(
          "empCode"
        )}/${categoryId}`
      )
      .then((response) => {
        setLeaveTypeList(response.data.data);
      })
      .catch((error) => console.log(error));
  };

  const leaveCategoryHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, leaveCategory: false });
      setleaveCategory(data.value);
      getLeaveTypeByLeaveCategory(data.value);
    } else {
      setLeaveTypeList([]);
      setleaveCategory("");
    }
  };

  const lopCycleHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, lopCycle: false });
      setSelectedLopCycle(data.value);
    } else {
      setSelectedLopCycle("");
    }
  };

  const calculateDurationInDays = (fromDateObj, toDateObj, excludeDates) => {
    let durationInDays = 0;
    let currentDate = new Date(fromDateObj);
    while (currentDate <= toDateObj) {
      const dayOfWeek = currentDate.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        const currentDateStr = currentDate.toISOString().split("T")[0];
        if (!excludeDates.includes(currentDateStr)) {
          durationInDays++;
        }
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return durationInDays;
  };

  const leaveTypeHandler = (e, data) => {
    if (!data.value) {
      setleaveType("");
      setFile(null);
      setUploadDocument(false);
      return;
    }
    if (data.value === 4) {
      setLopSelected(true);
    } else if (
      data.value === 2 &&
      fromDateDisplay !== "" &&
      toDateDisplay !== ""
    ) {
      const toDateObj = new Date(toDateDisplay);
      const fromDateObj = new Date(fromDateDisplay);
      const excludeDates = datesOneDayBefore;
      const durationInDays = calculateDurationInDays(
        fromDateObj,
        toDateObj,
        excludeDates
      );
      if (durationInDays >= medicalLeaveConstant) {
        setUploadDocument(true);
      } else {
        setFile(null);
        setUploadDocument(false);
      }
    } else {
      setLopSelected(false);
      setFile(null);
      setUploadDocument(false);
    }
    setErrorFields({ ...errorFields, leaveType: false });
    setleaveType(data.value);
    const isLeaveCategoryOneOrThree =
      leaveCategory === 1 || leaveCategory === 3;
    if (isLeaveCategoryOneOrThree) {
      getLeaveBalanceForType();
    } else {
      getLeaveLimitForRole();
    }
  };

  const resetForm = (e) => {
    setleaveCategory("");
    setleaveType("");
    setleaveDescription("");
    setFromDateDisplay("");
    setToDateDisplay("");
    setSelectedLopCycle("");
    setLopSelected(false);
    setUploadDocument(false);
    setFile(null);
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
    if (applyFor) {
      setEmployeeName("");
      setLoggedInRole(localStorage.getItem("loggedInRole"));
      setLoggedInUser(localStorage.getItem("empCode"));
    }
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
    let fields = [];
    if (applyFor) {
      setErrorFields({
        leaveCategory: false,
        leaveType: false,
        fromDateDisplay: false,
        toDateDisplay: false,
        leaveDescription: false,
        approvingAuthority: false,
        employeeName: false,
      });
      fields = [
        "leaveCategory",
        "leaveType",
        "fromDateDisplay",
        "toDateDisplay",
        "leaveDescription",
        "approvingAuthority",
        "employeeName",
      ];
    } else {
      setErrorFields({
        leaveCategory: false,
        leaveType: false,
        fromDateDisplay: false,
        toDateDisplay: false,
        leaveDescription: false,
        approvingAuthority: false,
      });
      fields = [
        "leaveCategory",
        "leaveType",
        "fromDateDisplay",
        "toDateDisplay",
        "leaveDescription",
        "approvingAuthority",
      ];
    }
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

  const handleFromDateChange = (date) => {
    if (!date) {
      setFromDateDisplay("");
      setToDateDisplay("");
      setToDate("");
      setFromDate("");
      setShowCalendarIconFromDate(true);
      setFile(null);
      setUploadDocument(false);
      return;
    }
    setErrorFields({ ...errorFields, fromDateDisplay: false });
    const inputDate = new Date(date);
    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, "0");
    const day = String(inputDate.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;
    setFromDateDisplay(date);
    setFromDate(formattedDate);
    setShowCalendarIconFromDate(false);

    if (toDateDisplay !== "" && leaveType === 2) {
      const fromDateObj = new Date(date);
      const toDateObj = new Date(toDateDisplay);
      const excludeDates = datesOneDayBefore;
      const durationInDays = calculateDurationInDays(
        fromDateObj,
        toDateObj,
        excludeDates
      );

      if (durationInDays >= medicalLeaveConstant) {
        setUploadDocument(true);
      } else {
        setFile(null);
        setUploadDocument(false);
      }
    }
  };

  const handleToDateChange = (date) => {
    if (!date) {
      setToDateDisplay("");
      setToDate("");
      setShowCalendarIconToDate(true);
      setFile(null);
      setUploadDocument(false);
      return;
    }

    setErrorFields({ ...errorFields, toDateDisplay: false });

    const inputDate = new Date(date);
    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, "0");
    const day = String(inputDate.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;

    setToDateDisplay(date);
    setToDate(formattedDate);
    setShowCalendarIconToDate(false);

    if (fromDateDisplay !== "" && leaveType === 2) {
      const fromDateObj = new Date(fromDateDisplay);
      const toDateObj = new Date(date);
      const excludeDates = datesOneDayBefore;

      const durationInDays = calculateDurationInDays(
        fromDateObj,
        toDateObj,
        excludeDates
      );

      if (durationInDays >= medicalLeaveConstant) {
        setUploadDocument(true);
      } else {
        setFile(null);
        setUploadDocument(false);
      }
    }
  };

  const datesOneDayBefore = [];

  for (const holiday of holidayDates) {
    const date = new Date(holiday);
    date.setDate(date.getDate() - 1);
    datesOneDayBefore.push(date.toISOString().split("T")[0]);
  }

  const getLeaveBalanceForType = async () => {
    try {
      const response = await axios.get(
        `${END_POINT.ltsLeaveURL}/leave/get-leave-balance/${loggedInUser}`
      );
      setBalanceLeaveList(response.data.data);
    } catch (error) {
      console.error("Error fetching leave balance:", error);
    }
  };

  const getLeaveLimitForRole = async () => {
    try {
      const response = await axios.get(
        `${END_POINT.ltsLeaveURL}/leave/get-leave-limit-of-user/${loggedInRole}`
      );
      setLeaveLimitList(response.data.data);
    } catch (error) {
      console.error("Error fetching leave balance:", error);
    }
  };

  useEffect(() => {
    balanceLeaveList.map((item) => {
      if (item.leaveId === leaveType) {
        setBalanceForLeaveType(item.balanceLeave);
      }
      return null;
    });
  }, [balanceLeaveList, leaveType]);

  useEffect(() => {
    leaveLimitList.map((item) => {
      if (item.leaveId === leaveType) {
        setLimitForLeaveType(item.limitAllowed);
      }
      return null;
    });
  }, [leaveLimitList, leaveType]);

  const balanceLeaves = () => {
    if (leaveCategory === 1 || leaveCategory === 3) {
      if (
        leaveType === 1 ||
        leaveType === 2 ||
        leaveType === 3 ||
        leaveType === 9
      ) {
        if (balanceForLeaveType != null) {
          return true;
        } else return false;
      } else return false;
    } else return false;
  };

  const LeaveLimits = () => {
    if (leaveCategory === 2) {
      if (
        leaveType === 5 ||
        leaveType === 6 ||
        leaveType === 7 ||
        leaveType === 8
      ) {
        if (limitForLeaveType != null) {
          return true;
        } else return false;
      } else return false;
    } else return false;
  };

  useEffect(() => {
    const getLoggedInRole = () => {
      if (
        loggedInRole === "Project Manager" ||
        loggedInRole === "Department Head" ||
        loggedInRole === "Admin 2"
      ) {
        setAllowApplyingForOthers(true);
      }
    };

    getLoggedInRole();
  }, [loggedInRole]);

  const getEmployeeForApprover = async () => {
    if (loggedInRole === "Project Manager" || loggedInRole === "Admin 2") {
      await axios
        .get(
          `${END_POINT.ltsUserURL}/api/user-approver/get-all-employee-for-approver/${loggedInUser}`
        )
        .then((response) => {
          if (response.data.data != null) {
            setEmployeeListForApprover(response.data.data);
          }
        })
        .catch((error) => console.log(error));
    } else if (loggedInRole === "Department Head") {
      await axios
        .get(
          `${END_POINT.ltsUserURL}/api/user-approver/get-all-employee-for-department-head/${loggedInUser}`
        )
        .then((response) => {
          if (response.data.data != null) {
            setEmployeeListForApprover(response.data.data);
          }
        })
        .catch((error) => console.log(error));
    }
  };

  const getEmployeesOptionList = () => {
    let optionsSource = [];
    employeeListForApprover.map((employee) =>
      optionsSource.push({
        key: employee.id,
        value: employee.id,
        text: employee.firstName + " " + employee.lastName,
        empCode: employee.empCode,
      })
    );
    return optionsSource;
  };

  const employeeNameHanlder = (e, data) => {
    if (data.value) {
      setleaveCategory("");
      setleaveType("");
      setErrorFields({ ...errorFields, employeeName: false });
      setEmployeeName(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setEmployeeNameText(item.text);
          setLoggedInUser(item.empCode);
          getRoleByEmpCode(item.empCode);
        }
      });
    } else {
      setLoggedInRole(localStorage.getItem("loggedInRole"));
      setLoggedInUser(localStorage.getItem("empCode"));
      setEmployeeName("");
    }
  };

  const getRoleByEmpCode = async (empCode) => {
    await axios
      .get(`${END_POINT.ltsUserURL}/api/role/get-roles-by-empCode/${empCode}`)
      .then((response) => {
        if (response.data.data != null) {
          setLoggedInRole(response.data.data[0].roleName);
        }
      })
      .catch((error) => console.log(error));
  };

  useEffect(() => {
    resetForm();
  }, [applyFor]);

  useEffect(() => {
    if (fromDateDisplay === "") {
      setShowCalendarIconFromDate(true);
    }
    if (toDateDisplay === "") {
      setShowCalendarIconToDate(true);
    }
  }, [fromDateDisplay, toDateDisplay]);

  const filterDate = (date) => {
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const formattedDate = date.toISOString().split("T")[0];
    const isHoliday = datesOneDayBefore.includes(formattedDate);
    if (leaveType === 4) {
      const currentDate = new Date();
      currentDate.setDate(currentDate.getDate() - 1);

      const sixMonthsLater = new Date();
      sixMonthsLater.setMonth(currentDate.getMonth() + 6);

      return (
        !isWeekend &&
        !isHoliday &&
        date >= currentDate &&
        date <= sixMonthsLater
      );
    }

    return !isWeekend && !isHoliday;
  };

  const handleRemoveFile = () => {
    setFile(null);
    // Optionally, you can clear the file input
    const fileInput = document.getElementById("file");
    if (fileInput) {
      fileInput.value = "";
    }
  };

  return (
    <div>
      <Card className="me-2 mt-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">
            {appLables.applyLeaves.headings.applyLeaves}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(handleLeaveSubmit)}>
              {allowApplyingForOthers && (
                <Row className="mb-2">
                  <Col md={6} className="mb-3">
                    <Row>
                      <Col md={1}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          name="applyFor"
                          value="applyFor"
                          id="applyFor"
                          onClick={(e) => {
                            getEmployeeForApprover();
                            setApplyFor(e.target.checked);
                          }}
                        />
                      </Col>
                      <Col md={5}>
                        <label className="checkBoxLabel">
                          Apply for Others
                        </label>
                      </Col>
                    </Row>
                  </Col>
                  {applyFor ? (
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            {appLables.applyLeaves.labels.employeeName}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={7}>
                          <SearchableDropDown
                            name="employeeName"
                            id="employeeName"
                            value={employeeName}
                            options={getEmployeesOptionList()}
                            onChange={employeeNameHanlder}
                          />
                        </Col>
                      </Row>
                    </Col>
                  ) : null}
                </Row>
              )}

              <Row
                style={{
                  marginBottom: balanceLeaves() || LeaveLimits() ? "" : "22px",
                }}
              >
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.applyLeaves.labels.leaveCategory}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <SearchableDropDown
                        name="leaveCategory"
                        id="leaveCategory"
                        value={leaveCategory}
                        options={getLeaveCategoryOptionList()}
                        onChange={leaveCategoryHandler}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.generic.labels.leaveType}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <SearchableDropDown
                        name="leaveType"
                        id="leaveType"
                        value={leaveType}
                        options={getLeaveTypeOptionList()}
                        onChange={leaveTypeHandler}
                        disabled={!leaveCategory}
                      />

                      {LeaveLimits() && (
                        <text
                          style={{
                            fontSize: "x-small",
                            padding: "0px",
                            margin: "0px",
                            marginLeft: "3px",
                          }}
                          className={"positiveLeaveBalance"}
                        >
                          Limit allowed: {limitForLeaveType}
                        </text>
                      )}
                      {balanceLeaves() && (
                        <text
                          style={{
                            fontSize: "x-small",
                            padding: "0px",
                            margin: "0px",
                            marginLeft: "3px",
                          }}
                          className={
                            balanceForLeaveType > 0
                              ? "positiveLeaveBalance"
                              : "negativeLeaveBalance"
                          }
                        >
                          {applyFor
                            ? `${
                                employeeNameText ?? "Employee"
                              } available balance: ${
                                balanceForLeaveType ?? "N/A"
                              }`
                            : `Your available balance: ${
                                balanceForLeaveType ?? "N/A"
                              }`}
                        </text>
                      )}
                    </Col>
                  </Row>
                </Col>
              </Row>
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
                        id="fromDateDisplay"
                        selected={fromDateDisplay}
                        onChange={handleFromDateChange}
                        filterDate={filterDate}
                        className="custom-datepicker"
                        isClearable={fromDateDisplay ? true : false}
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
                        id="toDateDisplay"
                        selected={toDateDisplay}
                        onChange={handleToDateChange}
                        filterDate={filterDate}
                        className="custom-datepicker"
                        isClearable={toDateDisplay ? true : false}
                        autoComplete="off"
                        minDate={new Date(fromDateDisplay)}
                        showCalendarIcon={showCalendarIconToDate}
                        disabled={!fromDateDisplay}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>

              <Row
                style={{
                  marginBottom: lopSelected || uploadDocument ? "" : "14px",
                }}
              >
                <Col md={12}>
                  <Row>
                    <Col md={3} className="discriptionLabel">
                      <label>
                        {appLables.generic.labels.leaveDesc}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={9} className="discriptionTest">
                      <textarea
                        placeholder="Enter leave description"
                        id="leaveDescription"
                        name="leaveDescription"
                        value={leaveDescription}
                        onChange={(e) => {
                          handleLeaveDescription(e.target.value);
                        }}
                        style={{ width: "100%" }}
                      ></textarea>
                      <p
                        style={{
                          fontSize: "x-small",
                          float: "right",
                          // color: isMaxLimitReached ? "red" : "green",
                        }}
                      >
                        {isMaxLimitReached
                          ? "Maximum count reached 300/300"
                          : `${characterCount}/300 characters filled`}
                      </p>
                    </Col>
                  </Row>
                </Col>
              </Row>
              {lopSelected && (
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={5}>
                        <label>
                          {appLables.applyLeaves.labels.LOPCycle}:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={7}>
                        <SearchableDropDown
                          name="lopCycle"
                          id="lopCycle"
                          value={selectedLopCycle}
                          options={getLopCycleOptionList()}
                          onChange={lopCycleHandler}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
              )}
              {uploadDocument && (
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={5}>
                        <label>
                          {appLables.applyLeaves.labels.uploadDocument}:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={7}>
                        <div className="d-flex align-items-center">
                          <input
                            type="file"
                            id="file"
                            name="file"
                            className="custom-file-input"
                            // ref={fileInputRef}
                            accept="image/*, application/pdf"
                            onChange={handleFileChange}
                            multiple={false}
                          />
                          {file && (
                            <button
                              type="button"
                              style={{
                                fontSize: "9px",
                                border: "0.5px solid lightgrey",
                              }}
                              class="btn-close btn-close-black"
                              aria-label="Close"
                              onClick={handleRemoveFile}
                            ></button>
                          )}
                        </div>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              )}
              <hr className="mb-3 mt-2" style={{ width: "96%" }} />
              {constantValue >= 1 && (
                <Form>
                  <Row className=" mt-2 mb-3">
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            {appLables.applyLeaves.labels.approvingAuthL1}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={7}>
                          <MultiSelectDropDown
                            className={`${
                              level1AuthError ? "error-border-multi-select" : ""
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

                    {constantValue >= 2 && (
                      <Col md={6}>
                        <Row>
                          <Col md={5}>
                            <label>
                              {appLables.applyLeaves.labels.approvingAuthL2}:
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
                              options={approvingAuthorityListLevel2}
                              updateSelection={handleScopeSelectForLevel2}
                              // selectedValues={selectedScopesForLevel2}
                              selectedValues={selectedScopesForLevel2}
                              hasSelectAll={true}
                              disableSearch={true}
                              disabled={readOnlyFlag === 1}
                            />
                          </Col>
                        </Row>
                      </Col>
                    )}
                  </Row>

                  <Row className="mt-2 mb-3">
                    {constantValue >= 3 && (
                      <Col md={6}>
                        <Row>
                          <Col md={5}>
                            <label>
                              {appLables.applyLeaves.labels.approvingAuthL3}:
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
                              options={approvingAuthorityListLevel3}
                              updateSelection={handleScopeSelectForLevel3}
                              // selectedValues={selectedScopesForLevel3}
                              selectedValues={selectedScopesForLevel3}
                              hasSelectAll={true}
                              disableSearch={true}
                              disabled={readOnlyFlag === 1}
                            />
                          </Col>
                        </Row>
                      </Col>
                    )}

                    {constantValue >= 4 && (  
                      <Col md={6}>
                        <Row>
                          <Col md={5}>
                            <label>
                              {appLables.applyLeaves.labels.approvingAuthL4}:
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
                              options={approvingAuthorityListLevel4}
                              updateSelection={handleScopeSelectForLevel4}
                              // selectedValues={selectedScopesForLevel4}
                              selectedValues={selectedScopesForLevel4}
                              hasSelectAll={true}
                              disableSearch={true}
                              disabled={readOnlyFlag === 1}
                            />
                          </Col>
                        </Row>
                      </Col>
                    )}
                  </Row>
                </Form>
              )}

              <Row style={{ textAlign: "right" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginLeft: "8px",
                  }}
                >
                  <button className="compoffApplyButton">
                    {appLables.generic.buttons.apply}
                  </button>
                  &emsp;
                  <button
                    className="compoffResetButton"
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

      <div className="applyLeaveTable">
        <Card className="mt-3 me-2 mb-2">
          <Card.Header className="cardHeader">
            <div className="cardHeading">
              {appLables.leavesHistory.headings.leavesHistory}
            </div>
          </Card.Header>
          <Card.Body style={{ marginRight: "10px", marginLeft: "10px" }}>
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
      </div>
      <Modal
        id="delete"
        show={confirmationModal}
        onHide={() => setConfirmationModal(false)}
        centered
      >
        <ModalHeader>Apply Leave</ModalHeader>
        <ModalBody className="p-3">
          <text>
            Your current balance is {balanceForLeaveType}. Would you like to
            take negetive leave?
          </text>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              handleNegetiveLeaveAdd();
              setConfirmationModal(false);
            }}
          >
            Yes
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setConfirmationModal(false)}
          >
            No
          </Button>
        </ModalFooter>
      </Modal>
      <Modal
        id="delete"
        show={confirmationModalFor0Balance}
        onHide={() => setConfirmationModalFor0Balance(false)}
        centered
      >
        <ModalHeader>Apply Leave</ModalHeader>
        <ModalBody className="p-3">
          <text>
            You have insufficient leave balance for this leave type. Applying
            leave will lead to a negative balance. Do you still want to apply?
          </text>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              handleNegetiveLeaveAdd();
              setConfirmationModalFor0Balance(false);
            }}
          >
            Yes
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setConfirmationModalFor0Balance(false)}
          >
            No
          </Button>
        </ModalFooter>
      </Modal>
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
            <text></text>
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
      <Spinner loading={isLoading || authoritiesLoader} />
    </div>
  );
}

export default ApplyLeaves;
