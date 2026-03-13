import React, { useEffect, useState } from "react";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import END_POINT from "../../END_POINT";
import {
  Button,
  Card,
  Col,
  Form,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  OverlayTrigger,
  Row,
  Tab,
  Table,
  Tabs,
  Tooltip,
} from "react-bootstrap";
import NotifyUser from "../Notifications/NotifyUser";
import ReactDatePicker from "react-datepicker";
import Spinner from "../Spinner/Spinner";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";

function AdminViewMandatoryHolidayConfiguration() {
  const [isLoad, setIsLoad] = useState(false);
  const [rowData, setRowData] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [locationDetails, setLocationDetails] = useState([]);
  const [locationDetailsModal, setLocationDetailsModal] = useState(false);
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [holidayName, setHolidayName] = useState();
  const [fromDate, setFromDate] = useState();
  const [toDate, setToDate] = useState();
  const [errorFields, setErrorFields] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [filterFlag, setFilterFlag] = useState(false);
  const [locationList, setLocationList] = useState([]);
  const [filteredRowData, setFilteredRowData] = useState([]);
  const [locationerror, setLocationError] = useState(false);
  const [holidayYear, setHolidayYear] = useState();
  const [selectedLocation, setSelectedLocation] = useState();

  const columnDefs = [
    {
      headerName: "Holiday Name",
      field: "holidayName",
    },
    {
      headerName: "Holiday Day",
      field: "holidayDay",
    },
    {
      headerName: "Holiday Date",
      field: "holidayDate",
    },
    {
      headerName: "View Locations",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-info-circle"
              style={{ marginLeft: "70px", cursor: "pointer" }}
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

  const handleFromDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, fromDateDisplay: false });
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0");
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setFromDate(formattedDate);
    } else {
      setFromDate("");
    }
    setFromDateDisplay(date);
  };

  const getFilteredHolidayDetails = async () => {
    if (validateForm()) {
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
          NotifyUser(appLables.generic.labels.warn, "No Matching Holiday(s)");
          setRowData([]);
        }
      } catch (error) {
        console.log(error);
      }

      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const validation = {
      isValid: true,
      errorFields: {},
    };

    const addError = (fieldName, message) => {
      NotifyUser(appLables.generic.labels.error, message);
      validation.errorFields[fieldName] = true;
      validation.isValid = false;
    };

    if (!selectedLocation && !holidayYear) {
      addError("holidayYearMandatory", "Please fill either location or year!");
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

    // Apply error classes
    Object.keys(validation.errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        if (validation.errorFields[fieldName]) {
          element.classList.add("error-border");
        } else {
          element.classList.remove("error-border");
        }
      }
    });

    return validation.isValid;
  };

  useEffect(() => {
    setHolidayYear(new Date().getFullYear());
  }, []);

  const resetForm = (e) => {
    setHolidayYear(new Date().getFullYear());
    setSelectedLocation("");
    setIsLoad(!isLoad);
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
    setErrorFields({
      holidayYearMandatory: false,
      selectedLocation: false,
    });
    const fields = ["holidayYearMandatory", "selectedLocation"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  
  useEffect(() => {
    const getAllMandatoryHolidays = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.holidayURL}/holiday/get-all-mandatory-holiday-admin`)
        .then((response) => {
          setRowData(response.data.data);
          setIsLoading(false);
        })
        .catch((error) => {
          console.log(error);
        });
        setIsLoading(false);
    };
    getAllMandatoryHolidays();
  }, [isLoad]);

  useEffect(() => {
    const fetchAllLocations = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-office-location-cities`)
        .then((response) => {
          setLocationList(response.data.data);
        })
        .catch((error) => {
          console.log(error);
        });
    };
    fetchAllLocations();
  }, []);

  const getLocationOptions = () => {
    let optionsSource = [];
    locationList.map((location) =>
      optionsSource.push({
        key: location.id,
        value: location.id,
        text: location.cityName,
      })
    );
    return optionsSource;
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
      setErrorFields({ ...errorFields, holidayYearMandatory: false });
      setHolidayYear(data.value);
    } else {
      setHolidayYear("");
    }
  };

  const locationHandler = (e, data) => {
    if (data.value) {
      setErrorFields({
        ...errorFields,
        selectedLocation: false,
        holidayYearMandatory: false,
      });
      const fields = ["holidayYearMandatory", "selectedLocation"];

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
          </div>
        </Card.Header>
        <Card.Body>
          <Row className="mb-3" style={{marginLeft:"-3px"}}>
            <Col md={4}>
              <Row>
                <Col md={5}>
                  <label> {appLables.holiday.labels.location}:</label>
                </Col>
                <Col md={6}>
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
            <Col md={4}>
              <Row>
                <Col md={4}>
                  <label>{appLables.holiday.labels.year}:</label>
                </Col>
                <Col md={6}>
                  <SearchableDropDown
                    name="holidayYearMandatory"
                    id="holidayYearMandatory"
                    value={holidayYear}
                    options={getYearOptions()}
                    onChange={yearHandler}
                  />
                </Col>
              </Row>
            </Col>

            <Col md={4} className="text-md-right mt-md-0 mt-3" style={{ textAlign: "right" }}>
              <div className="registerCompOffButton">
                <button
                  class="compoffApplyButton"
                  onClick={() => {
                    getFilteredHolidayDetails();
                  }}
                >
                  {appLables.holiday.buttons.search}
                </button>
                &emsp;
                <button
                  class="compoffResetButton "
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
          {/* <Row className="mb-3">
            <Col md={4}>
              <Row>
                <Col md={5}>
                  <label>{appLables.holiday.labels.holidayName}:</label>
                </Col>
                <Col md={6}>
                  <input
                    type="text"
                    name="holidayName"
                    id="holidayName"
                    value={holidayName}
                    onChange={(e) => {
                      setHolidayName(e.target.value);
                    }}
                  />
                </Col>
              </Row>
            </Col>
            <Col md={4}>
              <Row>
                <Col md={4}>
                  <label>{appLables.holiday.labels.fromDate}:</label>
                </Col>
                <Col md={6}>
                  <ReactDatePicker
                    id="fromDateDisplay"
                    selected={fromDateDisplay}
                    onChange={handleFromDateChange}
                    className="custom-datepicker"
                    placeholderText="dd/mm/yyyy"
                    autoComplete="off"
                    isClearable={fromDateDisplay ? true : false}
                  />
                </Col>
              </Row>
            </Col>
            <Col md={4}>
              <Row>
                <Col md={4}>
                  <label>{appLables.holiday.labels.toDate}:</label>
                </Col>
                <Col md={6}>
                  <ReactDatePicker
                    id="toDateDisplay"
                    selected={toDateDisplay}
                    onChange={handleToDateChange}
                    className="custom-datepicker"
                    placeholderText={"dd/mm/yyyy"}
                    autoComplete="off"
                    minDate={new Date(fromDateDisplay)}
                    isClearable={toDateDisplay ? true : false}
                  />
                </Col>
              </Row>
            </Col>
          </Row> */}
          <Row style={{ marginBottom: "20px" }} />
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
            rowSelection="multiple"
          />
        </Card.Body>
      </Card>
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

export default AdminViewMandatoryHolidayConfiguration;
