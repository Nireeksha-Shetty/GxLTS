import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Card,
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
import CommonDynamicComp from "../CommonComponents/CommonDynamicComp";

function ApplyWorkFromOfficeDynamic() {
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
  const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
  useState(true);
const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);
const [readOnlyFlag, setReadOnlyFlag] = useState(0);

  const [header, setHeader] = useState(appLables.applyWfo.headings.applyWFO);
  const [formData, setFormData] = useState({});
  const [dataObject, setDataObject] = useState([]);
  const [dataConfig, setDataConfig] = useState([]);
  const [reload, setReload] = useState(true);

  const maxLength = 300;

  const resetApplyWfoForm = () => {
    setFromDate("");
    setToDate("");
    setLocation("");
    setOffice("");
    setCapacity("");
    setComments("");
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
    resetFormDynamic();
    setSelectedFromDate("");
    setSelectedToDate("");
    getDefaultFormData();
  };

  const handleWorkFromOfficeSubmit = async () => {
    if (validateSubmitFormDynamic()) {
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

  const validateSubmitFormDynamic = (status) => {
    let isValid = true;
    let authorityValidation = approvingAuthorityValidationDynamic();
    dataObject.map((item) => {
      if (
        item.enabled &&
        item.required &&
        (formData[item.compDesc] === "" ||
          formData[item.compDesc] === null ||
          formData[item.compDesc]?.length === 0)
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
    if (validateComments(comments)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Comments must have maximum 300 characters"
      );
      isValid = false;
    }
    return isValid && authorityValidation;
  };

  const getWFOStatus = async (id) => {
    setIsLoading(true);
    await apiGet(
      `${END_POINT.ltsWFOURL}/api/work-from-office/get-work-from-office-status-with-approver/${id}`
    )
      .then((response) => {
        setStatusDetails(response.data);
        setIsLoading(false);
      })
      .catch((error) => console.log(error));
    setIsLoading(false);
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

  const validateComments = (text) => {
    if (text.trim() !== "") {
      setErrorFields({ ...errorFields, comments: false });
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
        text: locations.location,
      })
    );
    return optionsSource;
  };
  const handlelocation = (e, data) => {
    if (data.value || data.value === "") {
      setErrorFields({ ...errorFields, location: false });
      const element = document.getElementById("location");
      element.classList.remove("error-border");
      setLocation(data.value);
      setFormData((prevFormData) => ({
        ...prevFormData,
        location: data.value,
      }));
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
    if (data.value || data.value === "") {
      setErrorFields({ ...errorFields, office: false });
      const element = document.getElementById("office");
      element.classList.remove("error-border");
      setOffice(data.value);
      setFormData((prevFormData) => ({
        ...prevFormData,
        office: data.value,
      }));
    }
  };

  useEffect(() => {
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
            NotifyUser(appLables.generic.labels.success, "Seats are available");
          } else {
            NotifyUser(
              appLables.generic.labels.success,
              `seat's are not available for the dates : ${selectedDates}, plz select different office or if you want to apply you will be in the waiting list`
            );
          }
        })
        .catch((error) => console.log(error));
    };
    fetchCapacity();
  }, [office, fromDate, toDate]);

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
              setFormData((prevFormData) => ({
                ...prevFormData,
                approvingAuthorityLevel1: userdata,
              }));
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
              setFormData((prevFormData) => ({
                ...prevFormData,
                approvingAuthorityLevel2: userdata,
              }));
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
              setFormData((prevFormData) => ({
                ...prevFormData,
                approvingAuthorityLevel3: userdata,
              }));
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

  useEffect(() => {
    const getWfoEnableDayConstantValue = async () => {
      await axios
        .get(
          `${END_POINT.ltsWFHURL}/work-from-home/get-system-config-by-moduleName-constantName/WFO/WFO_APPLY_ENABLE_DAYS`
        )
        .then((response) => {
          if (response.data.data != null) {
            setWfoEnableDayConstantValue(response.data.data.constantValue);
          }
        })
        .catch((error) => console.log(error));
    };
    getWfoEnableDayConstantValue();
  }, []);

  useEffect(() => {
    const getWfoEnableInDayConstantValue = async () => {
      await axios
        .get(
          `${END_POINT.ltsWFHURL}/work-from-home/get-system-config-by-moduleName-constantName/WFO/WFO_APPLY_IN_DAY`
        )
        .then((response) => {
          if (response.data.data != null) {
            setWfoApplyInDayConstantValue(response.data.data.constantValue);
          }
        })
        .catch((error) => console.log(error));
    };
    getWfoEnableInDayConstantValue();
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
        formData[dataObject[indexx].compDesc]?.length === 0
      ) {
        isValid = false;
        if (item === "approvingAuthorityLevel1") {
          setLevel1AuthError(true);
        } else if (item === "approvingAuthorityLevel2" && authorityConstantValue > 1) {
          setLevel2AuthError(true);
        } else if (item === "approvingAuthorityLevel3" && authorityConstantValue > 2) {
          setLevel3AuthError(true);
        } else if (item === "approvingAuthorityLevel4" && authorityConstantValue > 3) {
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

  const handleComments = (data) => {
    if (data || data === "") {
      setErrorFields({ ...errorFields, comments: false });
      const element = document.getElementById("comments");
      element.classList.remove("error-border");
      setComments(data);
      setFormData((prevFormData) => ({
        ...prevFormData,
        comments: data,
      }));
    }
  };

  const handleFromDateChange = (date) => {
    if (date || date === "") {
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0"); // Adding 1 because months are zero-indexed
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setSelectedToDate("");
      setSelectedFromDate(date);
      setFormData((prevFormData) => ({
        ...prevFormData,
        selectedFromDate: date,
        selectedToDate: "",
      }));
      setFromDate(formattedDate);
      setShowCalendarIconFromDate(false);
    } else {
      setFromDate("");
      setFormData((prevFormData) => ({
        ...prevFormData,
        selectedFromDate: "",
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
                getWFOStatus(params.data.id);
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
    const dataConfiguration = {
      selectedFromDate: {
        onChangeHandler: handleFromDateChange,
        filterDate: isFromDateEnabled,
        selected: selectedFromDate,
        showCalendarIcon: showCalendarIconFromDate,
      },
      selectedToDate: {
        onChangeHandler: handleToDateChange,
        filterDate: isToDateEnabled,
        selected: selectedToDate,
        disabled: !selectedFromDate,
        showCalendarIcon: showCalendarIconToDate,
      },
      location: {
        options: getlocationList(),
        onChangeHandler: handlelocation,
      },
      office: {
        options: getofficesList(),
        onChangeHandler: handleOffice,
        disabled: !location,
      },
      comments: {
        onChangeHandler: handleComments,
        placeholder: "Enter comments",
        // className: "h-100 description rows={4}",
        maxLength: maxLength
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
    location,
    officeList,
    selectedFromDate,
    level1AuthError,
    level2AuthError,
    level3AuthError,
    level4AuthError,
    authorityConstantValue,
  ]);

  useEffect(() => {
    const getScreenComponentDetails = async () => {
      const data = {
        id: null,
        fkScreenId: 4,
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
          setDataObject(response.data[0].data);
        })
        .catch((error) => console.log(error));
    };
    getScreenComponentDetails();
  }, []);

  useEffect(() => {
    const Data = [];
    dataObject.map((item) => {
      if (item.compDesc === "approvingAuthorityLevel1") {
        item.enabled = authorityConstantValue > 0 ? true : false;
      }if (item.compDesc === "approvingAuthorityLevel2") {
        item.enabled = authorityConstantValue > 1 ? true : false;
      } else if (item.compDesc === "approvingAuthorityLevel3") {
        item.enabled = authorityConstantValue > 2 ? true : false;
      } else if (item.compDesc === "approvingAuthorityLevel4") {
        item.enabled = authorityConstantValue > 3 ? true : false;
      }
      Data.push(item);
    });
    let filteredData = Data.filter((item) => item.enabled === true);
    setDataObject(filteredData);
  }, [authorityConstantValue]);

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
        submitHandler={handleWorkFromOfficeSubmit}
        resetForm={resetApplyWfoForm}
        reload={reload}
      ></CommonDynamicComp>
      <hr className="horizontalLine" />
      <Card className="mt-4 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.applyWfo.headings.wfoStatus}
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
      <Spinner loading={isLoading} />
    </div>
  );
}

export default ApplyWorkFromOfficeDynamic;
