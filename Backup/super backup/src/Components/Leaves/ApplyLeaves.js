import React, { useEffect, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Button, Card, Col, Form, Modal, ModalBody, ModalFooter, ModalHeader, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notifications/NotifyUser";
import { appLables } from "../../LabelConfig";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import Spinner from "../Spinner/Spinner";
import ReactDatePicker from "react-datepicker";
import { format } from "date-fns";
import { async } from "q";
import { Item } from "semantic-ui-react";

function ApplyLeaves() {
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
  const [holidayDates, setHolidayDates] = useState([]);
  const [selectedLeaveType, setSelectedLeaveType] = useState({});
  const [rowData, setRowData] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [selectedApprovingAuthority, setSelectedApprovingAuthority] = useState(
    {}
  );
  const { handleSubmit } = useForm({});
  const maxLength = 5000;
  const [load, setLoad] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [fieldLabels, setFieldLabels] = useState([]);
  const [emptyFieldsChecked, setEmptyFieldsChecked] = useState(false);
  const [dateValidationChecked, setDateValidationChecked] = useState(false);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveType",
    },
    {
      headerName: appLables.applyLeaves.tableHeader.leaveBalance,
      field: "balanceLeave",
    },
  ];

  useEffect(() => {
    const getAllLeaveCategory = async () => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-category`)
        .then((response) => {
          console.log(response, 62);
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

  useEffect(() => {
    const getAllApprovingAuthorities = async () => {
      await axios
        .get(
          `${END_POINT.ltsLeaveURL}/user/getApprovingManagerByUserName/sgupta@gmail.com`
        )
        .then((response) => {
          console.log(response.data.data);
          setApprovingAuthorityList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllApprovingAuthorities();
  }, []);

  useEffect(() => {
    const fetchUserDetails = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-leave-balance/123`)
        .then((response) => {
          console.log(response, 105);
          setRowData(response.data.data);
        });
      setIsLoading(false);
    };
    fetchUserDetails();
  }, [load]);

  const handleLeaveSubmit = async () => {
    if (validateForm()) {
      const data = {
        leaveId: leaveType,
        fromDate: fromDate,
        toDate: toDate,
        leaveDesc: leaveDescription,
        approverId: 3,
      };
      console.log(data);
      await axios
      .post(
        `${END_POINT.ltsLeaveURL}/leave/add-leave/123/ADMIN 1`,
        data
      )
        .then((response) => {
          console.log(response.data);
          if (response.data.message === "Leave added successfully") {
            NotifyUser(
              appLables.generic.labels.success,
              response.data.message
            );
            resetForm();
          } else if (
            response.data.message ===
            "Insufficient leave balance to apply this leave"&&
            leaveType == 3
          ) {
            setConfirmationModal(true);
          }else if (
            response.data.message ===
            "You have already taken this leave"
          ) {
            NotifyUser(
              appLables.generic.labels.warn,
              response.data.message
            );
          } 
          else if (
            response.data.message ===
            "Duration is greater than the duration allowed"
          ) {
            NotifyUser(
              appLables.generic.labels.warn,
              response.data.message
            );
          }else {
            NotifyUser(
              appLables.generic.labels.warn,
              response.data.message
            );
          }
          setLoad(!load);
          resetFormErrors();
        })
        .catch((error) => {
          console.log(error);
          NotifyUser(appLables.generic.labels.error, error);
        });
    }
  };

  const handleNegetiveLeaveAdd = async () => {
    if (validateForm()) {
      const data = {
        leaveId: leaveType,
        fromDate: fromDate,
        toDate: toDate,
        leaveDesc: leaveDescription,
        approverId: 3,
      };
      await axios
        .post(`${END_POINT.ltsLeaveURL}/leave/add-negetive-leave/123/ADMIN 1`, data)
        .then((response) => {
          if (response.data.message === "Leave applied successfully") {
            NotifyUser(
              appLables.generic.labels.success,
              response.data.message
            );
            resetForm();
            setLoad(!load);
          } else if (
            response.data.message ===
            "Insufficient negetive leave balance to apply this leave"
          ) {
            NotifyUser(
              appLables.generic.labels.warn,
              response.data.message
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

  const validateForm = () => {
    let isValid = true;
    let hasError = false;
    // Use an object to track fields with errors

    if (
      leaveCategory === "" ||
      leaveType === "" ||
      fromDateDisplay === "" ||
      toDateDisplay === "" ||
      leaveDescription === "" ||
      approvingAuthority === ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      // Set error classes for the relevant fields
      if (leaveCategory === "") {
        errorFields.leaveCategory = true;
        console.log("leaveCategory has an error");
      }
      if (leaveType === "") {
        errorFields.leaveType = true;
        console.log("leaveType has an error");
      }
      if (fromDateDisplay === "") {
        errorFields.fromDateDisplay = true;
        console.log("fromDateDisplay has an error");
      }
      if (toDateDisplay === "") {
        errorFields.toDateDisplay = true;
        console.log("toDateDisplay has an error");
      }
      if (leaveDescription === "") {
        errorFields.leaveDescription = true;
        console.log("leaveDescription has an error");
      }
      if (approvingAuthority === "") {
        errorFields.approvingAuthority = true;
        console.log("approvingAuthority has an error");
      }
      isValid = false;
      setEmptyFieldsChecked(true);
      console.log(isValid, 208);
    }
    if (emptyFieldsChecked) {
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
      setDateValidationChecked(true);
      console.log(isValid, 232);
    }
    if (dateValidationChecked) {
      if (new Date(fromDateDisplay) > new Date(toDateDisplay)) {
        errorFields.toDateDisplay = true;
        NotifyUser(
          appLables.generic.labels.error,
          "ToDate Should Be Greater Than Or Equal To FromDate"
        );
        isValid = false;
      }
      console.log(isValid, 243);
    }
    setError(hasError);

    Object.keys(errorFields).forEach((fieldName) => {
      // console.log(fieldName,213)
      const element = document.getElementById(fieldName);
      if (element) {
        console.log(fieldName, 215);

        if (errorFields[fieldName]) {
          element.classList.add("error-border");
        } else {
          element.classList.remove("error-border");
        }
      }
    });
    console.log(isValid, 258);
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
    return optionsSource;
  };

  const getLeaveTypeOptionList = () => {
    let optionsSource = [];
    leaveTypeList.map((leave) =>
      optionsSource.push({
        key: leave.id,
        value: leave.id,
        text: leave.leaveSubCategory,
      })
    );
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
      console.log(data.value, 308);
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
      console.log(leaveType, 326);
      // data.options.map((item) => {
      //   if (item.value === data.value) {
      //     setSelectedLeaveType(item);
      //   }
      // });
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
    setApprovingAuthority("");
    resetFormErrors();
    // Reset error fields
  };

  const resetFormErrors = (e) => {
    setErrorFields({
      leaveCategory: false,
      leaveType: false,
      fromDateDisplay: false,
      toDateDisplay: false,
      leaveDescription: false,
      approvingAuthority: false,
    });
    const fields = [
      "leaveCategory",
      "leaveType",
      "fromDateDisplay",
      "toDateDisplay",
      "leaveDescription",
      "approvingAuthority",
    ];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
    // Reset error fields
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

  const datesOneDayBefore = [];

  for (const holiday of holidayDates) {
    const date = new Date(holiday);
    date.setDate(date.getDate() - 1);
    datesOneDayBefore.push(date.toISOString().split("T")[0]);
  }

  //   useEffect(() => {
  //     const gridData = [
  //       {
  //         leaveType: "Earned Leave",
  //         balance: 16,
  //       },
  //       {
  //         leaveType: "Medical Leave",
  //         balance: 5,
  //       },
  //       {
  //         leaveType: "Casual Leave",
  //         balance: 5,
  //       },
  //       {
  //         leaveType: "Comp Off",
  //         balance: 0,
  //       },
  //       {
  //         leaveType: "LOP",
  //         balance: 0,
  //       },
  //       {
  //         leaveType: "Optional Holiday",
  //         balance: 0,
  //       },
  //     ];
  //     setRowData(gridData);
  //   }, []);

  useEffect(() => {
    const getFieldLabels = async () => {
      await axios
        .get(`https://65437b4d01b5e279de20706b.mockapi.io/LeaveFields`)
        .then((response) => {
          console.log(response.data, 457);
          setFieldLabels(response.data);
          console.log(fieldLabels, 459);
        })
        .catch((error) => console.log(error));
    };
    // getFieldLabelsList();
    getFieldLabels();
  }, []);

  //   const convertString = (inputString) => {
  //     console.log("convertString called");
  //     const formattedString = inputString
  //       .split(" ")
  //       .map((word, index) => (index === 0 ? word.toLowerCase() : word))
  //       .join("");

  //     console.log(formattedString, "formated string"); // Output: 'leaveCategory'
  //   };

  const handleSearchableDropDown = (field, data) => {
    console.log("data from drop down", data.value);
    if (field === "Leave Category") {
      setleaveCategory(data.value);
    } else if (field === "Leave Type") {
      setleaveType(data.value);
    } else {
      setApprovingAuthority(data.value);
    }
  };

  return (
    <div>
      <Card className="me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">
            {appLables.applyLeaves.headings.applyLeaves}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(handleLeaveSubmit)}>
              <Row className="mb-3">
                {fieldLabels.map((field) => (
                  <Col md={6} className="mb-3" key={field.id}>
                    <Row>
                      <Col md={5}>
                        <label>
                          {field.COMP_LABEL}:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        {field.COMP_TYPE === "SearchableDropDown" &&
                          (() => {
                            switch (field.COMP_LABEL) {
                              case "Leave Category":
                                return (
                                  <SearchableDropDown
                                    name="leaveCategory"
                                    id="leaveCategory"
                                    value={leaveCategory}
                                    options={getLeaveCategoryOptionList()}
                                    onChange={leaveCategoryHandler}
                                  />
                                );
                              case "Leave Type":
                                return (
                                  <SearchableDropDown
                                    // name={convertString(field.COMP_LABEL)}
                                    // id={convertString(field.COMP_LABEL)}
                                    id="leaveType"
                                    name="leaveType"
                                    value={leaveType}
                                    options={getLeaveTypeOptionList()}
                                    onChange={leaveTypeHandler}
                                  />
                                );
                              case "Approving Authorities":
                                return (
                                  <SearchableDropDown
                                    // name={convertString(field.COMP_LABEL)}
                                    // id={convertString(field.COMP_LABEL)}
                                    id="approvingAuthority"
                                    name="approvingAuthority"
                                    value={approvingAuthority}
                                    options={getApprovingAuthorityOptionList()}
                                    onChange={approvingAuthorityHandler}
                                  />
                                );
                              default:
                                return null; // Handle the default case or unknown COMP_LABEL
                            }
                          })()}

                        {field.COMP_TYPE === "ReactDatePicker" && (
                          <ReactDatePicker
                            id={
                              field.COMP_LABEL === "From Date"
                                ? "fromDateDisplay"
                                : "toDateDisplay"
                            }
                            selected={
                              field.COMP_LABEL === "From Date"
                                ? fromDateDisplay
                                : toDateDisplay
                            }
                            minDate={
                              field.COMP_LABEL === "From Date"
                                ? null
                                : new Date(fromDateDisplay)
                            }
                            onChange={
                              field.COMP_LABEL === "From Date"
                                ? handleFromDateChange
                                : handleToDateChange
                            }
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
                            isClearable
                            className="custom-datepicker"
                            placeholderText={`Select ${field.COMP_LABEL}`}
                          />
                        )}
                        {field.COMP_TYPE === "Text" && (
                          <textarea
                            className="h-100 description rows={4}"
                            placeholder={`Enter ${field.COMP_LABEL}`}
                            id="leaveDescription"
                            name="leaveDescription"
                            value={leaveDescription}
                            onChange={(e) =>
                              handleLeaveDescription(e.target.value)
                            }
                          ></textarea>
                        )}
                      </Col>
                    </Row>
                  </Col>
                ))}
              </Row>

              <Row className="mb-1" style={{ textAlign: "right" }}>
                <div>
                  <button class="compoffApplyButton">
                    {appLables.generic.buttons.apply}
                  </button>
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
              <hr />
              <div className="applyLeaveTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">
                      {appLables.applyLeaves.headings.leaveBalance}
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 385}
                      rows={rowData}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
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
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
      <Modal
        id="delete"
        show={confirmationModal}
        onHide={() => setConfirmationModal(false)}
        centered
      >
        <ModalHeader>Delete Leave Type</ModalHeader>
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

export default ApplyLeaves;
