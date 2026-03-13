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
  const [isOptionalHolidaySelected, setIsOptionalHolidaySelected] =
    useState(false);
  const gridRef = useRef(null);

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
      setHolidayYear(data.value);
    } else {
      setHolidayYear("");
    }
  };

  const getFilteredLeaveHistoryDetails = async () => {
    if (validateForm()) {
      try {
        setIsLoading(true);
        const response = await axios.get(
          `${
            END_POINT.holidayURL
          }/holiday/get-all-user-holiday/${localStorage.getItem(
            "empCode"
          )}/${holidayYear}`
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

  const resetForm = (e) => {
    setHolidayYear(new Date().getFullYear());
    setIsLoad(!isLoad);
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
    setErrorFields({
      holidayYear: false,
    });
    const fields = ["holidayYear"];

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

    const addError = (fieldName, message) => {
      NotifyUser(appLables.generic.labels.error, message);
      validation.errorFields[fieldName] = true;
      validation.isValid = false;
    };
    if (!holidayYear) {
      addError("holidayYear", "Please fill the year!");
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

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.holiday.headings.holidayList}
          </div>
        </Card.Header>
        <Card.Body>
          <Row className="mb-3">
            <Col md={4}>
              <Row>
                <Col md={4}>
                  <label>{appLables.holiday.labels.year}:</label>
                </Col>
                <Col md={6}>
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
            <Col md={4}> </Col>
            <Col
              md={4}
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
          <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
            <div className="leaveButton">
              <Button class="approvalLeaveButton" onClick={handleExportToExcel}>
                {appLables.generic.buttons.exportToExcel}
              </Button>
            </div>
          </Row>
        </Card.Body>
      </Card>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default UserViewHolidays;
