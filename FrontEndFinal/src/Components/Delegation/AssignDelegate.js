import React, { useEffect, useRef, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Card, Col, Form, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import Spinner from "../Spinner/Spinner";
import ReactDatePicker from "react-datepicker";

export default function AssignDelegate() {
  const [isLoading, setIsLoading] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [holidayDates, setHolidayDates] = useState([]);
  const [delegateName, setDelegateName] = useState("");
  const [delegateList, setDelegateList] = useState([]);
  const [selectedDelegate, setSelectedDelegate] = useState("");
  const [isDelegateLoad, setIsDelegateLoad] = useState(false);
  const [allDelegateOfManagerList, setAllDelegateOfManagerList] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isDelegateEdit, setIsDelegateEdit] = useState(false);
  const [id, setId] = useState("");
  const [error, setError] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [emptyFieldsChecked, setEmptyFieldsChecked] = useState(false);
  const [dateValidationChecked, setDateValidationChecked] = useState(false);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      defaultSort: "desc",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
    },
    {
      headerName: appLables.assignDelegates.tableHeader.delegateName,
      field: "delegateName",
    },
    {
      headerName: appLables.assignDelegates.tableHeader.status,
      field: "delegationStatus",
    },
    {
      headerName: appLables.assignDelegates.tableHeader.action,
      cellRenderer: (rowData) => {
        if (rowData.data.delegatedStatus === 0) {
          return (
            <div>
              <i
                class="fa fa-pencil action-on-hover"
                aria-hidden="true"
                cursor="pointer"
                onClick={(e) => {
                  setExistingDataForEdit(e, rowData);
                }}
              ></i>
              &emsp;
              <i
                class="fa fa-trash action-on-hover"
                aria-hidden="true"
                onClick={(e) => {
                  removeDelegate(rowData.data.id);
                }}
              ></i>
            </div>
          );
        } else {
          return (
            <div>
              <i className="fa fa-pencil disabled"></i>
              &emsp;
              <i className="fa fa-trash disabled"></i>
            </div>
          );
        }
      },
    },
  ];

  useEffect(() => {
    const getAllDelegateName = async () => {
      await axios
        .get(
          `${END_POINT.ltsUserURL}/api/user-approver/get-all-employee-for-approver/${localStorage.getItem(
            "empCode"
          )}`
        )
        .then((response) => {
          setDelegateList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllDelegateName();
  }, []);

  const getDelegateNameList = () => {
    let optionsSource = [];
    delegateList.map((delegate) =>
      optionsSource.push({
        key: delegate.id,
        value: delegate.id,
        text: delegate.firstName + " " + delegate.lastName,
        empCode: delegate.empCode,
      })
    );
    return optionsSource;
  };

  useEffect(() => {
    const getHolidayByLocation = async () => {
      try {
        const response = await axios.get(
          `${END_POINT.ltsURL}/holiday/get-holidays-by-location/BANGALORE`
        );
        const holidays = response.data.data;

        const holidayDatesArray = holidays.map(
          (holiday) => holiday.holidayDate
        );
        setHolidayDates(holidayDatesArray);
      } catch (error) {
        console.error(error);
      }
    };
    getHolidayByLocation();
  }, []);

  const datesOneDayBefore = [];

  for (const holiday of holidayDates) {
    const date = new Date(holiday);
    date.setDate(date.getDate() - 1);
    datesOneDayBefore.push(date.toISOString().split("T")[0]);
  }

  const handleFromDateChange = (date) => {
    if (date) {
      setErrorFields({ ...errorFields, fromDateDisplay: false });
    }
    const inputDate = new Date(date);
    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, "0"); // Adding 1 because months are zero-indexed
    const day = String(inputDate.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;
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
    setToDateDisplay(date);
    setToDate(formattedDate);
  };

  const delegateNameHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, delegateName: false });
      const element = document.getElementById("delegateName");
      if (element) {
        element.classList.remove("error-border");
      }
      setDelegateName(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedDelegate(item);
        }
      });
    } else {
      setDelegateName("");
    }
  };

  const selectDelegateNameData = (e, result) => {
    const data = {
      value: result,
      options: getDelegateNameList(),
    };
    delegateNameHandler(e, data);
    return data;
  };

  const handleAddDelegate = async () => {
    setIsLoading(true);
    if (validateForm()) {
      const data = {
        approverEmpCode: localStorage.getItem("empCode"),
        delegatedUserId: selectedDelegate.key,
        fromDate: fromDate,
        toDate: toDate,
      };
      await axios
        .post(`${END_POINT.ltsUserURL}/api/delegate/add-delegate`, data)
        .then((response) => {
          console.log(response);
          setIsLoading(false);
          if (response.data.message === "Delegate added successfully.") {
            NotifyUser(appLables.generic.labels.success, response.data.message);
            resetForm();
            setIsDelegateLoad(!isDelegateLoad);
          }
          else if (response.data.message === "Cannot add delegate. An active delegate already exists.") {
            NotifyUser(appLables.generic.labels.warn, response.data.message);
          }
          else{
            NotifyUser(appLables.generic.labels.error, response.data.message);
          }
        })
        .catch((error) => console.log(error));
      }
      setIsLoading(false);
  };

  const resetForm = () => {
    setDelegateName("");
    setFromDateDisplay("");
    setToDateDisplay("");
    resetFormErrors();
    setIsDelegateEdit(false);
  };
  const resetFormErrors = (e) => {
    setErrorFields({
      fromDateDisplay: false,
      toDateDisplay: false,
      delegateName: false,
    });
    const fields = ["fromDateDisplay", "toDateDisplay", "delegateName"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const validateForm = () => {
    let isValid = true;
    let hasError = false;
    if (
      delegateName === "" ||
      fromDateDisplay === "" ||
      toDateDisplay === ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (fromDateDisplay === "") {
        errorFields.fromDateDisplay = true;
        console.log("fromDate has an error");
      }
      if (toDateDisplay === "") {
        errorFields.toDateDisplay = true;
        console.log("toDate has an error");
      }
      if (delegateName === "") {
        errorFields.delegateName = true;
        console.log("delegateName has an error");
      }
      isValid = false;
      setEmptyFieldsChecked(true);
    }
    if (emptyFieldsChecked) {
      if (new Date(fromDateDisplay) > new Date(toDateDisplay)) {
        NotifyUser(
          appLables.generic.labels.error,
          "From date must be before the to date"
        );
        isValid = false;
        setDateValidationChecked(true);
      }
      if (dateValidationChecked) {
        const yearPattern = /^(202[4-9]|[2-9]\d{3})$/;
        const isYearValid =
          yearPattern.test(
            new Date(fromDateDisplay).getFullYear().toString()
          ) &&
          yearPattern.test(new Date(toDateDisplay).getFullYear().toString());
        if (!isYearValid) {
          NotifyUser(appLables.generic.labels.error, "Please enter valid date");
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
          element.classList.remove("error-border"); // Remove the class for fields with errorFields set to false
        }
      }
    });
    return isValid;
  };

  useEffect(() => {
    const getAllDelegateForManager = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsUserURL}/api/delegate/get-all-delegates-by-approver/${localStorage.getItem("empCode")}`
        )
        .then((response) => {
          setAllDelegateOfManagerList(response.data.data.reverse());
          setIsLoading(false);
        })
        .catch((error) => console.log(error));
        setIsLoading(false);
    };
    getAllDelegateForManager();
  }, [isDelegateLoad]);

  const setExistingDataForEdit = (e, rowData) => {
    setFromDateDisplay(new Date(rowData.data.fromDate));
    setFromDate(rowData.data.fromDate);
    setToDateDisplay(new Date(rowData.data.toDate));
    setToDate(rowData.data.toDate);
    // setDelegateName(rowData.data.delegateName);
    selectDelegateNameData(e, rowData.data.delegatedUserId);
    setId(rowData.data.id);
    setIsDelegateEdit(true);
  };

  const editDelegate = async () => {
    if (validateForm()) {
      const data = {
        id: id,
        approverId: localStorage.getItem("empCode"),
        delegatedUserId: selectedDelegate.key,
        fromDate: fromDate,
        toDate: toDate,
      };
      setIsLoading(true);
      await axios
        .put(`${END_POINT.ltsUserURL}/api/delegate/update-delegate`, data)
        .then((response) => {
          if (response.data.message === "Delegate updated successfully") {
            NotifyUser(appLables.generic.labels.success, response.data.message);
          }
          resetForm();
          setIsDelegateLoad(!isDelegateLoad);
          setIsDelegateEdit(false);
          setIsLoading(false);
        })
        .catch((error) => console.log(error));
        setIsLoading(false);
    }
  };

  const removeDelegate = async (id) => {
    setIsLoading(true);
    await axios
      .post(`${END_POINT.ltsUserURL}/api/delegate/remove-delegate-by-id/${id}`)
      .then((response) => {
        if (response.data.message === "Delegate removed successfully") {
          NotifyUser(appLables.generic.labels.success, response.data.message);
        }
        setIsLoading(false);
        resetForm();
        setIsDelegateLoad(!isDelegateLoad);
      })
      .catch((error) => console.log(error));
      setIsLoading(false);
  };

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

  return (
    <div>
      <Card className="me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">
            {appLables.assignDelegates.headings.assignDelegates}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form>
              <Row className="mb-4">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.generic.labels.fromDate}
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      {/* <input
                        type="date"
                        id="fromDate"
                        class="form-control form-control-sm"
                        name="fromDate"
                        value={fromDate}
                        onChange={(e) => {
                          setFromDate(e.target.value);
                          setErrorFields({
                            ...errorFields,
                            fromDate: false,
                          });
                          const element = document.getElementById("fromDate");
                          element.classList.remove("error-border");
                        }}
                        
                        min={getToday()}
                      /> */}
                      <ReactDatePicker
                        id="fromDateDisplay"
                        selected={fromDateDisplay}
                        onChange={handleFromDateChange}
                        minDate={new Date()}
                        filterDate={(date) => {
                          const isWeekend =
                            date.getDay() === 0 || date.getDay() === 6;
                          const formattedDate = date
                            .toISOString()
                            .split("T")[0];
                          const isHoliday =
                            datesOneDayBefore.includes(formattedDate);
                          return !isWeekend && !isHoliday;
                        }}
                        className="custom-datepicker"
                        placeholderText="Select from date"
                        isClearable
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.generic.labels.toDate}
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      {/* <input
                        type="date"
                        id="toDate"
                        class="form-control form-control-sm"
                        placeholder="Enter to date"
                        name="toDate"
                        value={toDate}
                        onChange={(e) => {
                          setToDate(e.target.value);
                          setErrorFields({ ...errorFields, toDate: false });
                          const element = document.getElementById("toDate");
                          element.classList.remove("error-border");
                        }}
                        min={fromDate}
                      /> */}
                      <ReactDatePicker
                        id="toDateDisplay"
                        selected={toDateDisplay}
                        minDate={new Date(fromDateDisplay)}
                        onChange={handleToDateChange}
                        filterDate={(date) => {
                          const isWeekend =
                            date.getDay() === 0 || date.getDay() === 6;
                          const formattedDate = date
                            .toISOString()
                            .split("T")[0];
                          const isHoliday =
                            datesOneDayBefore.includes(formattedDate);
                          return !isWeekend && !isHoliday;
                        }}
                        className="custom-datepicker"
                        placeholderText="Select to date"
                        isClearable // Allow clearing the date
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.assignDelegates.labels.delegateName}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        id="delegateName"
                        name="delegateName"
                        value={delegateName}
                        options={getDelegateNameList()}
                        onChange={delegateNameHandler}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-1" style={{ textAlign: "right" }}>
                <div>
                  {!isDelegateEdit && (
                    <button
                      class="compoffApplyButton"
                      type="button"
                      onClick={() => {
                        handleAddDelegate();
                      }}
                    >
                      {appLables.assignDelegates.buttons.save}
                    </button>
                  )}
                  {isDelegateEdit && (
                    <button
                      class="compoffApplyButton"
                      type="button"
                      onClick={() => {
                        editDelegate();
                      }}
                    >
                      {appLables.assignDelegates.buttons.update}
                    </button>
                  )}
                  &emsp;
                  <button
                    class="compoffApplyButton"
                    type="button"
                    onClick={() => {
                      resetForm();
                    }}
                  >
                    {appLables.generic.buttons.reset}
                  </button>
                </div>
              </Row>
              <hr />
              <div className="applyLeaveTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">
                      {appLables.assignDelegates.headings.delegateList}
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 370}
                      rows={allDelegateOfManagerList}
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
                      rowSelection="single"
                      getSelectedRows={handleSelectedRows}
                    />
                  </Card.Body>
                </Card>
              </div>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
      <Spinner loading={isLoading} />
    </div>
  );
}
