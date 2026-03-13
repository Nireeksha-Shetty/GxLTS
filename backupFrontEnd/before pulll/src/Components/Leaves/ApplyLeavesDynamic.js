import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notifications/NotifyUser";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import Spinner from "../Spinner/Spinner";
import CommonDynamicComp from "../CommonComponents/CommonDynamicComp";
import { Table } from "semantic-ui-react";

function ApplyLeavesDynamic() {
  const [leaveCategory, setleaveCategory] = useState("");
  const [leaveType, setleaveType] = useState("");
  const [leaveDescription, setleaveDescription] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [toDate, setToDate] = useState("");
  const [leaveCategoryList, setLeaveCategoryList] = useState([]);
  const [leaveTypeList, setLeaveTypeList] = useState([]);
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
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [confirmationModalFor0Balance, setConfirmationModalFor0Balance] =
    useState(false);
  const [dataCollected, setDataCollected] = useState(false);
  const maxLength = 300;
  const [load, setLoad] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [constantValue, setConstantValue] = useState(4);
  const [readOnlyFlag, setReadOnlyFlag] = useState(0);
  const [balanceForLeaveType, setBalanceForLeaveType] = useState();
  const [balanceLeaveList, setBalanceLeaveList] = useState([]);
  const [leaveLimitList, setLeaveLimitList] = useState([]);
  const [limitForLeaveType, setLimitForLeaveType] = useState();
  const [level1AuthError, setLevel1AuthError] = useState(false);
  const [level2AuthError, setLevel2AuthError] = useState(false);
  const [level3AuthError, setLevel3AuthError] = useState(false);
  const [level4AuthError, setLevel4AuthError] = useState(false);
  const [employeeListForApprover, setEmployeeListForApprover] = useState([]);
  const [employeeName, setEmployeeName] = useState("");
  const [applyForOthersCheckBox, setApplyForOthersCheckBox] = useState(false);
  const [applyForOtherSelected, setApplyForOtherSelected] = useState(false);
  const [loggedInRole, setLoggedInRole] = useState(
    localStorage.getItem("loggedInRole")
  );
  const [loggedInUser, setLoggedInUser] = useState(
    localStorage.getItem("empCode")
  );
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [descriptionDetails, setDescriptionDetails] = useState("");
  const [descriptionDetailsModal, setDescriptionDetailsModal] = useState(false);
  const [heading, setHeading] = useState("");
  const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
    useState(true);
  const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);

  const [header, setHeader] = useState(
    appLables.applyLeaves.headings.applyLeaves
  );
  const [formData, setFormData] = useState({});
  const [dataObject, setDataObject] = useState([]);
  const [dataConfig, setDataConfig] = useState([]);
  const [reload, setReload] = useState(true);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveSubCategory",
      tooltipField: "leaveType.leaveSubCategory",
    },
    {
      headerName: appLables.applyLeaves.labels.appliedDate,
      field: "appliedDate",
      tooltipField: "appliedDate",
    },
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
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",
      tooltipField: "noOfDays",
    },

    {
      headerName: appLables.generic.labels.empComment,
      cellRenderer: (params) => {
        const empComment =
          params.data.leaveStatusFlux && params.data.leaveStatusFlux.length > 0
            ? params.data.leaveStatusFlux[0].userComment
            : null;

        const displayEmpComment =
          empComment && empComment.length > 10
            ? `${empComment.substring(0, 10)}...`
            : empComment;

        const empCommentDetailsModal = () => {
          if (empComment && empComment.length > 10) {
            setDescriptionDetails(empComment);
            setHeading("Employee Comment");
            setDescriptionDetailsModal(true);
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
            setHeading("Description");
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
      tooltipField: "leaveStatus",
    },

    {
      headerName: "View Approvers",
      cellRenderer: (params) => {
        return (
          <div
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
    setIsLoading(true);
    await axios
      .get(
        `${END_POINT.ltsLeaveURL}/leave/get-all-leave-status-by-leave-id/${id}`
      )
      .then((response) => {
        setStatusDetails(response.data.data);
        setIsLoading(false);
      })
      .catch((error) => console.log(error));
    setIsLoading(false);
  };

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
    setIsLoading(true);
    const getAllApprovingAuthorities = async () => {
      await axios
        .get(
          `${END_POINT.ltsUserURL}/api/user-approver/get-all-user-approver/${loggedInUser}?moduleName=LEAVE&approverLevelConstantName=LEAVE_APPROVAL_LEVEL&approverSelectionConstantName=LEAVE_APPORVAL_SELECTION_FLAG`
        )
        .then((response) => {
          setConstantValue(response.data.data.approverConstantValue);
          setReadOnlyFlag(response.data.data.approverSelectionConstantValue);
          if (response.data.data.approverLevel1 != null) {
            const userdata = response.data.data.approverLevel1.map((item) => ({
              label: item.firstName + " " + item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel1(userdata);
            if (response.data.data.approverSelectionConstantValue === 1) {
              setSelectedScopesForLevel1(userdata);
              setFormData((prevFormData) => ({
                ...prevFormData,
                approvingAuthorityLevel1: userdata,
              }));
            }
          }
          if (response.data.data.approverLevel2 != null) {
            const userdata = response.data.data.approverLevel2.map((item) => ({
              label: item.firstName + " " + item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel2(userdata);
            if (response.data.data.approverSelectionConstantValue === 1) {
              setSelectedScopesForLevel2(userdata);
              setFormData((prevFormData) => ({
                ...prevFormData,
                approvingAuthorityLevel2: userdata,
              }));
            }
          }
          if (response.data.data.approverLevel3 != null) {
            const userdata = response.data.data.approverLevel3.map((item) => ({
              label: item.firstName + " " + item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel3(userdata);
            if (response.data.data.approverSelectionConstantValue === 1) {
              setSelectedScopesForLevel3(userdata);
              setFormData((prevFormData) => ({
                ...prevFormData,
                approvingAuthorityLevel3: userdata,
              }));
            }
          }
          if (response.data.data.approverLevel4 != null) {
            const userdata = response.data.data.approverLevel4.map((item) => ({
              label: item.firstName + " " + item.lastName,
              value: item.id,
            }));
            setApprovingAuthorityListLevel4(userdata);
            if (response.data.data.approverSelectionConstantValue === 1) {
              setSelectedScopesForLevel4(userdata);
              setFormData((prevFormData) => ({
                ...prevFormData,
                approvingAuthorityLevel4: userdata,
              }));
            }
          }
          setIsLoading(false);
        })
        .catch((error) => console.log(error));
    };
    getAllApprovingAuthorities();
  }, [loggedInUser]);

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
          setDataCollected(true);
        });
      setIsLoading(false);
    };
    fetchUserDetails();
  }, [load, loggedInUser]);

  const handleScopeSelectForLevel1 = (selectedOptions) => {
    setSelectedScopesForLevel1(selectedOptions);
    setLevel1AuthError(false);
    setFormData((prevFormData) => ({
      ...prevFormData,
      approvingAuthorityLevel1: selectedOptions,
    }));
  };

  const handleScopeSelectForLevel2 = (selectedOptions) => {
    setSelectedScopesForLevel2(selectedOptions);
    setLevel2AuthError(false);
    setFormData((prevFormData) => ({
      ...prevFormData,
      approvingAuthorityLevel2: selectedOptions,
    }));
  };

  const handleScopeSelectForLevel3 = (selectedOptions) => {
    setSelectedScopesForLevel3(selectedOptions);
    setLevel3AuthError(false);
    setFormData((prevFormData) => ({
      ...prevFormData,
      approvingAuthorityLevel3: selectedOptions,
    }));
  };

  const handleScopeSelectForLevel4 = (selectedOptions) => {
    setSelectedScopesForLevel4(selectedOptions);
    setLevel4AuthError(false);
    setFormData((prevFormData) => ({
      ...prevFormData,
      approvingAuthorityLevel4: selectedOptions,
    }));
  };
  const handleLeaveSubmit = async () => {
    if (validateSubmitFormDynamic()) {
      let level1 = [];
      let level2 = [];
      let level3 = [];
      let level4 = [];
      if (readOnlyFlag == 1) {
        if (constantValue == 1) {
          level1 = selectedScopesForLevel1.map((item) => item.value);
        } else if (constantValue == 2) {
          level1 = selectedScopesForLevel1.map((item) => item.value);
          level2 = selectedScopesForLevel2.map((item) => item.value);
        } else if (constantValue == 3) {
          level1 = selectedScopesForLevel1.map((item) => item.value);
          level2 = selectedScopesForLevel2.map((item) => item.value);
          level3 = selectedScopesForLevel3.map((item) => item.value);
        } else if (constantValue == 4) {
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
            (leaveType == 1 || leaveType == 2 || leaveType == 3)
          ) {
            if (balanceForLeaveType == 0 || balanceForLeaveType < 0) {
              setConfirmationModalFor0Balance(true);
            } else {
              setConfirmationModal(true);
            }
          } else if (
            response.data.message === "You have already taken this leave"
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
          resetFormDynamic();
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
    if (validateSubmitFormDynamic()) {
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
          resetFormDynamic();
        })
        .catch((error) => {
          console.log(error);
          NotifyUser(appLables.generic.labels.error, error);
        });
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
        } else if (item === "approvingAuthorityLevel2" && constantValue > 1) {
          setLevel2AuthError(true);
        } else if (item === "approvingAuthorityLevel3" && constantValue > 2) {
          setLevel3AuthError(true);
        } else if (item === "approvingAuthorityLevel4" && constantValue > 3) {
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

  const validateLeaveDescription = (text) => {
    if (text.trim() !== "") {
      setErrorFields({ ...errorFields, leaveDescription: false });
      const element = document.getElementById("comments");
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

  const validateSubmitFormDynamic = () => {
    let isValid = true;
    let authorityValidation = approvingAuthorityValidationDynamic();
    dataObject.map((item) => {
      if (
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
    if (validateLeaveDescription(leaveDescription)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Leave Description must have maximum 1000 characters"
      );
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
        NotifyUser(appLables.generic.labels.error, "Please enter valid date");
        setErrorFields({ ...errorFields, fromDateDisplay: true });
        setErrorFields({ ...errorFields, toDateDisplay: true });
        isValid = false;
      } else if (!isFromDateYearValid) {
        NotifyUser(appLables.generic.labels.error, "Please enter valid date");
        setErrorFields({ ...errorFields, fromDateDisplay: true });
        isValid = false;
      } else if (!isToDateYearValid) {
        NotifyUser(appLables.generic.labels.error, "Please enter valid date");
        setErrorFields({ ...errorFields, toDateDisplay: true });
        isValid = false;
      }

      if (isValid) {
        const fromDate = new Date(fromDateDisplay);
        const toDate = new Date(toDateDisplay);

        if (fromDate > toDate) {
          setErrorFields({ ...errorFields, toDateDisplay: true });
          NotifyUser(
            appLables.generic.labels.error,
            "To date should be greater than or equal to from date"
          );
          isValid = false;
        }
      }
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
    }

    return isValid && authorityValidation;
  };

  const handleLeaveDescription = (data) => {
    if (data || data === "") {
      setErrorFields({ ...errorFields, leaveDescription: false });
      const element = document.getElementById("leaveDescription");
      element.classList.remove("error-border");
      setleaveDescription(data);
      setFormData((prevFormData) => ({
        ...prevFormData,
        leaveDescription: data,
      }));
    }
  };

  const getLeaveCategoryOptionList = () => {
    let optionsSource = [];
    leaveCategoryList.map((leave) =>
      optionsSource.push({
        key: leave.id,
        value: leave.id,
        text: leave.leaveCategory,
      })
    );
    setReload(!reload);
    return optionsSource;
  };

  const getLeaveTypeOptionList = () => {
    let optionsSource = [];
    leaveTypeList?.map((leave) => {
      optionsSource.push({
        key: leave.id,
        value: leave.id,
        text: leave.leaveSubCategory,
      });
    });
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
    if (data.value || data.value === "") {
      setleaveCategory(data.value);
      setFormData((prevFormData) => ({
        ...prevFormData,
        [data.name]: data.value,
      }));
      getLeaveTypeByLeaveCategory(data.value);
    } else {
      setLeaveTypeList([]);
      setleaveCategory("");
    }
  };

  const leaveTypeHandler = (e, data) => {
    if (data.value || data.value === "") {
      // setErrorFields({ ...errorFields, leaveType: false });
      setleaveType(data.value);
      if (leaveCategory == 1 || leaveCategory===3) {
        getLeaveBalanceForType();
      } else {
        getLeaveLimitForRole();
      }
      setFormData((prevFormData) => ({
        ...prevFormData,
        leaveSubCategory: data.value,
      }));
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
    if (applyForOtherSelected) {
      setEmployeeName("");
      setLoggedInRole(localStorage.getItem("loggedInRole"));
      setLoggedInUser(localStorage.getItem("empCode"));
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

  const handleFromDateChange = (date) => {
    if (date || date === "") {
      const element = document.getElementById("leaveSubCategory");
      element.classList.remove("error-border");

      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0"); // Adding 1 because months are zero-indexed
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setFormData((prevFormData) => ({
        ...prevFormData,
        fromDateDisplay: date,
      }));
      setFromDateDisplay(date);
      setFromDate(formattedDate);
      setShowCalendarIconFromDate(false);
    } else {
      setFromDate("");
      setFormData((prevFormData) => ({
        ...prevFormData,
        fromDateDisplay: "",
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
      setFormData((prevFormData) => ({
        ...prevFormData,
        toDateDisplay: date,
      }));
      setToDateDisplay(date);
      setToDate(formattedDate);
      setShowCalendarIconToDate(false);
    } else {
      setToDate("");
      setFormData((prevFormData) => ({
        ...prevFormData,
        toDateDisplay: "",
      }));
    }
    setShowCalendarIconToDate(true);
  };

  const datesOneDayBefore = [];

  for (const holiday of holidayDates) {
    const date = new Date(holiday);
    date.setDate(date.getDate() - 1);
    datesOneDayBefore.push(date.toISOString().split("T")[0]);
  }

  const filterDate = (date) => {
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const formattedDate = date.toISOString().split("T")[0];
    const isHoliday = datesOneDayBefore.includes(formattedDate);
    return !isWeekend && !isHoliday;
  };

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
    leaveLimitList.map((item) => {
      if (item.leaveId === leaveType) {
        setLimitForLeaveType(item.limitAllowed);
      }
      return null;
    });
  }, [leaveLimitList, leaveType]);

  useEffect(() => {
    balanceLeaveList.map((item) => {
      if (item.leaveId === leaveType) {
        setBalanceForLeaveType(item.balanceLeave);
      }
      return null;
    });
  }, [balanceLeaveList, leaveType, employeeName]);

  const balanceLeaves = () => {
    if (leaveCategory === 1 || leaveCategory === 3) {
      if (
        leaveType === 1 ||
        leaveType === 2 ||
        leaveType === 3 ||
        leaveType === 9
      ) {
        if (applyForOtherSelected && employeeName !== "") {
          if (balanceForLeaveType != null) {
            return true;
          } else return false;
        } else {
          if (balanceForLeaveType != null) {
            return true;
          } else return false;
        }
      } else return false;
    }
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
        setApplyForOthersCheckBox(true);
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
  }, [applyForOtherSelected]);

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

  const employeeNameHandler = (e, data) => {
    if (data.value || data.value === "") {
      // setErrorFields({ ...errorFields, employeeName: false });
      setEmployeeName(data.value);
      setFormData((prevFormData) => ({
        ...prevFormData,
        [data.name]: data.value,
      }));
      data.options.map((item) => {
        if (item.value === data.value) {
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
  }, [applyForOtherSelected]);

  const handleCheckBoxSelection = (e) => {
    setApplyForOtherSelected(e.target.checked);
  };

  useEffect(() => {
    const dataConfiguration = {
      employeeName: {
        options: getEmployeesOptionList(),
        onChangeHandler: employeeNameHandler,
      },
      leaveCategory: {
        options: getLeaveCategoryOptionList(),
        onChangeHandler: leaveCategoryHandler,
      },
      leaveSubCategory: {
        options: getLeaveTypeOptionList(),
        onChangeHandler: leaveTypeHandler,
        disabled: !leaveCategory,
      },
      fromDateDisplay: {
        onChangeHandler: handleFromDateChange,
        filterDate: filterDate,
        selected: fromDateDisplay,
        showCalendarIcon: showCalendarIconFromDate,
      },
      toDateDisplay: {
        onChangeHandler: handleToDateChange,
        filterDate: filterDate,
        selected: toDateDisplay,
        showCalendarIcon: showCalendarIconToDate,
      },
      leaveDescription: {
        onChangeHandler: handleLeaveDescription,
        placeholder: "Enter leave description",
        maxLength: maxLength,
      },
      approvingAuthorityLevel1: {
        options: approvingAuthorityListLevel1,
        updateSelection: handleScopeSelectForLevel1,
        selectedValues: selectedScopesForLevel1,
        hasSelectAll: true,
        disableSearch: true,
        error: level1AuthError,
        disabled: readOnlyFlag === 1,
      },
      approvingAuthorityLevel2: {
        options: approvingAuthorityListLevel2,
        updateSelection: handleScopeSelectForLevel2,
        selectedValues: selectedScopesForLevel2,
        hasSelectAll: true,
        disableSearch: true,
        error: level2AuthError,
        disabled: readOnlyFlag === 1,
      },
      approvingAuthorityLevel3: {
        options: approvingAuthorityListLevel3,
        updateSelection: handleScopeSelectForLevel3,
        selectedValues: selectedScopesForLevel3,
        hasSelectAll: true,
        disableSearch: true,
        error: level3AuthError,
        disabled: readOnlyFlag === 1,
      },
      approvingAuthorityLevel4: {
        options: approvingAuthorityListLevel4,
        updateSelection: handleScopeSelectForLevel4,
        selectedValues: selectedScopesForLevel4,
        hasSelectAll: true,
        disableSearch: true,
        error: level4AuthError,
        disabled: readOnlyFlag === 1,
      },
      applyForOthersCheckBox: {
        required: applyForOtherSelected,
        onChangeHandler: handleCheckBoxSelection,
      },
    };
    setDataConfig(dataConfiguration);
  }, [
    leaveCategoryList,
    leaveTypeList,
    leaveCategory,
    level1AuthError,
    level2AuthError,
    level3AuthError,
    level4AuthError,
    constantValue,
    approvingAuthorityListLevel1,
    approvingAuthorityListLevel2,
    approvingAuthorityListLevel3,
    approvingAuthorityListLevel4,
  ]);

  useEffect(() => {
    const getScreenComponentDetails = async () => {
      const data = {
        id: null,
        fkScreenId: 2,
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
              item.enabled = constantValue > 0 ? true : false;
            }
            if (item.compDesc === "approvingAuthorityLevel2") {
              item.enabled = constantValue > 1 ? true : false;
            } else if (item.compDesc === "approvingAuthorityLevel3") {
              item.enabled = constantValue > 2 ? true : false;
            } else if (item.compDesc === "approvingAuthorityLevel4") {
              item.enabled = constantValue > 3 ? true : false;
            }
            if (item.compDesc === "employeeName") {
              item.enabled = applyForOtherSelected;
            }
            Data.push(item);
          });
          let filteredData = Data.filter((item) => item.enabled === true);
          setDataObject(filteredData);
        })
        .catch((error) => console.log(error));
    };
    getScreenComponentDetails();
  }, [applyForOtherSelected, constantValue]);

  const getDefaultFormData = () => {
    let data = {};
    dataObject.map((item) => {
      data = {
        ...data,
        [item.compDesc]:
          item.compType !== "MultiSelectDropDown"
            ? ""
            : setPreselectedAuthorityValues(item),
      };
    });
    setFormData(data);
  };

  const setPreselectedAuthorityValues = (item) => {
    if (readOnlyFlag === 1) {
      if (item.compDesc === "approvingAuthorityLevel1")
        return approvingAuthorityListLevel1;
      if (item.compDesc === "approvingAuthorityLevel2")
        return approvingAuthorityListLevel2;
      if (item.compDesc === "approvingAuthorityLevel3")
        return approvingAuthorityListLevel3;
      if (item.compDesc === "approvingAuthorityLevel4")
        return approvingAuthorityListLevel4;
    } else return [];
  };

  // useEffect(() => {
  //   getDefaultFormData();
  // }, []);

  return (
    <div>
      <CommonDynamicComp
        showLeaveBalance={balanceLeaves()}
        showLeaveLimit={LeaveLimits()}
        leaveBalanceCount={balanceForLeaveType}
        leaveLimitCount={limitForLeaveType}
        applyForOthersCheckBox={applyForOthersCheckBox}
        header={header}
        dataObject={dataObject}
        dataConfig={dataConfig}
        formData={formData}
        setFormData={setFormData}
        submitHandler={handleLeaveSubmit}
        resetForm={resetForm}
        reload={reload}
      ></CommonDynamicComp>
      <hr className="horizontalLine" />
      <div className="applyLeaveTable">
        <Card className="mt-3 me-2 mb-2">
          <Card.Header className="cardHeader">
            <div className="cardHeading">
              {appLables.leavesHistory.headings.leavesHistory}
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

export default ApplyLeavesDynamic;
