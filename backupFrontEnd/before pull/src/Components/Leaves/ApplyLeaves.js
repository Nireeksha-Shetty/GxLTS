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
  const [approvingAuthority, setApprovingAuthority] = useState("");
  const [leaveCategoryList, setLeaveCategoryList] = useState([]);
  const [leaveTypeList, setLeaveTypeList] = useState([]);
  const [approvingAuthorityList, setApprovingAuthorityList] = useState([]);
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
  const [selectedLeaveType, setSelectedLeaveType] = useState({});
  const [rowData, setRowData] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [confirmationModalFor0Balance, setConfirmationModalFor0Balance] =
    useState(false);
  const [selectedApprovingAuthority, setSelectedApprovingAuthority] = useState(
    {}
  );
  const { handleSubmit } = useForm({});
  const maxLength = 5000;
  const [load, setLoad] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [constantValue, setConstantValue] = useState(0);
  const [balanceForLeaveType, setBalanceForLeaveType] = useState();
  const [limitForLeaveType, setLimitForLeaveType] = useState();
  const [balanceLeaveList, setBalanceLeaveList] = useState([]);
  const [leaveLimitList, setLeaveLimitList] = useState([]);
  const [level1AuthError, setlevel1AuthError] = useState(false);
  const [level2AuthError, setlevel2AuthError] = useState(false);
  const [level3AuthError, setlevel3AuthError] = useState(false);
  const [level4AuthError, setlevel4AuthError] = useState(false);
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
          // style={{ display: "grid", placeItems: "center", height: "100%" }}
          >
            <i
              class="fa fa-info-circle"
              style={{ cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                getLeaveStatus(params.data.id);
                // setStatusDetails(params.data.leaveStatusFlux)
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const getLeaveStatus = async (id) => {
    setIsLoading(true);
    await axios
      .get(
        `${END_POINT.ltsLeaveURL}/leave/get-all-leave-status-by-leave-id/${id}`
      )
      .then((response) => {
        console.log(response.data.data);
        setStatusDetails(response.data.data);
        setIsLoading(false);
      })
      .catch((error) => console.log(error));
    setIsLoading(false);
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
      await axios
        .get(
          `${END_POINT.ltsUserURL}/api/user-approver/get-all-user-approver/${loggedInUser}/LEAVE/LEAVE_APPROVAL_LEVEL`
        )
        .then((response) => {
          setConstantValue(response.data.data.constantValue);
          console.log(response.data.data);
          if (response.data.data.approverLevel1 != null) {
            const userdata = response.data.data.approverLevel1.map((item) => ({
              label: item.firstName + item.lastName,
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
  }, [loggedInUser]);

  // useEffect(() => {
  //   const getAllApprovalLevel = async () => {
  //     await axios
  //       .get(
  //         `${END_POINT.ltsLeaveURL}/leave/get-leave-approval-constant/LEAVE/LEAVE_APPROVAL_LEVEL`
  //       )
  //       .then((response) => {
  //         if (response.data.data != null) {
  //           setConstantValue(response.data.data.constantValue);
  //         }
  //       })
  //       .catch((error) => console.log(error));
  //   };
  //   getAllApprovalLevel();
  // }, []);

  useEffect(() => {
    setIsLoading(true);
    const fetchUserDetails = async () => {
      await axios
        .get(
          `${END_POINT.ltsLeaveURL}/leave/get-all-leave-of-user/${loggedInUser}`
        )
        .then((response) => {
          setRowData(response.data.data);
          setIsLoading(false);
        });
      setIsLoading(false);
    };
    fetchUserDetails();
  }, [load, loggedInUser]);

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

  const handleLeaveSubmit = async () => {
    if (validateForm()) {
      let level1 = selectedScopesForLevel1.map((item) => item.value);
      let level2 = selectedScopesForLevel2.map((item) => item.value);
      let level3 = selectedScopesForLevel3.map((item) => item.value);
      let level4 = selectedScopesForLevel4.map((item) => item.value);
      const data = {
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
      await axios
        .post(
          `${END_POINT.ltsLeaveURL}/leave/add-leave/${localStorage.getItem(
            "empCode"
          )}/${loggedInRole}`,
          data
        )
        .then((response) => {
          if (response.data.data.message === "Leave added successfully") {
            setLoad(!load);
            NotifyUser(
              appLables.generic.labels.success,
              response.data.data.message
            );
            resetForm();
          } else if (
            response.data.data.message ===
              "Insufficient leave balance to apply this leave" &&
            (leaveType == 1 || leaveType == 2 || leaveType == 3)
          ) {
            if (balanceForLeaveType == 0 || balanceForLeaveType < 0) {
              setConfirmationModalFor0Balance(true);
            } else {
              setConfirmationModal(true);
            }
          } else if (
            response.data.data.message === "You have already taken this leave"
          ) {
            NotifyUser(
              appLables.generic.labels.warn,
              response.data.data.message
            );
          } else if (
            response.data.data.message ===
            "Duration is greater than the duration allowed"
          ) {
            NotifyUser(
              appLables.generic.labels.warn,
              response.data.data.message
            );
          } else {
            NotifyUser(
              appLables.generic.labels.warn,
              response.data.data.message
            );
          }
          resetFormErrors();
        })
        .catch((error) => {
          console.log(error);
          NotifyUser(appLables.generic.labels.error, error);
        });
    }
  };

  const handleNegetiveLeaveAdd = async () => {
    let level1 = selectedScopesForLevel1.map((item) => item.value);
    let level2 = selectedScopesForLevel2.map((item) => item.value);
    let level3 = selectedScopesForLevel3.map((item) => item.value);
    let level4 = selectedScopesForLevel4.map((item) => item.value);
    if (validateForm()) {
      const data = {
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
      await axios
        .post(
          `${
            END_POINT.ltsLeaveURL
          }/leave/add-negetive-leave/${localStorage.getItem(
            "empCode"
          )}/${loggedInRole}`,
          data
        )
        .then((response) => {
          if (response.data.data.message === "Leave applied successfully") {
            setLoad(!load);
            NotifyUser(
              appLables.generic.labels.success,
              response.data.data.message
            );
            resetForm();
          } else if (
            response.data.data.message ===
            "Insufficient negetive leave balance to apply this leave"
          ) {
            NotifyUser(
              appLables.generic.labels.warn,
              response.data.data.message
            );
          } else {
            NotifyUser(
              appLables.generic.labels.error,
              response.data.data.message
            );
          }
          resetFormErrors();
        })
        .catch((error) => {
          console.log(error);
          NotifyUser(appLables.generic.labels.error, error);
        });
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
    if (constantValue === 1) {
      if (selectedScopesForLevel1.length === 0) {
        setlevel1AuthError(true);
      }
    } else if (constantValue === 2) {
      if (selectedScopesForLevel1.length === 0) {
        setlevel1AuthError(true);
      }
      if (selectedScopesForLevel2.length === 0) {
        setlevel2AuthError(true);
      }
    } else if (constantValue === 3) {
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

      if (isValid) {
        const fromDate = new Date(fromDateDisplay);
        const toDate = new Date(toDateDisplay);

        if (fromDate > toDate) {
          errorMessage = "To date should be greater than or equal to from date";
          errorFields.toDateDisplay = true;
          isValid = false;
        }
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

  // const validateForm = () => {
  //   let isValid = true;
  //   let hasError = false;
  //   let errorFields = {};
  //   let authorityValidation = approvingAuthorityValidation();
  //   if (applyFor === true && employeeName === "") {
  //     NotifyUser(
  //       appLables.generic.labels.error,
  //       "Please fill mandatory fields"
  //     );
  //     if (employeeName === "") {
  //       errorFields.employeeName = true;
  //     }
  //   }
  //   if (
  //     leaveCategory === "" ||
  //     leaveType === "" ||
  //     fromDateDisplay === "" ||
  //     toDateDisplay === "" ||
  //     leaveDescription === "" ||
  //     authorityValidation === false
  //   ) {
  //     NotifyUser(
  //       appLables.generic.labels.error,
  //       "Please fill mandatory fields"
  //     );

  //     if (leaveCategory === "") {
  //       errorFields.leaveCategory = true;
  //     }
  //     if (leaveType === "") {
  //       errorFields.leaveType = true;
  //     }
  //     if (fromDateDisplay === "") {
  //       errorFields.fromDateDisplay = true;
  //     }
  //     if (toDateDisplay === "") {
  //       errorFields.toDateDisplay = true;
  //     }
  //     if (leaveDescription === "") {
  //       errorFields.leaveDescription = true;
  //     }
  //     if (authorityValidation === false) {
  //       approvingAuthorityErrorHandler();
  //     }
  //     isValid = false;
  //   }

  //   if (isValid) {
  //     const yearPattern = /^(202[4-9]|[2-9]\d{3})$/;
  //     const isFromDateYearValid = yearPattern.test(
  //       new Date(fromDateDisplay).getFullYear().toString()
  //     );
  //     const isToDateYearValid = yearPattern.test(
  //       new Date(toDateDisplay).getFullYear().toString()
  //     );

  //     if (!isFromDateYearValid && !isToDateYearValid) {
  //       NotifyUser(appLables.generic.labels.error, "Please enter valid date");
  //       errorFields.fromDateDisplay = true;
  //       errorFields.toDateDisplay = true;
  //       isValid = false;
  //     } else if (!isFromDateYearValid) {
  //       NotifyUser(appLables.generic.labels.error, "Please enter valid date");
  //       errorFields.fromDateDisplay = true;
  //       isValid = false;
  //     } else if (!isToDateYearValid) {
  //       NotifyUser(appLables.generic.labels.error, "Please enter valid date");
  //       errorFields.toDateDisplay = true;
  //       isValid = false;
  //     }

  //     if (isValid) {
  //       const fromDate = new Date(fromDateDisplay);
  //       const toDate = new Date(toDateDisplay);

  //       if (fromDate > toDate) {
  //         errorFields.toDateDisplay = true;
  //         NotifyUser(
  //           appLables.generic.labels.error,
  //           "To date should be greater than or equal to from date"
  //         );
  //         isValid = false;
  //       }
  //     }
  //   }

  //   setError(hasError);
  //   Object.keys(errorFields).forEach((fieldName) => {
  //     const element = document.getElementById(fieldName);
  //     if (element) {
  //       if (errorFields[fieldName]) {
  //         element.classList.add("error-border");
  //       } else {
  //         element.classList.remove("error-border");
  //       }
  //     }
  //   });

  //   return isValid;
  // };

  const handleLeaveDescription = (text) => {
    // let flag = false;
    // if (text.length > maxLength) {
    //   flag = true;
    // }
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
        `${END_POINT.ltsLeaveURL}/leave/get-all-leave-sub-category-by-category/${categoryId}`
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

  const leaveTypeHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, leaveType: false });
      setleaveType(data.value);
      if (leaveCategory == 1) {
        getLeaveBalanceForType();
      } else {
        getLeaveLimitForRole();
      }
    } else {
      setleaveType("");
    }
  };

  const resetForm = (e) => {
    setleaveCategory("");
    setleaveType("");
    setleaveDescription("");
    setFromDateDisplay("");
    setToDateDisplay("");
    setSelectedScopesForLevel1([]);
    setSelectedScopesForLevel2([]);
    setSelectedScopesForLevel3([]);
    setSelectedScopesForLevel4([]);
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
    setlevel1AuthError(false);
    setlevel2AuthError(false);
    setlevel3AuthError(false);
    setlevel4AuthError(false);

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const handleFromDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, fromDateDisplay: false });
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0");
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setFromDateDisplay(date);
      setFromDate(formattedDate);
      setShowCalendarIconFromDate(false);
    } else {
      setFromDateDisplay("");
      setFromDate("");
      setShowCalendarIconFromDate(true);
    }
  };
  const handleToDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, toDateDisplay: false });

      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0");
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setToDateDisplay(date);
      setToDate(formattedDate);
      setShowCalendarIconToDate(false);
    } else {
      setToDateDisplay("");
      setToDate("");
      setShowCalendarIconToDate(true);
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
    if (leaveCategory === 1) {
      if (leaveType === 1 || leaveType === 2 || leaveType === 3) {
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

  useEffect(() => {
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
    getEmployeeForApprover();
  }, []);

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
    return !isWeekend && !isHoliday;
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
                {/* {balanceLeaves() && (
                      <Col md={2}>
                        <Row>
                          <Col>
                            <label
                              className={
                                balanceForLeaveType > 0
                                  ? "positiveLeaveBalance"
                                  : "negativeLeaveBalance"
                              }
                            >
                              Balance: {balanceForLeaveType}
                            </label>
                          </Col>
                        </Row>
                      </Col>
                    )} */}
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
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>

              <Row className="mb-3">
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
                <hr className="mb-3 mt-2" style={{ width: "96%" }} />
                {constantValue == 1 && (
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
                                level1AuthError
                                  ? "error-border-multi-select"
                                  : ""
                              } multi-select rmsc`}
                              options={approvingAuthorityListLevel1}
                              updateSelection={handleScopeSelectForLevel1}
                              selectedValues={selectedScopesForLevel1}
                              hasSelectAll={true}
                              disableSearch={true}
                            />
                          </Col>
                        </Row>
                      </Col>
                    </Row>
                  </Form>
                )}

                {constantValue == 2 && (
                  <>
                    <Form>
                      <Row className="mt-2 mb-3">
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
                                  level1AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                options={approvingAuthorityListLevel1}
                                updateSelection={handleScopeSelectForLevel1}
                                selectedValues={selectedScopesForLevel1}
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
                {constantValue == 3 && (
                  <>
                    <Form>
                      <Row className="mt-2 mb-3">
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
                                  level1AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                options={approvingAuthorityListLevel1}
                                updateSelection={handleScopeSelectForLevel1}
                                selectedValues={selectedScopesForLevel1}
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
                                selectedValues={selectedScopesForLevel2}
                                hasSelectAll={true}
                                disableSearch={true}
                              />
                            </Col>
                          </Row>
                        </Col>
                      </Row>
                      <Row className="mt-2 mb-3">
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

                {constantValue == 4 && (
                  <>
                    <Form>
                      <Row className="mt-2 mb-3">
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
                                  level1AuthError
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                options={approvingAuthorityListLevel1}
                                updateSelection={handleScopeSelectForLevel1}
                                selectedValues={selectedScopesForLevel1}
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
                                selectedValues={selectedScopesForLevel2}
                                hasSelectAll={true}
                                disableSearch={true}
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
                                selectedValues={selectedScopesForLevel3}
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

              {/* {applyFor && (
                <>
                  <Row className="mb-3">
                    <Col md={5}>
                      <Row>
                        <Col md={5}>
                          <label>
                            {appLables.applyLeaves.labels.employeeName}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={6}>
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

                    <Col md={5}>
                      <Row>
                        <Col md={5}>
                          <label>
                            {appLables.applyLeaves.labels.leaveCategory}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={6}>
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

                    {balanceLeaves() && (
                      <Col md={2}>
                        <Row>
                          <Col>
                            <label
                              className={
                                balanceForLeaveType > 0
                                  ? "positiveLeaveBalance"
                                  : "negativeLeaveBalance"
                              }
                            >
                              Balance: {balanceForLeaveType}
                            </label>
                          </Col>
                        </Row>
                      </Col>
                    )}
                  </Row>
                  <Row className="mb-3">
                    <Col md={5}>
                      <Row>
                        <Col md={5}>
                          <label>
                            {appLables.generic.labels.leaveType}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={6}>
                          <SearchableDropDown
                            name="leaveType"
                            id="leaveType"
                            value={leaveType}
                            options={getLeaveTypeOptionList()}
                            onChange={leaveTypeHandler}
                            disabled={!leaveCategory}
                          />
                        </Col>
                      </Row>
                    </Col>

                    <Col md={5}>
                      <Row>
                        <Col md={5}>
                          <label>
                            {appLables.generic.labels.fromDate}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={6}>
                          <CustomReactDatePicker
                            id="fromDateDisplay"
                            selected={fromDateDisplay}
                            onChange={handleFromDateChange}
                            placeholderText="dd/mm/yyyy"
                            filterDate={filterDate}
                            className="custom-datepicker"
                            isClearable={fromDateDisplay ? true : false}
                            autoComplete="off"
                            showCalendarIcon={showCalendarIconFromDate}
                          />
                        </Col>
                      </Row>
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col md={5}>
                      <Row>
                        <Col md={5}>
                          <label>
                            {appLables.generic.labels.toDate}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={6}>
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
                          />
                        </Col>
                      </Row>
                    </Col>

                    <Col md={5}>
                      <Row>
                        <Col md={5}>
                          <label>
                            {appLables.generic.labels.leaveDesc}:
                            <span className="classification_star">*</span>
                          </label>
                        </Col>
                        <Col md={6}>
                          <textarea
                            placeholder="Enter leave description"
                            id="leaveDescription"
                            name="leaveDescription"
                            value={leaveDescription}
                            onChange={(e) => {
                              handleLeaveDescription(e.target.value);
                            }}
                          ></textarea>
                        </Col>
                      </Row>
                    </Col>
                  </Row>
                  {constantValue === 1 && (
                    <Row className="mb-3">
                      <Col md={5}>
                        <Row>
                          <Col md={5}>
                            <label>
                              {appLables.applyLeaves.labels.approvingAuthL1}:
                              <span className="classification_star">*</span>
                            </label>
                          </Col>
                          <Col md={6}>
                            <MultiSelectDropDown
                              className={
                                level1AuthError
                                  ? "error-border-multi-select"
                                  : ""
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
                    </Row>
                  )}

                  {constantValue === 2 && (
                    <Row className="mb-3">
                      <Col md={5}>
                        <Row>
                          <Col md={5}>
                            <label>
                              {appLables.applyLeaves.labels.approvingAuthL1}:
                              <span className="classification_star">*</span>
                            </label>
                          </Col>
                          <Col md={6}>
                            <MultiSelectDropDown
                              className={
                                level1AuthError
                                  ? "error-border-multi-select"
                                  : ""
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
                      <Col md={5}>
                        <Row>
                          <Col md={5}>
                            <label>
                              {appLables.applyLeaves.labels.approvingAuthL2}:
                              <span className="classification_star">*</span>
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
                  )}
                  {constantValue === 3 && (
                    <>
                      <Row className="mb-3">
                        <Col md={5}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {appLables.applyLeaves.labels.approvingAuthL1}:
                                <span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={6}>
                              <MultiSelectDropDown
                                className={
                                  level1AuthError
                                    ? "error-border-multi-select"
                                    : ""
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
                        <Col md={5}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {appLables.applyLeaves.labels.approvingAuthL2}:
                                <span className="classification_star">*</span>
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
                      <Row className="mb-3">
                        <Col md={5}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {appLables.applyLeaves.labels.approvingAuthL3}:
                                <span className="classification_star">*</span>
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
                    </>
                  )}

                  {constantValue === 4 && (
                    <>
                      <Row className="mb-3">
                        <Col md={5}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {appLables.applyLeaves.labels.approvingAuthL1}:
                                <span className="classification_star">*</span>
                              </label>
                            </Col>
                            <Col md={6}>
                              <MultiSelectDropDown
                                className={
                                  level1AuthError
                                    ? "error-border-multi-select"
                                    : ""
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
                        <Col md={5}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {appLables.applyLeaves.labels.approvingAuthL2}:
                                <span className="classification_star">*</span>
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
                      <Row className="mb-3">
                        <Col md={5}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {appLables.applyLeaves.labels.approvingAuthL3}:
                                <span className="classification_star">*</span>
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
                        <Col md={5}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {appLables.applyLeaves.labels.approvingAuthL4}:
                                <span className="classification_star">*</span>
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
                    </>
                  )}
                </>
              )} */}

              <Row style={{ textAlign: "right" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginLeft: "8px",
                  }}
                >
                  <button class="compoffApplyButton">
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

      <div className="applyLeaveTable">
        <Card className="mt-3 me-2 mb-2">
          <Card.Header className="cardHeader">
            <div className="cardHeading">
              {appLables.leavesHistory.headings.leavesHistory}
            </div>
          </Card.Header>
          <Card.Body style={{ marginRight: "10px", marginLeft: "10px" }}>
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

export default ApplyLeaves;
