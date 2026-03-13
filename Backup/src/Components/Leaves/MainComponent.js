
import React, { useEffect, useState } from "react";
import { Button, Card, Col, Form, Modal, ModalBody, ModalFooter, ModalHeader, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notifications/NotifyUser";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import Spinner from "../Spinner/Spinner";
import CommonDynamic from "./CommonDynamic";

function MainComponent() {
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
  const [confirmationModalFor0Balance, setConfirmationModalFor0Balance] = useState(false);
  const [selectedApprovingAuthority, setSelectedApprovingAuthority] = useState(
    {}
  );
  const { handleSubmit } = useForm({});
  const maxLength = 5000;
  const [load, setLoad] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [constantValue, setConstantValue] = useState(4);
  const [balanceForLeaveType, setBalanceForLeaveType] = useState();
  const [balanceLeaveList, setBalanceLeaveList] = useState([]);
  const [level1AuthError, setlevel1AuthError] = useState(false);
  const [level2AuthError, setlevel2AuthError] = useState(false);
  const [level3AuthError, setlevel3AuthError] = useState(false);
  const [level4AuthError, setlevel4AuthError] = useState(false);
  const [employeeListForApprover, setEmployeeListForApprover] = useState([]);
  const [employeeName, setEmployeeName] = useState("");
  const [allowApplyingForOthers, setAllowApplyingForOthers] = useState(false);
  const [applyFor, setApplyFor] = useState(false);
  const [loggedInRole, setLoggedInRole] = useState(
    localStorage.getItem("LoggedInRole")
  );
  const [loggedInUser, setLoggedInUser] = useState(
    localStorage.getItem("empCode")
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
      headerName: appLables.generic.labels.status,
      field: "leaveStatus",
      tooltipField: "leaveStatus",
    },
    {
      headerName: appLables.leavesHistory.tableHeader.approvingAuth,
      field: "approverName",
      tooltipField: "approverName",
    },
    {
      headerName: appLables.generic.labels.leaveDesc,
      field: "leaveDesc",
      tooltipField: "leaveDesc",
    },
    {
      headerName: appLables.leavesHistory.tableHeader.empComments,
      field: "userComment",
      tooltipField: "userComment",
    },
    {
      headerName: appLables.generic.labels.managerComments,
      field: "approverComment",
      tooltipField: "approverComment",
    },
  ];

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
    const getHolidayByLocation = async () => {
      //   try {
      //     const response = await axios.get(
      //       `${END_POINT.ltsURL}/holiday/get-holidays-by-location/BANGALORE`
      //     );
      //     const holidays = response.data.data;
      //     const holidayDatesArray = holidays.map(
      //       (holiday) => holiday.holidayDate
      //     );
      //     setHolidayDates(holidayDatesArray);
      //   } catch (error) {
      //     console.error(error);
      //   }
    };
    // getHolidayByLocation();
  }, []);

  // useEffect(() => {
  //   const getAllApprovingAuthorities = async () => {
  //     await axios
  //       .get(
  //         `${END_POINT.ltsLeaveURL}/user/getApprovingManagerByUserName/sgupta@gmail.com`
  //       )
  //       .then((response) => {
  //         console.log(response.data.data);
  //         setApprovingAuthorityList(response.data.data);
  //       })
  //       .catch((error) => console.log(error));
  //   };
  //   getAllApprovingAuthorities();
  // }, []);

  useEffect(() => {
    const getAllApprovingAuthorities = async () => {
      await axios
        .get(
          `${END_POINT.ltsUserURL}/api/user-approver/get-all-user-approver/${loggedInUser}`
        )
        .then((response) => {
          if (response.data.data.approverLevel1!= null) {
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
  }, [loggedInUser]);

  useEffect(() => {
    const getAllApprovalLevel = async () => {
      await axios
        .get(
          `${END_POINT.ltsLeaveURL}/leave/get-leave-approval-constant/LEAVE/LEAVE_APPROVAL_LEVEL`
        )
        .then((response) => {
          console.log(response.data.data.constantValue);
          if (response.data.data != null) {
            setConstantValue(response.data.data.constantValue);
          }
        })
        .catch((error) => console.log(error));
    };
    getAllApprovalLevel();
  }, []);

  useEffect(() => {
    const fetchUserDetails = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-of-user/${loggedInUser}`)
        .then((response) => {
          console.log(response.data.data);
          setRowData(response.data.data);
        });
      setIsLoading(false);
    };
    fetchUserDetails();
  }, [load, loggedInUser]);

  const handleScopeSelectForLevel1 = (selectedOptions) => {
    setSelectedScopesForLevel1(selectedOptions);
    setlevel1AuthError(false);
    setFormData((prevFormData) => ({...prevFormData, approvingAuthorityLevel1 : selectedOptions }));
  };

  const handleScopeSelectForLevel2 = (selectedOptions) => {
    setSelectedScopesForLevel2(selectedOptions);
    setlevel2AuthError(false);
    setFormData((prevFormData) => ({...prevFormData, approvingAuthorityLevel2 : selectedOptions }));
  };

  const handleScopeSelectForLevel3 = (selectedOptions) => {
    setSelectedScopesForLevel3(selectedOptions);
    setlevel3AuthError(false);
    setFormData((prevFormData) => ({...prevFormData, approvingAuthorityLevel3 : selectedOptions }));
  };

  const handleScopeSelectForLevel4 = (selectedOptions) => {
    setSelectedScopesForLevel4(selectedOptions);
    setlevel4AuthError(false);
    setFormData((prevFormData) => ({...prevFormData, approvingAuthorityLevel4 : selectedOptions }));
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
        empCode:localStorage.getItem("empCode"),
        leaveDesc: leaveDescription,
        managerId: level1,
        accountHeadId: level2,
        indiaHeadId: level3,
        hrHeadId: level4,
      };
      console.log(data);
      setLoad(!load);
      await axios
        .post(
          `${END_POINT.ltsLeaveURL}/leave/add-leave/${loggedInUser}/${loggedInRole}`,
          data
        )
        .then((response) => {
          if (response.data.data.message === "Leave added successfully") {
            NotifyUser(appLables.generic.labels.success, response.data.message);
            setLoad(!load);
            resetForm();
            setLoad(load);
            if (applyFor) {
              setLoggedInRole(localStorage.getItem("LoggedInRole"));
              setLoggedInUser(localStorage.getItem("empCode"));
            }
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
            NotifyUser(appLables.generic.labels.warn, response.data.message);
          } else if (
            response.data.data.message ===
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
      setLoad(load);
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
        empCode:localStorage.getItem("empCode"),
        leaveDesc: leaveDescription,
        managerId: level1,
        accountHeadId: level2,
        indiaHeadId: level3,
        hrHeadId: level4,
      };
      await axios
        .post(
          `${END_POINT.ltsLeaveURL}/leave/add-negetive-leave/${loggedInUser}/${loggedInRole}`,
          data
        )
        .then((response) => {
          console.log(response.data.data.message);
          if (response.data.data.message === "Leave applied successfully") {
            NotifyUser(
              appLables.generic.labels.success,
              response.data.data.message
            );
            resetForm();
            setLoad(!load);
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
    if (constantValue === 1 && selectedScopesForLevel1?.length === 0) {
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
      if (selectedScopesForLevel1?.length === 0) {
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
    let authorityValidation = approvingAuthorityValidation();
    if (applyFor === true && employeeName === "") {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (employeeName === "") {
        errorFields.employeeName = true;
      }
    }
    if (
      leaveCategory === "" ||
      leaveType === "" ||
      fromDateDisplay === "" ||
      toDateDisplay === "" ||
      leaveDescription === "" ||
      authorityValidation === false
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );

      if (leaveCategory === "") {
        errorFields.leaveCategory = true;
      }
      if (leaveType === "") {
        errorFields.leaveType = true;
      }
      if (fromDateDisplay === "") {
        errorFields.fromDateDisplay = true;
      }
      if (toDateDisplay === "") {
        errorFields.toDateDisplay = true;
      }
      if (leaveDescription === "") {
        errorFields.leaveDescription = true;
      }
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
        NotifyUser(appLables.generic.labels.error, "Please enter valid date");
        errorFields.fromDateDisplay = true;
        errorFields.toDateDisplay = true;
        isValid = false;
      } else if (!isFromDateYearValid) {
        NotifyUser(appLables.generic.labels.error, "Please enter valid date");
        errorFields.fromDateDisplay = true;
        isValid = false;
      } else if (!isToDateYearValid) {
        NotifyUser(appLables.generic.labels.error, "Please enter valid date");
        errorFields.toDateDisplay = true;
        isValid = false;
      }

      if (isValid) {
        const fromDate = new Date(fromDateDisplay);
        const toDate = new Date(toDateDisplay);

        if (fromDate > toDate) {
          errorFields.toDateDisplay = true;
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

  const handleLeaveDescription = (text) => {
    let flag = false;
    console.log("Length", text.length);

    if (text.length > maxLength) {
      flag = true;
    }

    if (text.trim() !== "") {
      console.log("error");
      setErrorFields({ ...errorFields, leaveDescription: false });
      console.log(errorFields.leaveDescription);

      const element = document.getElementById("leaveDescription");
      if (element) {
        element.classList.remove("error-border"); // Remove the "error-border" class
      }
    }

    setleaveDescription(text);
    setFormData((prevFormData) => ({
      ...prevFormData,
      leaveDescription: text,
    }));
    return flag;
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
      })
    });
    return optionsSource;
  };

  const getApprovingAuthorityOptionList = () => {
    let optionsSource = [];
    approvingAuthorityList.map((authority) =>
      optionsSource.push({
        key: authority.id,
        value: authority.id,
        text: authority.firstName + " " + authority.lastName,
      })
    );
    return optionsSource;
  };

  const getLeaveTypeByLeaveCategory = async (categoryId) => {
    console.log(categoryId);
    await axios
      .get(
        `${END_POINT.ltsLeaveURL}/leave/get-all-leave-sub-category-by-category/${categoryId}`
      )
      .then((response) => {
        console.log(response.data);
        setLeaveTypeList(response.data.data);
      })
      .catch((error) => console.log(error));
  };

  const leaveCategoryHandler = (e, data) => {
    console.log(data, 304);
    if (data.value) {
      setErrorFields({ ...errorFields, leaveCategory: false });
      setleaveCategory(data.value);
      setFormData((prevFormData) => ({...prevFormData, [data.name] : data.value }));
      getLeaveTypeByLeaveCategory(data.value);
      // data.options.map((item) => {
      //   if (item.value === data.value) {
      //     getLeaveTypeByLeaveCategory(item.key);
      //   }
      // });
    } else {
      setLeaveTypeList([]);
      setleaveCategory("");
    }
  };

  const leaveTypeHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, leaveType: false });
      setleaveType(data.value);
      getLeaveBalanceForType();
    } else {
      setleaveType("");
    }
  };

  const approvingAuthorityHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, approvingAuthority: false });
    }
    if (data.value) {
      setApprovingAuthority(data.value);
      // data.options.map((item) => {
      //   if (item.value === data.value) {
      //     setSelectedApprovingAuthority(item);
      //   }
      // });
    } else {
      setApprovingAuthority("");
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
      setLoggedInRole(localStorage.getItem("LoggedInRole"));
      setLoggedInUser(localStorage.getItem("empCode"));
    }
    resetFormErrors();
    getDefaultFormData();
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
    }
    const inputDate = new Date(date);
    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, "0"); // Adding 1 because months are zero-indexed
    const day = String(inputDate.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;
    console.log(formattedDate);
    setFormData((prevFormData) => ({
      ...prevFormData,
      fromDateDisplay: date,
    }));
    setFromDateDisplay(date);
    setFromDate(formattedDate);
  };

  const handleToDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, toDateDisplay: false });
    }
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

  useEffect(() => {
    balanceLeaveList?.map((item) => {
      if (item.leaveId === leaveType) {
        setBalanceForLeaveType(item.balanceLeave);
      }
      return null;
    });
  }, [balanceLeaveList, leaveType]);

  const balanceLeaves = ()=>{
    if(leaveCategory===1){
      if(leaveType===1 || leaveType===2 || leaveType===3){
        if(balanceForLeaveType!=null){
            return true;
        }
        else return false;
      }
      else return false;
    }
    else return false;
  }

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
            console.log(response.data.data);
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
            console.log(response.data.data);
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
      setErrorFields({ ...errorFields, employeeName: false });
      setEmployeeName(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setLoggedInUser(item.empCode);
          getRoleByEmpCode(item.empCode);
        }
      });
    } else {
      setLoggedInRole(localStorage.getItem("LoggedInRole"));
      setLoggedInUser(localStorage.getItem("empCode"));

      setEmployeeName("");
    }
  };

  const getRoleByEmpCode = async (empCode) => {
    await axios
      .get(`${END_POINT.ltsUserURL}/api/role/get-roles-by-empCode/${empCode}`)
      .then((response) => {
        console.log(response.data.data);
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

    // const dov = [
    //   {
    //       ID: 1,
    //       FK_SCREEN_ID: 1,
    //       COMP_LABEL: 'Leave Category',
    //       COMP_TYPE: 'SearchableDropDown',
    //       COMP_DESC: 'leaveCategory',
    //       ORDER_NO: 1,
    //       IS_ENABLED: true,
    //       CONFIG: {
    //           required : true,
    //           options : getLeaveCategoryOptionList(),
    //           onChangeHandler : leaveCategoryHandler
    //       }
    //   },
    //   {
    //       ID: 2,
    //       FK_SCREEN_ID: 1,
    //       COMP_LABEL: 'Leave Type',
    //       COMP_TYPE: 'SearchableDropDown',
    //       COMP_DESC: 'leaveType',
    //       ORDER_NO: 2,
    //       IS_ENABLED: true,
    //       CONFIG: {
    //           required : true,
    //           options : getLeaveTypeOptionList(),
    //           onChangeHandler : leaveTypeHandler
    //       }
    //   },
    //   {
    //       ID: 3,
    //       FK_SCREEN_ID: 1,
    //       COMP_LABEL: 'From Date',
    //       COMP_TYPE: 'DatePicker',
    //       COMP_DESC: 'fromDateDisplay',
    //       ORDER_NO: 3,
    //       IS_ENABLED: true,
    //       CONFIG: {
    //           required : true,
    //           onChangeHandler : handleFromDateChange,
    //           filterDate : filterDate,
    //           selected : fromDateDisplay
    //       }
    //   },
    //   {
    //       ID: 4,
    //       FK_SCREEN_ID: 1,
    //       COMP_LABEL: 'To Date',
    //       COMP_TYPE: 'DatePicker',
    //       COMP_DESC: 'toDateDisplay',
    //       ORDER_NO: 4,
    //       IS_ENABLED: true,
    //       CONFIG: {
    //           required : true,
    //           onChangeHandler : handleToDateChange,
    //           filterDate : filterDate,
    //           selected : toDateDisplay
    //       }
    //   },
    //   {
    //       ID: 5,
    //       FK_SCREEN_ID: 1,
    //       COMP_LABEL: 'Leave Description',
    //       COMP_TYPE: 'TextArea',
    //       COMP_DESC: 'leaveDescription',
    //       ORDER_NO: 5,
    //       IS_ENABLED: true,
    //       CONFIG: {
    //           required : true,
    //           onChangeHandler : handleLeaveDescription
    //       }
    //   },
    //   {
    //       ID: 6,
    //       FK_SCREEN_ID: 1,
    //       COMP_LABEL: 'Approving Authority L1',
    //       COMP_TYPE: 'MultiSelectDropDown',
    //       COMP_DESC: 'approvingAuthorityLevel1',
    //       ORDER_NO: 6,
    //       IS_ENABLED: true,
    //       CONFIG: {
    //           required : true,
    //           options : approvingAuthorityListLevel1,
    //           updateSelection : handleScopeSelectForLevel1,
    //           selectedValues : selectedScopesForLevel1,
    //           hasSelectAll : true,
    //           disableSearch : true,
    //           error : level1AuthError
    //       }
    //   },
    //   {
    //     ID: 7,
    //     FK_SCREEN_ID: 1,
    //     COMP_LABEL: 'Approving Authority L2',
    //     COMP_TYPE: 'MultiSelectDropDown',
    //     COMP_DESC: 'approvingAuthorityLevel2',
    //     ORDER_NO: 7,
    //     IS_ENABLED: constantValue>1? true : false,
    //     CONFIG: {
    //         required : constantValue>1? true : false,
    //         options : approvingAuthorityListLevel2,
    //         updateSelection : handleScopeSelectForLevel2,
    //         selectedValues : selectedScopesForLevel2,
    //         hasSelectAll : true,
    //         disableSearch : true,
    //         error : level2AuthError
    //     }
    //   },
    //   {
    //     ID: 8,
    //     FK_SCREEN_ID: 1,
    //     COMP_LABEL: 'Approving Authority L3',
    //     COMP_TYPE: 'MultiSelectDropDown',
    //     COMP_DESC: 'approvingAuthorityLevel3',
    //     ORDER_NO: 8,
    //     IS_ENABLED: constantValue>2? true : false,
    //     CONFIG: {
    //         required : constantValue>2? true : false,
    //         options : approvingAuthorityListLevel3,
    //         updateSelection : handleScopeSelectForLevel3,
    //         selectedValues : selectedScopesForLevel3,
    //         hasSelectAll : true,
    //         disableSearch : true,
    //         error : level3AuthError
    //     }
    //   },
    //   {
    //     ID: 9,
    //     FK_SCREEN_ID: 1,
    //     COMP_LABEL: 'Approving Authority L4',
    //     COMP_TYPE: 'MultiSelectDropDown',
    //     COMP_DESC: 'approvingAuthorityLevel4',
    //     ORDER_NO: 9,
    //     IS_ENABLED: constantValue>3? true : false,
    //     CONFIG: {
    //         required : constantValue>3? true : false,
    //         options : approvingAuthorityListLevel4,
    //         updateSelection : handleScopeSelectForLevel4,
    //         selectedValues : selectedScopesForLevel4,
    //         hasSelectAll : true,
    //         disableSearch : true,
    //         error : level4AuthError
    //     }
    //   }
    // ];

    const dataConfiguration = {  
      leaveCategory : {
        required : true,
        options : getLeaveCategoryOptionList(),
        onChangeHandler : leaveCategoryHandler
      },
      leaveType : {
        required : true,
        options : getLeaveTypeOptionList(),
        onChangeHandler : leaveTypeHandler
      },
      fromDateDisplay : {
        required : true,
        onChangeHandler : handleFromDateChange,
        filterDate : filterDate,
        selected : fromDateDisplay
      },
      toDateDisplay : {
        required : true,
        onChangeHandler : handleToDateChange,
        filterDate : filterDate,
        selected : toDateDisplay
      },
      leaveDescription : {
        required : true,
        onChangeHandler : handleLeaveDescription
      },
      approvingAuthorityLevel1 : {
        required : true,
        options : approvingAuthorityListLevel1,
        updateSelection : handleScopeSelectForLevel1,
        selectedValues : selectedScopesForLevel1,
        hasSelectAll : true,
        disableSearch : true,
        error : level1AuthError
      },
      approvingAuthorityLevel2 : {
        required : constantValue>1? true : false,
        options : approvingAuthorityListLevel2,
        updateSelection : handleScopeSelectForLevel2,
        selectedValues : selectedScopesForLevel2,
        hasSelectAll : true,
        disableSearch : true,
        error : level2AuthError
      },
      approvingAuthorityLevel3 : {
        required : constantValue>2? true : false,
        options : approvingAuthorityListLevel3,
        updateSelection : handleScopeSelectForLevel3,
        selectedValues : selectedScopesForLevel3,
        hasSelectAll : true,
        disableSearch : true,
        error : level3AuthError
      },
      approvingAuthorityLevel4 : {
        required : constantValue>3? true : false,
        options : approvingAuthorityListLevel4,
        updateSelection : handleScopeSelectForLevel4,
        selectedValues : selectedScopesForLevel4,
        hasSelectAll : true,
        disableSearch : true,
        error : level4AuthError
      }
    };

    //const filteredData = dov.filter(item => item.IS_ENABLED === true);

    //setDataObject(filteredData);
    setDataConfig(dataConfiguration);

  }, [leaveCategoryList, leaveTypeList, level1AuthError, level2AuthError, level3AuthError, level4AuthError, constantValue])

  useEffect(() => {
    const getScreenComponentDetails = async () => {
      const data = {
        id : null,
        fkScreenId : 2,
        compLabel : null,
        compType : null,
        compDesc : null,
        orderNo : null,
        isEnabled : null
      };

      await axios
        .post(`${END_POINT.holidayURL}/screen-component-config/get-screen-componentsByName`, data)
        .then((response) => {
          const Data = [];
          response.data[0].data?.map((item) => {
            if(item.compDesc === "approvingAuthorityLevel2"){
              item.enabled = constantValue>1? true : false;
            }
            else if(item.compDesc === "approvingAuthorityLevel3"){
              item.enabled = constantValue>2? true : false;
            }
            else if(item.compDesc === "approvingAuthorityLevel4"){
              item.enabled = constantValue>3? true : false;
            }
            Data.push(item);
          });
          let filteredData = Data.filter(item => item.enabled === true);
          setDataObject(filteredData);
        })
        .catch((error) => console.log(error));
    };
    getScreenComponentDetails();
  }, [])

  const getDefaultFormData = () => {
    let data = {};
    dataObject.map((item) => {
        data = {...data, [item.compDesc] : item.compType!=="MultiSelectDropDown"? "" : []};
    });
    setFormData(data);
    console.log(data + '11'+ Object.keys(formData));
  };

  useEffect(() => {
    getDefaultFormData();
  }, [])

  return (
    <div>
      <CommonDynamic dataObject={dataObject} dataConfig={dataConfig} formData={formData} setFormData={setFormData} submitHandler={handleLeaveSubmit} resetForm={resetForm} reload={reload}></CommonDynamic>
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
      <Spinner loading={isLoading} />
    </div>
  );
}

export default MainComponent;
