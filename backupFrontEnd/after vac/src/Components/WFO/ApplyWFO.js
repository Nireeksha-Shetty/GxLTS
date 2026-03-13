import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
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
import { addDays, startOfDay, isSaturday, isSunday } from "date-fns";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";

function ApplyWorkFromOffice() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedFromDate, setSelectedFromDate] = useState("");
  const [selectedToDate, setSelectedToDate] = useState("");
  const [location, setLocation] = useState("");
  const [office, setOffice] = useState("");
  const [comments, setComments] = useState("");
  const [capacity, setCapacity] = useState("");
  const [locationList, setLocationList] = useState([]);
  const [officeList, setOfficeList] = useState([]);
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
  const [level1AuthError, setLevel1AuthError] = useState(false);
  const [level2AuthError, setLevel2AuthError] = useState(false);
  const [level3AuthError, setLevel3AuthError] = useState(false);
  const [level4AuthError, setLevel4AuthError] = useState(false);
  const [holidayDates, setHolidayDates] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [errorFields, setErrorFields] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [load, setLoad] = useState(false);
  const [authorityConstantValue, setAuthorityConstantValue] = useState();
  const [wfoEnableDayConstantValue, setWfoEnableDayConstantValue] = useState();
  const [wfoApplyInDayConstantValue, setWfoApplyInDayConstantValue] =
    useState();
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [wfoId, setWfoId] = useState();
  const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
    useState(true);
  const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);
  const [readOnlyFlag, setReadOnlyFlag] = useState(0);
  const [seatAvailability, setSeatAvailability] = useState("");
  const [positiveCapacity, setPositiveCapacity] = useState(false);
  const [negativeCapacity, setNegativeCapacity] = useState(false);

  const { handleSubmit } = useForm({});

  const resetApplyWfoForm = () => {
    setFromDate("");
    setToDate("");
    setLocation("");
    setOffice("");
    setCapacity("");
    setComments("");
    setPositiveCapacity(false);
    setNegativeCapacity(false);
    setSeatAvailability("");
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
    validateSubmitForm("reset");
    setSelectedFromDate("");
    setSelectedToDate("");
  };

  const handleWorkFromOfficeSubmit = async () => {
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
        fromDate: fromDate,
        toDate: toDate,
        officeBuildingId: office,
        userComment: comments,
        managerId: level1,
        accountHeadId: level2,
        indiaHeadId: level3,
        hrHeadId: level4,
      };
      await axios
        .post(
          `${
            END_POINT.ltsWFOURL
          }/api/work-from-office/apply-work-from-office/${localStorage.getItem(
            "empCode"
          )}`,
          data
        )
        .then((response) => {
          console.log(response, "response");
          if (
            response.data.message === "Work From Office Applied successfully"
          ) {
            NotifyUser(appLables.generic.labels.success, response.data.message);
            resetApplyWfoForm();
            setLoad(!load);
          } else if (
            response.data.message ===
            "Work From Office already applied for the same date."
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

  const validateSubmitForm = (status) => {
    let isValid = true;
    let authorityValidation = approvingAuthorityValidation();
    if (status === "reset") {
      setErrorFields({
        selectedFromDate: false,
        selectedToDate: false,
        location: false,
        office: false,
        comments: false,
      });
      setLevel1AuthError(false);
      setLevel2AuthError(false);
      setLevel3AuthError(false);
      setLevel4AuthError(false);
      Object.keys(errorFields).forEach((fieldName) => {
        const element = document.getElementById(fieldName);
        if (element) {
          element.classList.remove("error-border");
        }
      });
      return isValid;
    }
    if (
      selectedFromDate === "" ||
      selectedToDate === "" ||
      location === "" ||
      office === "" ||
      comments === "" ||
      authorityValidation === false
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
      if (selectedFromDate === "") {
        errorFields.selectedFromDate = true;
        console.log("fromDate is empty");
      }
      if (selectedToDate === "") {
        errorFields.selectedToDate = true;
        console.log("toDate is empty");
      }
      if (location === "") {
        errorFields.location = true;
        console.log("location is empty");
      }
      if (office === "") {
        errorFields.office = true;
        console.log("office is empty");
      }
      if (comments === "") {
        errorFields.comments = true;
        console.log("Comments is empty");
      }
      if (authorityValidation === false) {
        approvingAuthorityErrorHandler();
      }
      isValid = false;
    }
    // else if (validateComments(comments)) {
    //   NotifyUser(
    //     appLables.generic.labels.error,
    //     // "Comments must have maximum 300 characters"
    //   );
    //   isValid = false;
    // }
    Object.keys(errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element != null && element) {
        if (errorFields[fieldName]) {
          element.classList.add("error-border");
        } else {
          element.classList.remove("error-border");
        }
      }
    });
    return isValid;
  };

  const validateComments = (text) => {
    const trimmedValue = text.slice(0, 300);
    console.log(trimmedValue, "trimmed");
    setComments(trimmedValue);
    if (text.trim() !== "") {
      setErrorFields({ ...errorFields, comments: false });
      const element = document.getElementById("comments");
      if (element) {
        element.classList.remove("error-border");
      }
    }

    // let flag = false;
    // if (text.length <= maxLength) {
    //   flag = true;
    // }
    // return flag;
  };
  const characterCountForComments = comments.length;
  const isMaxLimitReached = characterCountForComments === 300;

  useEffect(() => {
    const getAllWorkLocations = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-office-location`)
        .then((response) => {
          setLocationList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllWorkLocations();
  }, []);
  const getlocationList = () => {
    let optionsSource = [];
    locationList.map((locations) =>
      optionsSource.push({
        key: locations.id,
        value: locations.id,
        text: locations.locAddress+", "+locations.location,
      })
    );
    return optionsSource;
  };
  const handlelocation = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, location: false });
      const element = document.getElementById("location");
      element.classList.remove("error-border");
      setLocation(data.value);
    } else {
      setLocation("");
      setPositiveCapacity(false);
      setNegativeCapacity(false);
      setSeatAvailability("");
      setOffice("");
    }
  };

  useEffect(() => {
    if (location) {
      const getoffices = async () => {
        try {
          const response = await apiGet(
            `${END_POINT.ltsUserURL}/api/user/get-all-building-by-location/${location}`
          );
          if (response != null) {
            setOfficeList(response.data);
          }
        } catch (error) {
          console.error(error);
        }
      };
      getoffices();
    }
  }, [location]);

  const getofficesList = () => {
    let optionsSource = [];
    officeList.map((office) =>
      optionsSource.push({
        key: office.id,
        value: office.id,
        text: office.buildingName,
      })
    );
    return optionsSource;
  };
  const handleOffice = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, office: false });
      const element = document.getElementById("office");
      element.classList.remove("error-border");
      setOffice(data.value);
    } else {
      setSeatAvailability("");
      setPositiveCapacity(false);
      setNegativeCapacity(false);
      setOffice("");
    }
  };

  useEffect(() => {
    if (!office || !fromDate || !toDate) {
      // Optionally, you can return a default or empty render here
      return;
    }

    const fetchCapacity = async () => {
      const data = {
        fromDate: fromDate,
        toDate: toDate,
        buildingId: office,
      };
      await axios
        .post(
          `${END_POINT.ltsWFOURL}/api/work-from-office/get-work-from-office-building-capacity`,
          data
        )
        .then((response) => {
          let selectedDates = [];
          response.data.data.map((item) => {
            if (item.remainingCapacity <= 0) {
              selectedDates.push(item.date);
            }
          });
          if (selectedDates.length == 0) {
            setPositiveCapacity(true);
            setSeatAvailability("Seats are available for the selected date(s).")
            // NotifyUser(appLables.generic.labels.success, "Seats are available");
          } else {
            setNegativeCapacity(true);
            setSeatAvailability(`Seats are not available for the selected date(s): ${selectedDates}, Please choose a different office or consider applying to join the waiting list.`);
            // NotifyUser(
            //   appLables.generic.labels.success,
            //   `seat's are not available for the dates : ${selectedDates}, please select different office or if you want to apply you will be in the waiting list`
            // );
          }
        })
        .catch((error) => console.log(error));
    };
    fetchCapacity();
  }, [office, fromDate, toDate]);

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

  useEffect(() => {
    const getAllApprovingAuthorities = async () => {
      await axios
        .get(
          `${
            END_POINT.ltsUserURL
          }/api/user-approver/get-all-user-approver/${localStorage.getItem(
            "empCode"
          )}?moduleName=WFO&approverLevelConstantName=WFO_APPROVAL_LEVEL&approverSelectionConstantName=WFO_APPORVAL_SELECTION_FLAG
          `
        )
        .then((response) => {
          setAuthorityConstantValue(response.data.data.approverConstantValue);
          setReadOnlyFlag(response.data.data.approverSelectionConstantValue);
          if (response.data.data.approverLevel1 != null) {
            const userdata = response.data?.data?.approverLevel1.map(
              (item) => ({
                label: item.firstName + " " +item.lastName,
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
                label: item.firstName + " " +item.lastName,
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
                label: item.firstName + " " +item.lastName,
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
                label: item.firstName + " " +item.lastName,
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

  useEffect(() => {
    const getWfoSystemConfig = async () => {
      try {
        const response = await axios.get(
          `${END_POINT.ltsConfigURL}/common/get-system-config-by-module-name/WFO`
        );

        if (response.data.data != null && response.data.data.length > 0) {
          // Extracting and updating state for each system config
          const authorityConfig = response.data.data.find(
            (config) => config.constantName === "WFO_APPROVAL_LEVEL"
          );
          if (authorityConfig) {
            setAuthorityConstantValue(authorityConfig.constantValue);
          }

          const applyInDayConfig = response.data.data.find(
            (config) => config.constantName === "WFO_APPLY_IN_DAY"
          );
          if (applyInDayConfig) {
            setWfoApplyInDayConstantValue(applyInDayConfig.constantValue);
          }

          const enableDaysConfig = response.data.data.find(
            (config) => config.constantName === "WFO_APPLY_ENABLE_DAYS"
          );
          if (enableDaysConfig) {
            setWfoEnableDayConstantValue(enableDaysConfig.constantValue);
          }
        }
      } catch (error) {
        console.log(error);
      }
    };

    getWfoSystemConfig();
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

  const handleFromDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, selectedFromDate: false });

      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0");
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setSelectedFromDate(date);
      setFromDate(formattedDate);
      setToDate("");
      setSelectedToDate("");
      setShowCalendarIconFromDate(false);
    } else {
      setSelectedFromDate("");
      setFromDate("");
      setSelectedToDate("");
      setToDate("");
      setShowCalendarIconFromDate(true);
    }
  };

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
      setToDate("");
      setSelectedToDate("");
      setShowCalendarIconToDate(true);
    }
  };

  const datesOneDayBefore = [];
  for (const holiday of holidayDates) {
    const date = new Date(holiday);
    date.setDate(date.getDate() - 1);
    datesOneDayBefore.push(date.toISOString().split("T")[0]);
  }

  const calculateFromEnabledDates = (wfoEnableDayConstantValue) => {
    const currentDate = startOfDay(new Date());
    let enabledDates = [];
    let date = currentDate;

    while (enabledDates.length < wfoEnableDayConstantValue) {
      if (!isSaturday(date) && !isSunday(date)) {
        enabledDates.push(addDays(date, 0));
      }

      date = addDays(date, 1);
      if (date.getFullYear() < currentDate.getFullYear() - 1) {
        break;
      }
    }
    return enabledDates.reverse();
  };

  const calculateToEnabledDates = (
    wfoApplyInDayConstantValue,
    wfoEnableDayConstantValue
  ) => {
    const currentDate = startOfDay(new Date());
    let enabledDates = [];
    let date = currentDate;

    while (enabledDates.length < wfoEnableDayConstantValue) {
      if (!isSaturday(date) && !isSunday(date)) {
        enabledDates.push(addDays(date, 0));
      }

      date = addDays(date, 1);
      if (date.getFullYear() < currentDate.getFullYear() - 1) {
        break;
      }
    }
    const lastDate = enabledDates[wfoEnableDayConstantValue - 1];

    let selectedCurrentDate = startOfDay(selectedFromDate);
    let enabledToDates = [];
    while (lastDate >= selectedCurrentDate) {
      if (
        !isSaturday(selectedCurrentDate) &&
        !isSunday(selectedCurrentDate) &&
        enabledToDates.length < wfoApplyInDayConstantValue
      ) {
        enabledToDates.push(addDays(selectedCurrentDate, 0));
      }
      selectedCurrentDate = addDays(selectedCurrentDate, 1);
    }
    return enabledToDates.reverse();
  };

  const enabledFromDatesList = calculateFromEnabledDates(
    wfoEnableDayConstantValue
  );
  const enabledToDatesList = calculateToEnabledDates(
    wfoApplyInDayConstantValue,
    wfoEnableDayConstantValue
  );

  const isFromDateEnabled = (date) =>
    enabledFromDatesList.some(
      (enabledDate) => date.getTime() === enabledDate.getTime()
    );
  const isToDateEnabled = (date) =>
    enabledToDatesList.some(
      (enabledDate) => date.getTime() === enabledDate.getTime()
    );

  useEffect(() => {
    setIsLoading(true);
    const getAllWFORequests = async () => {
      try {
        const response = await apiGet(
          `${
            END_POINT.ltsWFOURL
          }/api/work-from-office/get-work-from-office-history/${localStorage.getItem(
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
    getAllWFORequests();
  }, [load]);

  const columnDefs = [
    {
      headerName: appLables.applyWfo.tableHeader.appliedDate,
      field: "appliedDate",
    },
    { headerName: appLables.applyWfo.tableHeader.fromDate, field: "fromDate" },
    { headerName: appLables.applyWfo.tableHeader.toDate, field: "toDate" },
    {
      headerName: appLables.applyWfo.tableHeader.location,
      field: "officeCityName",
    },
    {
      headerName: appLables.applyWfo.tableHeader.office,
      field: "officeBuildingName",
    },
    /* { headerName: appLables.applyWfo.tableHeader.status, field: "wfoStatus" },
    {
      headerName: appLables.applyWfo.tableHeader.approverName,
      field: "approverName",
    }, */
    {
      headerName: appLables.generic.labels.status,
      field: "wfoStatus",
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
                setWfoId(params.data.id);
                // setStatusDetails(params.data.workFromOfficeStatusFlux);
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    setIsLoading(true);
    const getApprovarDetails = async () => {
      if (statusDetailsModal) {
        if (wfoId !== undefined) {
          try {
            const response = await apiGet(
              `${END_POINT.ltsWFOURL}/api/work-from-office/get-work-from-office-status-with-approver/${wfoId}`
            );
            if (response.data != null) {
              setStatusDetails(response.data);
            }
          } catch (error) {
            console.error(error);
          }
        }
      }
    };
    setIsLoading(false);
    getApprovarDetails();
  }, [statusDetailsModal]);

  useEffect(() => {
    if (selectedFromDate === "") {
      setShowCalendarIconFromDate(true);
    }
    if (selectedToDate === "") {
      setShowCalendarIconToDate(true);
    }
  }, [selectedFromDate, selectedToDate]);

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.applyWfo.headings.applyWFO}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(handleWorkFromOfficeSubmit)}>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>{appLables.applyWfo.labels.fromDate}</b>:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <CustomReactDatePicker
                        id="selectedFromDate"
                        selected={selectedFromDate}
                        onChange={handleFromDateChange}
                        placeholderText="dd/mm/yyyy"
                        filterDate={isFromDateEnabled}
                        className="custom-datepicker"
                        isClearable={selectedFromDate ? true : false}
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
                        <b>{appLables.applyWfo.labels.toDate}</b>:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <CustomReactDatePicker
                        id="selectedToDate"
                        selected={selectedToDate}
                        onChange={handleToDateChange}
                        filterDate={isToDateEnabled}
                        className="custom-datepicker"
                        isClearable={selectedToDate ? true : false}
                        autoComplete="off"
                        minDate={new Date(selectedFromDate)}
                        showCalendarIcon={showCalendarIconToDate}
                        disabled={!selectedFromDate}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row style={{
                  marginBottom: (positiveCapacity | negativeCapacity)==true ? "" : "22px",
                }}>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>{appLables.applyWfo.labels.location}</b>:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <SearchableDropDown
                        name="location"
                        id="location"
                        value={location}
                        options={getlocationList()}
                        onChange={handlelocation}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>{appLables.applyWfo.labels.office}</b>:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <SearchableDropDown
                        name="office"
                        value={office}
                        id="office"
                        options={getofficesList()}
                        onChange={handleOffice}
                        disabled={!location}
                      />
                      <text
                          style={{
                            fontSize: "x-small",
                            padding: "0px",
                            margin: "0px",
                            marginLeft: "3px",
                          }}
                          className={negativeCapacity?"negativeBuildingCapacity":"positiveBuildingCapacity"}
                        >
                          {seatAvailability}
                        </text>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <Row>
                    <Col md={3} className="discriptionLabel">
                      <label>
                        <b>{appLables.applyWfo.labels.comments}</b>:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={9} className="discriptionTest">
                      <textarea
                        // className="h-100 description"
                        id="comments"
                        name="comments"
                        value={comments}
                        placeholder="Enter Comments"
                        onChange={(e) => {
                          validateComments(e.target.value);
                        }}
                        // maxLength={300}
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
                className="mb-3 mt-3"
                style={{ width: "99%", backgroundColor: "black" }}
              />
              <Row className="mb-3">
                {authorityConstantValue === 1 && (
                  <Col md={6}>
                    <Row>
                      <Col md={5}>
                        <label>
                          <b>{appLables.applyWfo.labels.reportingManager}</b>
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
                                  {appLables.applyWfo.labels.reportingManager}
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
                        {/* <Form> */}
                        {/* <Row className="mb-3 mt-2"> */}
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                <b>
                                  {appLables.applyWfo.labels.departmentHead}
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
                                  {appLables.applyWfo.labels.reportingManager}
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

                        {/* <Row className="mb-3 mt-2"> */}
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                <b>
                                  {appLables.applyWfo.labels.departmentHead}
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
                                <b>{appLables.applyWfo.labels.indiaHead}</b>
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
                                  {appLables.applyWfo.labels.reportingManager}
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
                        {/* <Form> */}
                        {/* <Row className="mb-3 mt-2"> */}
                        <Col md={6}>
                          <Row className="mb-2">
                            <Col md={5}>
                              <label>
                                <b>
                                  {appLables.applyWfo.labels.departmentHead}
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
                                <b>{appLables.applyWfo.labels.indiaHead}</b>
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

                        {/* <Row className="mb-3"> */}
                        <Col md={6}>
                          <Row className="mb-2">
                            <Col md={5}>
                              <label>
                                <b>{appLables.applyWfo.labels.hrHead}</b>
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
                    onClick={resetApplyWfoForm}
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
            {appLables.applyWfo.headings.wfoStatus}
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
                    <td>{item.statusName}</td>
                    <td>Level {item.approverLevel}</td>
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
      <Spinner loading={isLoading} />
    </div>
  );
}

export default ApplyWorkFromOffice;
