import React, { useEffect, useState } from "react";
import axios from "axios";
import END_POINT from "../../END_POINT";
import { useForm } from "react-hook-form";
import CommonDynamicTabs from "../CommonComponents/CommonDynamicTabs";
import { format, parseISO } from "date-fns";
import { set } from "lodash";
import { Card } from "react-bootstrap";
import { appLables } from "../../LabelConfig";
import AgGrid from "../AgGrid/AgGrid";
import Spinner from "../Spinner/Spinner";
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Table,
} from "react-bootstrap";
import NotifyUser from "../Notifications/NotifyUser";
import { CLOSING } from "ws";
import CommonDynamicComp from "../CommonComponents/CommonDynamicComp";

function HolidayConfigDynamic() {
  const [allTabs, setAllTabs] = useState([]);
  const [activeTab, setActiveTab] = useState("");
  const [isLoad, setIsLoad] = useState(false);

  const [selectedDate, setSelectedDate] = useState("");
  const [day, setDay] = useState("");
  const [holidayName, setHolidayName] = useState("");
  const [locationList, setLocationList] = useState([]);
  const [locationOptions, setLocationOptions] = useState([]);
  const [selectedOfficeLocation, setSelectedOfficeLocation] = useState([]);
  const [load, setLoad] = useState(false);
  const [rowData, setRowData] = useState([]);
  const [loader, setLoader] = useState(false);
  const [error, setError] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [locationError, setLocationError] = useState(false);
  const [formattedDate, setFormattedDate] = useState("");
  const [editButtonClicked, setEditButtonClicked] = useState(false);
  const [deleteHolidayModal, setDeleteHolidayModal] = useState(false);
  const [deleteHoliday, setDeleteHoliday] = useState([]);
  const [isHolidayActionLoad, setIsHolidayActionLoad] = useState(false);
  const [holidayId, setHolidayId] = useState(false);
  const [holidaydates, setHolidayDates] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [locationListForFilter, setLocationListForFilter] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [locationDetails, setLocationDetails] = useState([]);
  const [locationDetailsModal, setLocationDetailsModal] = useState(false);
  const [showCalendarIconDate, setShowCalendarIconDate] = useState(true);
  const [holidayYear, setHolidayYear] = useState(new Date().getFullYear());
  const [selectedLocation, setSelectedLocation] = useState();
  const [dataCollected, setDataCollected] = useState(false);
  const [columnDefs, setColumnDefs] = useState([]);

  const [formData, setFormData] = useState({});
  const [tabId, setTabId] = useState();
  const [dataObject, setDataObject] = useState([]);
  const [dataConfig, setDataConfig] = useState([]);
  const [header, setHeader] = useState("");

  const typeOptions = [
    { id: 1, value: "Mandatory" },
    { id: 2, value: "Optional" },
  ];

  const headerList = [
    { id: 1, value: "Holiday Configuration", tabName: "Add Holiday" },
    { id: 2, value: "Holiday List", tabName: "View Mandatory Holiday" },
    { id: 3, value: "Holiday List", tabName: "View Optional Holiday" },
  ];

  const columnDefsAddHolidayTab = [
    {
      headerName: appLables.holiday.tableHeader.holidayName,
      field: "holidayName",
    },
    { headerName: appLables.holiday.tableHeader.date, field: "holidayDate" },
    { headerName: appLables.holiday.tableHeader.day, field: "holidayDay" },
    {
      headerName: "View Locations",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-info-circle"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                setLocationDetails(params.data.holidayLocation);
                setLocationDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
    {
      headerName: appLables.holiday.tableHeader.action,
      field: "Action",
      filter: false,
      sortable: false,
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-edit"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                resetHolidayForm();


                setDataForEdit(params.data);
                setEditButtonClicked(true);
              }}
            ></i>
            <i
              class="fa fa-trash"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                setDeleteHoliday(params.data);
                setDeleteHolidayModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const columnDefsFilterHoliday = [
    {
      headerName: "Holiday Name",
      field: "holidayName",
    },
    {
      headerName: "Holiday Day",
      field: "holidayDay",
    },
    {
      headerName: "Holiday Day",
      field: "holidayDate",
    },
    {
      headerName: "View Locations",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-info-circle"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                setLocationDetails(params.data.holidayLocation);
                setLocationDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    setFormData((prevFormData) => ({
      ...prevFormData,
      year: new Date().getFullYear(),
    }));
    let columnDefs =
      activeTab === "Add Holiday"
        ? columnDefsAddHolidayTab
        : columnDefsFilterHoliday;
    setColumnDefs(columnDefs);
  }, [activeTab]);

  useEffect(() => {
    const handleTabId = () => {
      allTabs.forEach((tab) => {
        if (tab.tabName === activeTab) {
          setTabId(tab.id);
        }
      });
    };
    handleTabId();
  }, [activeTab, allTabs]);

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    resetHolidayForm();
  };

  useEffect(() => {
    const getAllTabs = async () => {
      const data = {
        id: null,
        fkMenuId: 1016,
        screenName: null,
        desc: null,
        tabName: null,
        isEnabled: null,
        isTab: null,
      };

      await axios
        .post(
          `${END_POINT.ltsConfigURL}/screen-config/get-screen-configByName`,
          data
        )
        .then((response) => {
          const Data = [];
          setAllTabs(response.data[0].data);
          setActiveTab(response.data[0].data[0].tabName);
        })
        .catch((error) => console.log(error));
    };
    getAllTabs();
  }, []);

  useEffect(() => {
    setIsLoading(true);
    const fetchAllLocations = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-office-location-cities`)
        .then((response) => {
          if (response.data.data.length > 0) {
            setLocationOptions(response.data.data);
            var locdata = response.data?.data.map((item) => ({
              label: item.cityName,
              value: item.id,
            }));
            setLocationList(locdata);
            setSelectedOfficeLocation(locdata);
            setFormData((prevFormData) => ({
              ...prevFormData,
              officeLocation: locdata,
            }));
            setIsLoading(false);
          }
        })
        .catch((error) => {
          console.log(error);
        });
    };
    fetchAllLocations();
    setIsLoading(false);
  }, [activeTab]);

  useEffect(() => {
    console.log(locationList, 253);
    setSelectedOfficeLocation(locationList);
    setFormData((prevFormData) => ({
      ...prevFormData,
      officeLocation: locationList,
    }));
  }, [activeTab]);

  const handleHolidayName = (data) => {
    setHolidayName(data);
    setErrorFields({
      ...errorFields,
      holidayName: false,
    });
    setFormData((prevFormData) => ({
      ...prevFormData,
      holidayName: data,
    }));
    const element = document.getElementById("holidayName");
    element.classList.remove("error-border");
  };

  const handleOfficeLocationSelection = (selectedOptions) => {
    setSelectedOfficeLocation(selectedOptions);
    setLocationError(false);
    setFormData((prevFormData) => ({
      ...prevFormData,
      officeLocation: selectedOptions,
    }));
  };

  const formatDate = (date) => {
    return date
      ? format(typeof date === "string" ? parseISO(date) : date, "EEEE")
      : "";
  };

  const dateFormatChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, selectedDate: false });
    }
    const inputDate = new Date(date);
    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, "0");
    const day = String(inputDate.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;
    return formattedDate;
  };

  const handleDateChange = (date) => {
    if (date || date === "") {
      setSelectedDate(date);
      setDay(formatDate(date));
      setErrorFields({
        ...errorFields,
        date: false,
      });
      const element = document.getElementById("date");
      element.classList.remove("error-border");
      setShowCalendarIconDate(false);
      setFormData((prevFormData) => ({
        ...prevFormData,
        date: date,
      }));
      setFormData((prevFormData) => ({
        ...prevFormData,
        day: formatDate(date),
      }));
    } else {
      setSelectedDate("");
      setFormData((prevFormData) => ({
        ...prevFormData,
        date: "",
      }));
      setFormData((prevFormData) => ({
        ...prevFormData,
        day: "",
      }));
    }
    setShowCalendarIconDate(true);
  };

  const typeOptionsList = () => {
    let optionsSource = [];
    typeOptions.map((option) =>
      optionsSource.push({
        key: option.id,
        value: option.id,
        text: option.value,
      })
    );
    return optionsSource;
  };

  const setTypeForEdit = (text) => {
    console.log(text)
    typeOptionsList().map((item)=>{
      console.log(item,350)
      if(item.text===text){
        setSelectedType(item.text)
        setFormData((prevFormData) => ({
          ...prevFormData,
          type: item.value,
        }));
      }
    })
  };
  const handleTypeChange = (e, data) => {
    if (data.value || data.value === "") {
      data.options.map((item) => {
        console.log(item,360)
        if (item.value === data.value) {
          setSelectedType(item.text);
          setFormData((prevFormData) => ({
            ...prevFormData,
            type: item.value,
          }));
        }
      });
    }
  };

  const getLocationOptions = () => {
    let optionsSource = [];
    locationOptions.map((location) =>
      optionsSource.push({
        key: location.id,
        value: location.id,
        text: location.cityName,
      })
    );
    return optionsSource;
  };

  const handleLocation = (e, data) => {
    if (data.value || data.value === "") {
      setErrorFields({ ...errorFields, year: false });
      const element = document.getElementById("year");
      element.classList.remove("error-border");
      setSelectedLocation(data.value);
      setFormData((prevFormData) => ({
        ...prevFormData,
        location: data.value,
      }));
    }
  };

  const getYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const pastYears = 10;
    const futureYears = 2;

    let optionsSource = [];
    for (let i = 0; i < pastYears; i++) {
      const year = currentYear - i;
      optionsSource.push({
        key: year,
        value: year,
        text: year.toString(),
      });
    }
    return optionsSource;
  };

  const handleYearChange = (e, data) => {
    if (data.value || data.value === "") {
      setErrorFields({ ...errorFields, location: false });
      const element = document.getElementById("location");
      element.classList.remove("error-border");
      setHolidayYear(data.value);
      setFormData((prevFormData) => ({
        ...prevFormData,
        year: data.value,
      }));
    } else {
      setHolidayYear("");
    }
  };

  const handleDeleteHoliday = async () => {
    let data = {
      id: deleteHoliday.id,
      holidayName: "",
      holidayDate: "",
      holidayDay: "",
    };
    await axios
      .post(
        `${END_POINT.holidayURL}/holiday/delete-holiday/${localStorage.getItem(
          "empCode"
        )}`,
        data
      )
      .then((response) => {
        NotifyUser(appLables.generic.labels.success, response.data.message);
        setIsHolidayActionLoad(!isHolidayActionLoad);
      })
      .catch((error) => {
        NotifyUser(appLables.generic.labels.error, error.message);
        console.log(error);
      });
  };

  const handleEditDate = (date) => {
    setSelectedDate(new Date(date));
    setDay(formatDate(new Date(date)));
  };

  const handleSelectedLocations = (userRoles) => {
    let userdata = [];
    userRoles.map((item) => {
      userdata.push({
        label: item.cityName,
        value: item.id,
      });
    });
    handleOfficeLocationSelection(userdata);
  };

  useEffect(() => {
    setIsLoading(true);

    const getAllHolidays = async () => {
      let url;

      // Set the URL based on the active tab
      if (activeTab === "Add Holiday") {
        url = `${END_POINT.holidayURL}/holiday/get-all-holiday`;
      } else if (activeTab === "View Mandatory Holiday") {
        url = `${END_POINT.holidayURL}/holiday/get-all-mandatory-holiday-admin`;
      } else if (activeTab === "View Optional Holiday") {
        url = `${END_POINT.holidayURL}/holiday/get-all-optional-holiday-admin`;
      }

      try {
        const response = await axios.get(url);
        console.log(response.data.data);

        if (response.data.data.length > 0) {
          setHolidayDates(
            response.data?.data.map((item) => ({
              Date: item.holidayDate,
            }))
          );
        }

        setRowData(response.data.data);
        setIsLoading(false);
        setDataCollected(true);
      } catch (error) {
        console.log(error);
        setIsLoading(false);
      }
    };

    getAllHolidays();
  }, [isHolidayActionLoad, activeTab, isLoad]);

  const validateFormDyamic = () => {
    let isValid = true;
    let removeError = false;

    dataObject.map((item) => {
      if (activeTab === "Add Holiday") {
        if (
          item.enabled && item.required && 
          (formData[item.compDesc] === "" ||
            formData[item.compDesc] === undefined)
        ) {
          console.log(item, 497);
          isValid = false;
          setErrorFields({ ...errorFields, [item.compDesc]: true });
          const element = document.getElementById(item.compDesc);
          if (element) {
            element.classList.add("error-border");
          }
        }
      } else {
        console.log("else")
        dataObject.forEach((field) => {
          const fieldValue = field.compDesc;
    
          if (item.enabled && (formData[fieldValue] === "" || formData[fieldValue] === undefined)) {
            console.log(true)
            isValid = false;
            setErrorFields({ ...errorFields, [fieldValue]: true });
            const element = document.getElementById(fieldValue);
            if (element) {
              element.classList.add("error-border");
            }
          }
        });
    
        if (
          dataObject.some(
            (field) =>
              formData[field.compDesc] !== "" &&
              formData[field.compDesc] !== undefined
          )
        ) {
          const fieldWithValues = dataObject.filter(
            (field) =>
              formData[field.compDesc] !== "" &&
              formData[field.compDesc] !== undefined
          );
    
          fieldWithValues.forEach((field) => {
            if (
              formData[field.compDesc] !== undefined &&
              formData[field.compDesc] !== ""
            ) {
              isValid = true;
              removeError = true;
            } else isValid = false;
          });
        }
    
        if (removeError) {
          dataObject.map((field) => {
            setErrorFields({ ...errorFields, [field.compDesc]: true });
            const element = document.getElementById(field.compDesc);
            if (element) {
              element.classList.remove("error-border");
            }
          });
        }
      }
    });
   
  
    if (!isValid) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill all the mandatory fields"
      );
    }
    console.log(isValid, 548);
    return isValid;
  };

  const resetHolidayForm = () => {
    setIsLoad(!isLoad)
    setSelectedType("");
    setSelectedDate("");
    setHolidayName("");
    setDay("");
    setSelectedOfficeLocation(locationList);
    setEditButtonClicked(false);
    setSelectedLocation("");
    setHolidayYear("");
    getDefaultFormData();
    resetFormDynamic();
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
    setLocationError(false);
  };

  useEffect(() => {
    const getScreenComponentDetails = async () => {
      if (!tabId) return; // Skip if tabId is not set

      const data = {
        id: null,
        fkScreenId: tabId,
        compLabel: null,
        compType: null,
        compDesc: null,
        orderNo: null,
        isEnabled: null,
      };

      try {
        const response = await axios.post(
          `${END_POINT.ltsConfigURL}/screen-component-config/get-screen-componentsByName`,
          data
        );

        const Data = response.data[0].data || [];
        const filteredData = Data.filter((item) => item.enabled === true);
        setDataObject(filteredData);
      } catch (error) {
        console.log(error);
      }
    };

    getScreenComponentDetails();
  }, [tabId]);

  const getFilteredOptionalHolidays = async () => {
    console.log(1);
    if (validateFormDyamic()) {
      const data = {
        year: holidayYear,
        holidayLocationId: selectedLocation,
        holidayType: "Optional",
      };
      try {
        setIsLoading(true);
        const response = await axios.post(
          `${END_POINT.holidayURL}/holiday/filter-holiday-with-type`,
          data
        );
        if (response.data.data && response.data.data.length > 0) {
          setRowData(response.data.data);
          setIsLoading(false);
        } else {
          NotifyUser(appLables.generic.labels.warn, "No matching leaves");
        }
      } catch (error) {
        console.log(error);
      }

      setIsLoading(false);
    }
  };

  const getFilteredMandatoryHolidays = async () => {
    console.log(2);
    if (validateFormDyamic()) {
      const data = {
        year: holidayYear,
        holidayLocationId: selectedLocation,
        holidayType: "Mandatory",
      };
      try {
        setIsLoading(true);
        const response = await axios.post(
          `${END_POINT.holidayURL}/holiday/filter-holiday-with-type`,
          data
        );
        if (response.data.data && response.data.data.length > 0) {
          setRowData(response.data.data);
          setIsLoading(false);
        } else {
          NotifyUser(appLables.generic.labels.warn, "No matching leaves");
        }
      } catch (error) {
        console.log(error);
      }

      setIsLoading(false);
    }
  };

  const addHoliday = async () => {
    console.log(3);
    if (validateFormDyamic()) {
      let locations = selectedOfficeLocation.map((locations) => ({
        id: locations.value,
      }));
      let data = {
        holidayDate: dateFormatChange(selectedDate),
        holidayDay: day,
        holidayName: holidayName,
        holidayLocation: locations,
        holidayType: selectedType,
      };
      console.log(data);
      await axios
        .post(
          `${END_POINT.holidayURL}/holiday/add-holiday/${localStorage.getItem(
            "empCode"
          )}`,
          data
        )
        .then((response) => {
          if (response.data.message == "Holiday created successfully") {
            setIsHolidayActionLoad(!isHolidayActionLoad);
            resetHolidayForm();

            if (dataCollected) {
              setTimeout(() => {
                NotifyUser(
                  appLables.generic.labels.success,
                  response.data.message
                );
              }, 500);
              setDataCollected(false);
            }
          } else if (
            response.data.message == "Holiday already exists" ||
            response.data.message == "User doesn't exist" ||
            response.data.message == "System config doesn't exist" ||
            response.data.message == "System config constant doesn't exist" ||
            response.data.message == "Mandatory holiday reached the limit"
          ) {
            NotifyUser(appLables.generic.labels.warn, response.data.message);
          } else {
            NotifyUser(appLables.generic.labels.error, response.data.message);
          }
        })
        .catch((error) => {
          console.log(error);
        });

      if (editButtonClicked) {
        let locations = selectedOfficeLocation.map((locations) => ({
          id: locations.value,
        }));
        let data = {
          id: holidayId,
          holidayDate: dateFormatChange(selectedDate),
          holidayDay: day,
          holidayName: holidayName,
          holidayLocation: locations,
          holidayType: selectedType,
        };
        console.log(data);
        await axios
          .post(
            `${
              END_POINT.holidayURL
            }/holiday/update-holiday/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            if (response.data.message == "Holiday updated successfully") {
              setIsHolidayActionLoad(!isHolidayActionLoad);
              resetHolidayForm();
              if (dataCollected) {
                setTimeout(() => {
                  NotifyUser(
                    appLables.generic.labels.success,
                    response.data.message
                  );
                }, 500);
                setDataCollected(false);
              }
            } else if (
              response.data.message ==
                "Holiday with the same date already exists" ||
              response.data.message == "User doesn't exist" ||
              response.data.message == "System config doesn't exist" ||
              response.data.message == "System config constant doesn't exist" ||
              response.data.message == "Mandatory holiday reached the limit" ||
              response.data.message == "Holiday doesn't exist"
            ) {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            } else {
              NotifyUser(appLables.generic.labels.error, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
          });
        setEditButtonClicked(false);
      }
    }
  };

  const setDataForEdit = (data) => {
    console.log(data,765)
    setHolidayId(data.id);
    setHolidayName(data.holidayName);
    setTypeForEdit(data.holidayType)
    setSelectedDate(new Date(data.holidayDate));
    setDay(formatDate(new Date(data.holidayDate)));
    handleSelectedLocations(data.holidayLocation);
    setFormData((prevFormData) => ({
      ...prevFormData,
      holidayName:data.holidayName,
      date: new Date(data.holidayDate),
      day: formatDate(new Date(data.holidayDate)),
    }));
    console.log(formData["holidayName"])
  };

  const handleSubmit = () => {
    if (activeTab === "Add Holiday") {
      return addHoliday();
    } else if (activeTab === "View Mandatory Holiday") {
      return getFilteredMandatoryHolidays();
    } else {
      return getFilteredOptionalHolidays();
    }
  };

  useEffect(() => {
    const dataConfiguration = {
      holidayName: {
        onChangeHandler: handleHolidayName,
        placeholder: "Holiday Name",
      },
      officeLocation: {
        options: locationList,
        updateSelection: handleOfficeLocationSelection,
        selectedValues: selectedOfficeLocation,
        hasSelectAll: true,
        disableSearch: true,
        error: locationError,
      },
      date: {
        onChangeHandler: handleDateChange,
        selected: selectedDate,
        showCalendarIcon: showCalendarIconDate,
      },
      type: {
        options: typeOptionsList(),
        onChangeHandler: handleTypeChange,
      },
      day: {
        disabled: true,
      },
      location: {
        options: getLocationOptions(),
        onChangeHandler: handleLocation,
      },
      year: {
        options: getYearOptions(),
        onChangeHandler: handleYearChange,
      },
    };
    setDataConfig(dataConfiguration);
  }, [
    locationList,
    getLocationOptions,
    getYearOptions,
    handleYearChange,
    handleLocation,
  ]);

  const getDefaultFormData = () => {
    console.log(formData["officeLocation"]);
    let data = {};
    dataObject.map((item) => {
      data = {
        ...data,
        [item.compDesc]:
          item.compType !== "MultiSelectDropDown" ? "" : locationList,
      };
    });
    setFormData(data);
    console.log(data, 804);
  };

  return (
    <div>
      <CommonDynamicTabs
        screenType={activeTab === "Add Holiday" ? "" : "historyScreen"}
        header={headerList}
        tabsForScreen={allTabs}
        currentTab={activeTab}
        dataObject={dataObject}
        dataConfig={dataConfig}
        formData={formData}
        setFormData={setFormData}
        onTabChange={handleTabChange}
        submitHandler={handleSubmit}
        resetForm={resetHolidayForm}
      ></CommonDynamicTabs>
      <hr className="horizontalLine" />
      <div className="applyLeaveTable">
        <Card className="mt-3 me-2 mb-2">
          <Card.Header className="cardHeader">
            <div className="cardHeading">
              {appLables.holiday.headings.holidayList}
            </div>
          </Card.Header>
          <Card.Body>
            <AgGrid
              height={window.innerHeight - 350}
              rows={rowData}
              columns={columnDefs}
              headerHeight={40}
              pagination={true}
              pageSize={5}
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
        show={deleteHolidayModal}
        onHide={() => setDeleteHolidayModal(false)}
        centered
      >
        <ModalHeader>Delete Holiday</ModalHeader>
        <ModalBody>
          <text>Are you sure you want to delete this leave?</text>
        </ModalBody>
        <ModalFooter style={{ padding: "1px", marginRight: "3px" }}>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              handleDeleteHoliday();
              setDeleteHolidayModal(false);
            }}
          >
            Yes
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setDeleteHolidayModal(false)}
          >
            No
          </Button>
        </ModalFooter>
      </Modal>
      <Modal
        show={locationDetailsModal}
        onHide={() => {
          setLocationDetailsModal(false);
        }}
        centered
        dialogClassName="modal-100w"
      >
        <ModalHeader closeButton>Location Details</ModalHeader>
        <ModalBody
          className="p-3"
          style={{ maxHeight: "20rem", overflowY: "auto" }}
        >
          {locationDetails.length !== 0 ? (
            <Table className="mt-2" striped bordered>
              <tbody>
                <tr>
                  <th>City Name</th>
                </tr>
                {locationDetails.map((item) => (
                  <tr>
                    <td>{item.cityName}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <text>No city assigned!</text>
          )}
        </ModalBody>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default HolidayConfigDynamic;
