import React, { useEffect, useRef, useState } from "react";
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
import * as XLSX from "xlsx";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import { format, parseISO } from "date-fns";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";

function AdminHolidayConfiguration() {
  const [selectedDate, setSelectedDate] = useState("");
  const [day, setDay] = useState("");
  const [holidayName, setHolidayName] = useState("");
  const [locationList, setLocationList] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [error, setError] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [locationerror, setLocationError] = useState(false);
  const { handleSubmit } = useForm({});
  const [editButtonClicked, setEditButtonClicked] = useState(false);
  const [createButtonClicked, setCreateButtonClicked] = useState(false);
  const [deleteHolidayModal, setDeleteHolidayModal] = useState(false);
  const [deleteHoliday, setDeleteHoliday] = useState([]);
  const [isHolidayActionLoad, setIsHolidayActionLoad] = useState(false);
  const [filterDataLoadByYear, setFilterDataLoadByYear] = useState(false);
  const [holidayId, setHolidayId] = useState(false);
  const [holidaydates, setHolidayDates] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [locationListForFilter, setLocationListForFilter] = useState([]);
  const [holidayYear, setHolidayYear] = useState();
  const [selectedLocation, setSelectedLocation] = useState();
  const [selectedHolidayType, setSelectedHolidayType] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [locationDetails, setLocationDetails] = useState([]);
  const [locationDetailsModal, setLocationDetailsModal] = useState(false);
  const [showCalendarIconDate, setShowCalendarIconDate] = useState(true);
  const [dataCollected, setDataCollected] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [typeOptions, setTypeOptions] = useState([
    { id: 1, title: "Mandatory" },
    { id: 2, title: "Optional" },
  ]);
  const gridRef = useRef(null);

  const handleTypeChange = (e, data) => {
    if (data.value) {
      setErrorFields({
        ...errorFields,
        selectedType: false,
      });
      setSelectedType(data.value);
    } else {
      setSelectedType("");
    }
  };

  const daysOfWeek = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const columnDefs = [
    {
      headerName: appLables.holiday.tableHeader.holidayName,
      field: "holidayName",
      colId: "holidayName",
      flex: 0.5,
    },
    {
      headerName: appLables.holiday.tableHeader.date,
      field: "holidayDate",
      colId: "holidayDate",
      flex: 0.5,
    },
    {
      headerName: appLables.holiday.tableHeader.day,
      field: "holidayDay",
      colId: "holidayDay",
      flex: 0.5,
    },
    {
      headerName: appLables.holiday.tableHeader.type,
      field: "holidayType",
      colId: "holidayType",
      flex: 0.5,
    },
    // {
    //   headerName: "View Locations",
    //   cellRenderer: (params) => {
    //     return (
    //       <div >
    //         <i
    //           class="fa fa-info-circle"
    //           style={{ marginLeft: "50px", cursor: "pointer" }}
    //           aria-hidden="true"
    //           onClick={(e) => {
    //             setLocationDetails(params.data.holidayLocation);
    //             setLocationDetailsModal(true);
    //           }}
    //         ></i>
    //       </div>
    //     );
    //   },
    // },
    {
      headerName: "Locations",
      colId: "Locations",
      cellRenderer: (params) => {
        const locationNames = params.data.holidayLocation.reduce(
          (acc, location, index) => {
            acc += location.cityName;
            if (index !== params.data.holidayLocation.length - 1) {
              console.log(index, params.data.holidayLocation.length - 1);
              acc += ", ";
            }
            return acc;
          },
          ""
        );

        return <div>{locationNames}</div>;
      },
    },
    {
      headerName: appLables.holiday.tableHeader.action,
      flex: 0.5,
      field: "Action",
      colId: "Action",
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
                resetForm();
                setHolidayId(params.data.id);
                setHolidayName(params.data.holidayName);
                handleEditDate(params.data.holidayDate);
                setSelectedType(params.data.holidayType);
                handleSelectedLocations(params.data.holidayLocation);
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

  const handleSelectedLocations = (userRoles) => {
    let userdata = [];
    userRoles.map((item) => {
      userdata.push({
        label: item.cityName,
        value: item.id,
      });
    });
    handleSelectionChange(userdata);
  };

  const handleEditDate = (date) => {
    setSelectedDate(new Date(date));
    setDay(formatDate(new Date(date)));
  };

  // useEffect(() => {
  //   const fetchAllLocations = async () => {
  //     await axios
  //       .get(`${END_POINT.ltsUserURL}/api/user/get-all-office-location-cities`)
  //       .then((response) => {
  //         if (response.data.data.length > 0) {
  //           var locdata = response.data?.data.map((item) => ({
  //             label: item.cityName,
  //             value: item.id,
  //           }));
  //           setLocationList(locdata);
  //           setSelectedLocations(locdata);
  //         }
  //       })
  //       .catch((error) => {
  //         console.log(error);
  //       });
  //   };
  //   fetchAllLocations();
  // }, []);

  useEffect(() => {
    const fetchAllLocations = async () => {
      try {
        const response = await axios.get(
          `${END_POINT.ltsUserURL}/api/user/get-all-office-location-cities`
        );

        if (response.data.data.length > 0) {
          const locdata = response.data.data.map((item) => ({
            label: item.cityName,
            value: item.id,
          }));

          setLocationList(locdata);
          setSelectedLocations(locdata);
          setLocationListForFilter(response.data.data);
        }
      } catch (error) {
        console.log(error);
      }
    };

    fetchAllLocations();
  }, []);

  useEffect(() => {
    const getAllHolidays = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.holidayURL}/holiday/get-all-holiday`)
        .then((response) => {
          if (response.data.data.length > 0) {
            setHolidayDates(
              response.data?.data.map((item) => ({
                Date: item.holidayDate,
              }))
            );
          }
          setRowData(response.data.data);
          console.log(response.data.data);
          setIsLoading(false);
          setDataCollected(true);
        })
        .catch((error) => {
          console.log(error);
        });
      setIsLoading(false);
    };
    getAllHolidays();
  }, [isHolidayActionLoad]);

  useEffect(() => {
    if (holidayYear) {
      getFilteredLeaveHistoryDetails();
    }
  }, [filterDataLoadByYear]);

  const handleDeleteHoliday = async () => {
    let data = {
      id: deleteHoliday.id,
      holidayName: "",
      holidayDate: "",
      holidayDay: "",
    };
    setHolidayYear(new Date(deleteHoliday.holidayDate).getFullYear());
    await axios
      .post(
        `${END_POINT.holidayURL}/holiday/delete-holiday/${localStorage.getItem(
          "empCode"
        )}`,
        data
      )
      .then((response) => {
        if (response.data.message == "Holiday deleted successfully") {
          setFilterDataLoadByYear(!filterDataLoadByYear);
          if (dataCollected) {
            setTimeout(() => {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
            }, 500);
            setDataCollected(false);
          }
        } else {
          NotifyUser(appLables.generic.labels.warn, response.data.message);
        }
      })
      .catch((error) => {
        NotifyUser(appLables.generic.labels.error, error.message);
        console.log(error);
      });
  };

  const handleHolidaySubmit = async () => {
    if (validateForm()) {
      if (createButtonClicked) {
        let locations = selectedLocations.map((locations) => ({
          id: locations.value,
        }));
        let data = {
          holidayDate: dateFormatChange(selectedDate),
          holidayDay: day,
          holidayName: holidayName,
          holidayLocation: locations,
          holidayType: selectedType,
        };
        setHolidayYear(new Date(data.holidayDate).getFullYear());
        await axios
          .post(
            `${END_POINT.holidayURL}/holiday/add-holiday/${localStorage.getItem(
              "empCode"
            )}`,
            data
          )
          .then((response) => {
            console.log(response.data);
            setFilterDataLoadByYear(!filterDataLoadByYear);
            if (response.data.message == "Holiday created successfully") {
              setIsHolidayActionLoad(!isHolidayActionLoad);
              resetForm();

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
        setCreateButtonClicked(false);
      }

      if (editButtonClicked) {
        let locations = selectedLocations.map((locations) => ({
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
        setHolidayYear(new Date(data.holidayDate).getFullYear());
        await axios
          .post(
            `${
              END_POINT.holidayURL
            }/holiday/update-holiday/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            if (response.data.message == "Holiday updated successfully") {
              setFilterDataLoadByYear(!filterDataLoadByYear);
              resetForm();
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

  const handleHolidayName = (event) => {
    setHolidayName(event.target.value);
    setErrorFields({
      ...errorFields,
      holidayName: false,
    });
    const element = document.getElementById("holidayName");
    element.classList.remove("error-border");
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

  const isDateEnabled = (date) => {
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const formattedDate = date.toISOString().split("T")[0];

    const isHoliday = Object.values(holidaydates);
    return !isWeekend || !isHoliday;
  };

  const handleDateChange = (date) => {
    if (date) {
      setSelectedDate(date);
      setDay(formatDate(date));
      setErrorFields({
        ...errorFields,
        selectedDate: false,
      });
      const element = document.getElementById("selectedDate");
      element.classList.remove("error-border");
      setShowCalendarIconDate(false);
    } else {
      setSelectedDate("");
      setShowCalendarIconDate(true);
    }
  };

  const handleSelectionChange = (selectedOptions) => {
    setSelectedLocations(selectedOptions);
    setLocationError(false);
  };

  const resetForm = (e) => {
    setSelectedType("");
    setSelectedDate("");
    setHolidayName("");
    setDay("");
    setSelectedLocations([]);
    setCreateButtonClicked(false);
    setEditButtonClicked(false);
    setSelectedLocations(locationList);
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
    setErrorFields({
      holidayName: false,
      selectedDate: false,
      selectedType: false,
    });
    setLocationError(false);
    const fields = ["holidayName", "selectedDate", "selectedType"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const validateForm = () => {
    let isValid = true;
    let locationValidation = locationListValidation();

    if (
      holidayName === "" ||
      selectedDate === null ||
      selectedDate === "" ||
      day === "" ||
      selectedType === "" ||
      locationValidation === false
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (holidayName === "") {
        errorFields.holidayName = true;
      }
      if (selectedDate === null || selectedDate === "") {
        errorFields.selectedDate = true;
      }
      if (locationValidation === false) {
        locationErrorHandler();
      }
      if (selectedType === "") {
        errorFields.selectedType = true;
      }
      isValid = false;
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
    return isValid;
  };

  const locationListValidation = () => {
    let isValid = true;
    if (selectedLocations.length === 0) {
      return (isValid = false);
    }
    return isValid;
  };
  const locationErrorHandler = () => {
    if (selectedLocations.length === 0) {
      setLocationError(true);
    }
  };

  // useEffect(() => {
  //   const fetchAllLocations = async () => {
  //     await axios
  //       .get(`${END_POINT.ltsUserURL}/api/user/get-all-office-location-cities`)
  //       .then((response) => {
  //         setLocationListForFilter(response.data.data);
  //       })
  //       .catch((error) => {
  //         console.log(error);
  //       });
  //   };
  //   fetchAllLocations();
  // }, []);

  const getLocationOptions = () => {
    let optionsSource = [];
    locationListForFilter.map((location) =>
      optionsSource.push({
        key: location.id,
        value: location.id,
        text: location.cityName,
      })
    );
    return optionsSource;
  };

  useEffect(() => {
    setHolidayYear(new Date().getFullYear());
  }, []);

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

    for (let i = 1; i <= futureYears; i++) {
      const year = currentYear + i;
      optionsSource.push({
        key: year,
        value: year,
        text: year.toString(),
      });
    }

    optionsSource.sort((a, b) => b.key - a.key);

    return optionsSource;
  };

  const locationHandler = (e, data) => {
    if (data.value) {
      setErrorFields({
        ...errorFields,
        selectedLocation: false,
        holidayYear: false,
        selectedHolidayType: false,
      });
      const fields = ["holidayYear", "selectedLocation", "selectedHolidayType"];

      fields.forEach((fieldName) => {
        const element = document.getElementById(fieldName);
        if (element) {
          element.classList.remove("error-border");
        }
      });
      setSelectedLocation(data.value);
    } else {
      setSelectedLocation("");
    }
  };

  const yearHandler = (e, data) => {
    if (data.value) {
      setErrorFields({
        ...errorFields,
        selectedLocation: false,
        holidayYear: false,
        selectedHolidayType: false,
      });
      const fields = ["holidayYear", "selectedLocation", "selectedHolidayType"];

      fields.forEach((fieldName) => {
        const element = document.getElementById(fieldName);
        if (element) {
          element.classList.remove("error-border");
        }
      });
      setHolidayYear(data.value);
    } else {
      setHolidayYear("");
    }
  };

  const typeHandler = (e, data) => {
    if (data.value) {
      setErrorFields({
        ...errorFields,
        selectedLocation: false,
        holidayYear: false,
        selectedHolidayType: false,
      });
      const fields = ["holidayYear", "selectedLocation", "selectedHolidayType"];

      fields.forEach((fieldName) => {
        const element = document.getElementById(fieldName);
        if (element) {
          element.classList.remove("error-border");
        }
      });
      setSelectedHolidayType(data.value);
    } else {
      setSelectedHolidayType(null);
    }
  };

  const getFilteredLeaveHistoryDetails = async () => {
    if (validateFilterForm()) {
      const data = {
        year: holidayYear,
        holidayLocationId: selectedLocation,
        holidayType: selectedHolidayType,
      };
      console.log(data)
      try {
        setIsLoading(true);
        const response = await axios.post(
          `${END_POINT.holidayURL}/holiday/filter-holiday-without-type`,
          data
        );
        if (response.data.data && response.data.data.length > 0) {
          setRowData(response.data.data);
          setIsLoading(false);
        } else {
          NotifyUser(appLables.generic.labels.warn, "No matching leaves");
          setRowData([]);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const validateFilterForm = () => {
    const validation = {
      isValid: true,
      errorFields: {},
    };

    const addError = (fieldNames, message) => {
      NotifyUser(appLables.generic.labels.error, message);
      fieldNames.forEach((fieldName) => {
        validation.errorFields[fieldName] = true;
      });
      validation.isValid = false;
    };
    if (!selectedLocation && !holidayYear && !selectedHolidayType) {
      addError(
        ["holidayYear", "selectedLocation", "selectedHolidayType"],
        "Please fill any of the fields"
      );
    } else {
      const yearPattern = /^(19|20)\d{2}$/;
      const validateYear = (fieldName, dateValue) => {
        const isYearValid = yearPattern.test(
          new Date(dateValue).getFullYear().toString()
        );
        if (!isYearValid && dateValue) {
          addError(fieldName, "Please enter a valid date!");
        }
      };

      validateYear("holidayYear", holidayYear);
    }
    Object.keys(validation.errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.toggle(
          "error-border",
          validation.errorFields[fieldName]
        );
      }
    });

    return validation.isValid;
  };

  const resetFilterForm = (e) => {
    setHolidayYear(new Date().getFullYear());
    setSelectedLocation("");
    setSelectedHolidayType(null);
    setIsHolidayActionLoad(!isHolidayActionLoad);
    resetFilterFormErrors();
  };

  const resetFilterFormErrors = (e) => {
    setErrorFields({
      holidayYear: false,
      selectedLocation: false,
      selectedHolidayType: false,
    });
    const fields = ["holidayYear", "selectedLocation", "selectedHolidayType"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };
  const getTypeList = () => {
    let optionSource = [];
    typeOptions.map((selectedType) => {
      optionSource.push({
        key: selectedType.id,
        value: selectedType.title,
        text: selectedType.title,
      });
    });
    return optionSource;
  };

  const handleExportToExcel = () => {
    console.log(gridRef.current.gridApi);
    if (gridRef.current.gridApi) {
      const rowData = [];
      gridRef.current.gridApi.forEachNode((node) => {
        const row = {
          holidayName: node.data.holidayName,
          holidayDate: node.data.holidayDate,
          holidayDay: node.data.holidayDay,
          holidayType: node.data.holidayType,
          Locations: node.data.holidayLocation
            .map((location) => location.cityName)
            .join(", "),
        };
        rowData.push(row);
      });
      console.log(rowData);
      const ws = XLSX.utils.json_to_sheet(rowData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      XLSX.writeFile(wb, "holiday-list.xlsx");
    }
  };

  return (
    <div>
      <Card className="me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">
            {appLables.holiday.headings.holidayConfiguration}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(handleHolidaySubmit)}>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.holiday.labels.holidayName}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <input
                        type="text"
                        id="holidayName"
                        name="holidayName"
                        placeholder="Holiday Name"
                        value={holidayName}
                        onChange={handleHolidayName}
                        pattern="[A-Za-z ]+"
                        title="Please enter alphabetic characters only"
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.holiday.labels.location}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <MultiSelectDropDown
                        className={`${
                          locationerror ? "error-border-multi-select" : ""
                        } multi-select rmsc`}
                        options={locationList}
                        updateSelection={handleSelectionChange}
                        selectedValues={selectedLocations}
                        hasSelectAll={true}
                        disableSearch={true}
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
                        {appLables.holiday.labels.date}:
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

                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.holiday.labels.type}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <SearchableDropDown
                        name="selectedType"
                        id="selectedType"
                        value={selectedType}
                        options={getTypeList()}
                        onChange={handleTypeChange}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>{appLables.holiday.labels.day}:</label>
                    </Col>
                    <Col md={7}>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        id="Day"
                        value={day}
                        disabled={true}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row style={{ textAlign: "right" }}>
                <div>
                  {editButtonClicked ? (
                    <button
                      class="compoffApplyButton"
                      onClick={() => {
                        setEditButtonClicked(true);
                      }}
                    >
                      {appLables.generic.buttons.update}
                    </button>
                  ) : (
                    <button
                      class="compoffApplyButton"
                      onClick={() => {
                        setCreateButtonClicked(true);
                      }}
                    >
                      {appLables.generic.buttons.add}
                    </button>
                  )}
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
      <hr />
      <div className="applyLeaveTable">
        <Card className="mt-3 me-2 mb-2">
          <Card.Header className="cardHeader">
            <div className="cardHeading">
              {appLables.holiday.headings.holidayList}
              <button
                class="compoffApplyButton"
                style={{ float: "right", marginTop: "2px" }}
                type="button"
                onClick={handleExportToExcel}
              >
                {appLables.generic.buttons.exportToExcel}
              </button>
            </div>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3" style={{ marginLeft: "2px" }}>
              <Col md={3} sm={12}>
                <Row className="align-items-center">
                  <Col md={3}>
                    <label> {appLables.holiday.labels.location}:</label>
                  </Col>
                  <Col md={9}>
                    <SearchableDropDown
                      name="selectedLocation"
                      id="selectedLocation"
                      value={selectedLocation}
                      options={getLocationOptions()}
                      onChange={locationHandler}
                    />
                  </Col>
                </Row>
              </Col>
              <Col md={3} sm={12}>
                <Row className="align-items-center">
                  <Col md={3}>
                    <label>{appLables.holiday.labels.year}:</label>
                  </Col>
                  <Col md={9}>
                    <SearchableDropDown
                      name="holidayYear"
                      id="holidayYear"
                      value={holidayYear}
                      options={getYearOptions()}
                      onChange={yearHandler}
                    />
                  </Col>
                </Row>
              </Col>
              <Col md={3} sm={12}>
                <Row className="align-items-center">
                  <Col md={3}>
                    <label> {appLables.holiday.labels.type}:</label>
                  </Col>
                  <Col md={9}>
                    <SearchableDropDown
                      name="selectedHolidayType"
                      id="selectedHolidayType"
                      value={selectedHolidayType}
                      options={getTypeList()}
                      onChange={typeHandler}
                    />
                  </Col>
                </Row>
              </Col>
              <Col
                md={3}
                sm={12}
                className="text-md-right mt-md-0 mt-3"
                style={{ textAlign: "right" }}
              >
                <div className="registerCompOffButton">
                  <button
                    class="compoffApplyButton"
                    onClick={() => {
                      getFilteredLeaveHistoryDetails();
                    }}
                  >
                    {appLables.holiday.buttons.search}
                  </button>
                  &emsp;
                  <button
                    class="compoffResetButton "
                    type="reset"
                    onClick={() => {
                      resetFilterForm();
                    }}
                  >
                    {appLables.holiday.buttons.reset}
                  </button>
                  &emsp;
                </div>
              </Col>
            </Row>
            <hr></hr>
            {/* <Row style={{ marginBottom: "20px" }} /> */}
            <AgGrid
              ref={gridRef}
              height={window.innerHeight - 321}
              rows={rowData}
              columns={columnDefs}
              // rowHeight={50}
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

export default AdminHolidayConfiguration;
