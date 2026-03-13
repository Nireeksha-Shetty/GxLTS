import React, { useEffect, useRef, useState } from "react";
import AgGrid from "../AgGrid/AgGrid";
import * as XLSX from 'xlsx';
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
  Row
} from "react-bootstrap";
import NotifyUser from "../Notifications/NotifyUser";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import Spinner from "../Spinner/Spinner";
import { apiGet } from "../Util/Api";

function UserOptionalHolidaySeelction() {
  const [rowData, setRowData] = useState([]);
  const [rowDataForOptinalHoliday, setRowDataForOptinalHoliday] = useState([]);
  const [noOfOptionalHoliday, setNoOfOptionalHoliday] = useState();
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectedOptionalHolidays, setSelectedOptionalHolidays] = useState([]);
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
      headerCheckboxSelection: true,
      // checkboxSelection: true,
      checkboxSelection: (params) => {
        const isCheckboxDisabled = isOptionalHolidaySelected;
        return !isCheckboxDisabled;
      },
      showDisabledCheckboxes: true,
      width: 50,
      headerName: "",
      cellRenderer: (params) => {
        const isSelected = selectedIds.includes(params.data.id);
        
        if (isOptionalHolidaySelected && isSelected) {
          params.node.setSelected(true);
        }
      },
    },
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
  ];

 

  useEffect(() => {
    const fetchUserHolidayData = async () => {
      try {
        setIsLoading(true);
        const optionalHolidaysResponse = await axios.get(
          `${
            END_POINT.holidayURL
          }/holiday/get-all-optional-holiday/${localStorage.getItem("empCode")}`
        );
        setRowData(optionalHolidaysResponse.data.data);
        setDataLength(optionalHolidaysResponse.data.data.length);

        const isOptionalHolidaySelectedResponse = await axios.get(
          `${
            END_POINT.holidayURL
          }/holiday/is-optional-holiday-selected/${localStorage.getItem(
            "empCode"
          )}`
        );
        setIsOptionalHolidaySelected(
          isOptionalHolidaySelectedResponse.data.data
        );
        if(isOptionalHolidaySelectedResponse.data.data===true){
          getSelectedOptionalHolidays();
        }

        const noOfOptionalHolidayResponse = await axios.get(
          `${
            END_POINT.holidayURL
          }/holiday/get-no-of-optional-holiday-to-be-selected/${localStorage.getItem(
            "empCode"
          )}`
        );
        setNoOfOptionalHoliday(noOfOptionalHolidayResponse.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserHolidayData();
  }, [isLoad]);

  const selectedIds = selectedOptionalHolidays.map((holiday) => holiday.id);
  console.log(selectedIds);
  const getSelectedOptionalHolidays = async () => {
    setIsLoading(true);
    try {
      const response = await apiGet(
        `${END_POINT.holidayURL
        }/holiday/get-all-selected-optional-holiday/${localStorage.getItem("empCode")}`
      );
      if (response.data != null) {
        setSelectedOptionalHolidays(response.data);
      }
    } catch (error) {
      console.error(error);
    }
    setIsLoading(false);
  };

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

  const handleAddOptionalHoliday = async () => {
    if (selectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Select at least one optional holiday"
      );
      return;
    }
    if (selectedRows.length > noOfOptionalHoliday) {
      NotifyUser(
        appLables.generic.labels.warn,
        `You are allowed to select only a maximum of ${noOfOptionalHoliday} optional holidays`
      );
      return;
    }
    const URL = `${
      END_POINT.holidayURL
    }/holiday/select-optional-holiday/${localStorage.getItem("empCode")}`;
    try {
      setIsLoading(true);
      const response = await axios.post(URL, selectedRows);
      if (response.data.message === "Optional holiday selected successfully") {
        setTimeout(() => {
          NotifyUser(appLables.generic.labels.success, response.data.message);
        }, 500);
        setIsLoad(!isLoad);
      } else {
        NotifyUser(appLables.generic.labels.error, response.data.message);
      }
      setIsLoading(false);
    } catch (error) {
      console.error(error);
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
      gridRef.current.gridApi.forEachNode(node => {
        const row = {};
        gridRef.current.gridApi.getColumnDefs().forEach(colDef => {
          const headerName = colDef.headerName;
          row[headerName] = node.data[colDef.colId];
        });
        rowData.push(row);
      });
      const ws = XLSX.utils.json_to_sheet(rowData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      XLSX.writeFile(wb, 'holiday-list.xlsx');
    }
  };

  return (
    <div>
      {
      // !isOptionalHolidaySelected &&
        noOfOptionalHoliday > 0 &&
        dataLength > 0 && (
          <Card className="mt-3 me-2 mb-2">
            <Card.Header className="cardHeader">
              <div className="cardHeading">
                {dataLength <= noOfOptionalHoliday
                  ? `Select a maximum of ${dataLength} optional holidays`
                  : `Select a maximum of ${noOfOptionalHoliday} optional holidays`}
              </div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={247}
                rows={rowData}
                columns={columnDefsForHoliday}
                rowHeight={35}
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
                rowSelection={"multiple"}
                getSelectedRows={handleSelectedRows}
                suppressRowClickSelection={isOptionalHolidaySelected}
                domLayout={'autoHeight'}
                getRowStyle={(params) => {
                  const isCheckboxDisabled = isOptionalHolidaySelected ;
                  return isCheckboxDisabled ? { opacity: 0.7, pointerEvents: 'none' } : null;
                }}
              />
              {
                !isOptionalHolidaySelected && <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
                <div className="leaveButton">
                  <Button
                    class="approvalLeaveButton"
                    onClick={() => setConfirmationModal(true)}
                  >
                    Submit
                  </Button>
                </div>
              </Row>
              }
              
            </Card.Body>
          </Card>
        )}
      <Modal
        show={confirmationModal}
        onHide={() => {
          setConfirmationModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Confirmation!</ModalHeader>
        <ModalBody>
          <text>Are you sure you want to select this optional holiday(s)?</text>
        </ModalBody>
        <ModalFooter style={{ padding: "1px", marginRight: "3px" }}>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              handleAddOptionalHoliday();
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
      <Spinner loading={isLoading} />
    </div>
  );
}

export default UserOptionalHolidaySeelction;
