import React, { useEffect, useRef, useState } from "react";
import AgGrid from "../AgGrid/AgGrid";
import * as XLSX from "xlsx";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import END_POINT from "../../END_POINT";
import {
  Button,
  Card,
  Col,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "react-bootstrap";
import NotifyUser from "../Notifications/NotifyUser";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import Spinner from "../Spinner/Spinner";

function UserViewHolidays() {
  const [rowData, setRowData] = useState([]);
  const [rowDataForOptinalHoliday, setRowDataForOptinalHoliday] = useState([]);
  const [noOfOptionalHoliday, setNoOfOptionalHoliday] = useState();
  const [selectedRows, setSelectedRows] = useState([]);
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [dataLength, setDataLength] = useState(0);
  const [isLoad, setIsLoad] = useState(false);
  const [holidayYear, setHolidayYear] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [locationListForFilter, setLocationListForFilter] = useState([]);
  const [selectedHolidayType, setSelectedHolidayType] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isOptionalHolidaySelected, setIsOptionalHolidaySelected] =
    useState(false);
  const [typeOptions, setTypeOptions] = useState([
    { id: 1, title: "Mandatory" },
    { id: 2, title: "Optional" },
  ]);
  const gridRef = useRef(null);
  const validRoles = [
    "Project Manager",
    "Department Head",
    "India Head",
    "Hr Head",
  ];
  const shouldRenderLocationFilter = validRoles.includes(
    localStorage.getItem("loggedInRole")
  );
  useEffect(() => {
    setHolidayYear(new Date().getFullYear());
  }, []);

  const columnDefsForHoliday = [
    {
      headerName: "Holiday Name",
      field: "holidayName",
      colId: "holidayName",
    },
    {
      headerName: "Holiday Day",
      field: "holidayDay",
      colId: "holidayDay",
    },
    {
      headerName: "Holiday Date",
      field: "holidayDate",
      colId: "holidayDate",
    },
    {
      headerName: "Holiday Type",
      field: "holidayType",
      colId: "holidayType",
    },
  ];

  useEffect(() => {
    const fetchUserHolidayData = async () => {
      try {
        setIsLoading(true);
        const userHolidaysResponse = await axios.get(
          `${
            END_POINT.holidayURL
          }/holiday/get-all-user-holiday/${localStorage.getItem(
            "empCode"
          )}/${new Date().getFullYear()}`
        );
        setRowData(userHolidaysResponse.data.data);
        setIsLoading(false);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserHolidayData();
  }, [isLoad]);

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

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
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

  const getFilteredLeaveHistoryDetails = async () => {
    if (validateForm()) {
      try {
        setIsLoading(true);
        // const response = await axios.get(
        //   `${
        //     END_POINT.holidayURL
        //   }/holiday/get-all-user-holiday/${localStorage.getItem(
        //     "empCode"
        //   )}/${holidayYear}`
        // );
        const data = {
          year: holidayYear,
          holidayLocationId: selectedLocation,
          holidayType: selectedHolidayType,
        };
        console.log(data);
        const response = await axios.post(
          `${
            END_POINT.holidayURL
          }/holiday/filter-holiday-for-user/${localStorage.getItem("empCode")}`,data
        );
        if (response.data.data && response.data.data.length > 0) {
          setRowData(response.data.data);
          setIsLoading(false);
        } else {
          setRowData([]);
          NotifyUser(appLables.generic.labels.warn, "No Holiday(s) Found");
        }
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // const getFilteredLeaveHistoryDetails = async () => {
  //   if (validateForm()) {
  //     const data = {
  //       year: holidayYear,
  //       holidayLocationId: selectedLocation,
  //       holidayType: selectedHolidayType,
  //     };
  //     console.log(data);
  //     try {
  //       setIsLoading(true);
  //       const response = await axios.post(
  //         `${END_POINT.holidayURL}/holiday/get-all-filtered-user-holiday/${localStorage.getItem("empCode")}`,
  //         data
  //       );
  //       console.log(response.data);
  //       if (response.data.data && response.data.data.length > 0) {
  //         setRowData(response.data.data);
  //         setIsLoading(false);
  //       } else {
  //         NotifyUser(appLables.generic.labels.warn, "No matching leaves");
  //         setRowData([]);
  //       }
  //     } catch (error) {
  //       console.log(error);
  //     } finally {
  //       setIsLoading(false);
  //     }
  //   }
  // };

  const resetForm = (e) => {
    setHolidayYear(new Date().getFullYear());
    setIsLoad(!isLoad);
    setSelectedHolidayType(null);
    setSelectedLocation();
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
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

  const validateForm = () => {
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
    if (!holidayYear && !selectedHolidayType) {
      if (localStorage.getItem("loggedInRole") == "Project") {
        if (!selectedLocation) {
          addError(
            ["holidayYear", "selectedLocation", "selectedHolidayType"],
            "Please fill any of the fields"
          );
        }
      } else {
        addError(
          ["holidayYear", "selectedHolidayType"],
          "Please fill any of the fields"
        );
      }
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

  const handleExportToExcel = () => {
    console.log(gridRef.current.gridApi);

    if (gridRef.current.gridApi) {
      const rowData = [];
      gridRef.current.gridApi.forEachNode((node) => {
        const row = {};
        gridRef.current.gridApi.getColumnDefs().forEach((colDef) => {
          const headerName = colDef.headerName;
          row[headerName] = node.data[colDef.colId];
        });
        rowData.push(row);
      });
      const ws = XLSX.utils.json_to_sheet(rowData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      XLSX.writeFile(wb, "holiday-list.xlsx");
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

          setLocationListForFilter(response.data.data);
        }
      } catch (error) {
        console.log(error);
      }
    };

    fetchAllLocations();
  }, []);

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

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.holiday.headings.holidayList}
            <button
              class="compoffApplyButton"
              style={{ float: "right", marginTop: "0px" }}
              type="button"
              onClick={handleExportToExcel}
            >
              {appLables.generic.buttons.exportToExcel}
            </button>
          </div>
        </Card.Header>
        <Card.Body>
          <Row className="mb-3">
            <Col md={3} sm={12}>
              <Row>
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
            {shouldRenderLocationFilter ? (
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
            ) : (
              <Col md={3} sm={12}>
                {" "}
              </Col>
            )}

            <Col
              md={3}
              sm={12}
              className="text-md-right mt-md-0 mt-3"
              style={{ textAlign: "right" }}
            >
              <div className="registerCompOffButton">
                <button
                  class="compoffApplyButton"
                  type="submit"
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
                    resetForm();
                  }}
                >
                  {appLables.holiday.buttons.reset}
                </button>
                &emsp;
              </div>
            </Col>
          </Row>
          <AgGrid
            ref={gridRef}
            height={window.innerHeight - 205}
            rows={rowData}
            columns={columnDefsForHoliday}
            rowHeight={35}
            headerHeight={40}
            pagination={true}
            pageSize={10}
            defaultColDef={{
              filter: true,
              sortable: true,
              cellStyle: { wordBreak: "break-word" },
              resizable: true,
              flex: 1,
              minWidth: 100,
              wrapText: true,
            }}
            rowSelection="multiple"
          />
        </Card.Body>
      </Card>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default UserViewHolidays;
