import React, { useEffect, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Card, Col, Form, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import Spinner from "../Spinner/Spinner";
import ReactDatePicker from "react-datepicker";
import { format } from "date-fns";

function ApplyLeaves() {
  const [leaveCategory, setleaveCategory] = useState("");
  const [leaveType, setleaveType] = useState();
  const [leaveDescription, setleaveDescription] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [fromDate1, setFromDate1] = useState("");
  const [toDate1, setToDate1] = useState("");
  const [toDate, setToDate] = useState("");
  const [approvingAuthority, setApprovingAuthority] = useState();
  const [leaveCategoryList, setLeaveCategoryList] = useState([]);
  const [leaveTypeList, setLeaveTypeList] = useState([]);
  const [approvingAuthorityList, setApprovingAuthorityList] = useState([]);
  const [holidayDates, setHolidayDates] = useState([]);
  const [selectedLeaveType, setSelectedLeaveType] = useState({});
  const [rowData, setRowData] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [selectedApprovingAuthority, setSelectedApprovingAuthority] = useState(
    {}
  );
  const { handleSubmit } = useForm({});
  const maxLength = 5000;
  const [load, setLoad] = useState(false);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveType",
    },
    {
      headerName: appLables.applyLeaves.tableHeader.leaveBalance,
      field: "balance",
    },
  ];

  // useEffect(() => {
  //   const getLeaveBalanceDetails = async () => {
  //     await axios
  //       .get(`${END_POINT.ltsUserURL}/leave/getAllLeaveCategory`)
  //       .then((response) => {
  //         console.log(response.data);
  //         setLeaveCategoryList(response.data);
  //       })
  //       .catch((error) => console.log(error));
  //   };
  //   getLeaveBalanceDetails();
  // }
  // }, [isLoad]);

  useEffect(() => {
    const getAllLeaveCategory = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/leave/getAllLeaveCategory`)
        .then((response) => {
          setLeaveCategoryList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLeaveCategory();
  }, []);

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

  useEffect(() => {
    const getAllApprovingAuthorities = async () => {
      await axios
        .get(
          `${END_POINT.ltsURL}/user/getApprovingManagerByUserName/sgupta@gmail.com`
        )
        .then((response) => {
          setApprovingAuthorityList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    const fetchUserDetails = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsURL}/user/getLeaveBalanceByUsername/sgupta@gmail.com`
        )
        .then((response) => {
          setRowData(response.data.data);
        });
      setIsLoading(false);
    };
    getAllApprovingAuthorities();
    fetchUserDetails();
  }, [load]);

  const handleLeaveSubmit = async () => {
    if (validateForm()) {
      const data = {
        leaveTypeId: selectedLeaveType.key,
        fromDate: fromDate,
        toDate: toDate,
        leaveDescription: leaveDescription,
        approverId: selectedApprovingAuthority.key,
        username: "sgupta@gmail.com",
        approverName: selectedApprovingAuthority.text,
      };
      console.log(data);
      await axios
        .post(`${END_POINT.ltsURL}/leave/addLeave`, data)
        .then((response) => {
          console.log(response.data.data)
          if (response.data.data.message === "Leave added successfully") {
            NotifyUser(appLables.generic.labels.success, response.data.data.message);
            resetForm();
          }
          else if (response.data.data.message === "Insufficient leave balance to apply this leave") {
            NotifyUser(appLables.generic.labels.warn, response.data.data.message);
          }
          setLoad(!load);
        })
        .catch((error) => console.log(error));
    }
  };

  // const validateForm = () => {
  //   let isValid = true;
  //   if (leaveCategory == "") {
  //     console.log("yoo")
  //     setError(true);
  //     // document.getElementById("leaveCategoryId").classList.add("error-border");
  //     isValid = false;
  //   } else {
  //     setError(false);
  //     // document.getElementById("leaveCategoryId").classList.remove("error-border");
  //   }
  //   if (
  //     leaveCategory === 0 ||
  //     leaveType == 0 ||
  //     fromDate1 == "" ||
  //     toDate1 == "" ||
  //     leaveDescription == "" ||
  //     approvingAuthority == 0
  //   ) {
  //     NotifyUser(
  //       appLables.generic.labels.error,
  //       "Please fill mandatory fields"
  //     );
  //     isValid = false;
  //   } else if (handleLeaveDescription(leaveDescription)) {
  //     NotifyUser(
  //       appLables.generic.labels.error,
  //       "Leave description must have maximum 5000 charecters"
  //     );
  //     isValid = false;
  //   } else if (new Date(fromDate) > new Date(toDate)) {
  //     NotifyUser(
  //       appLables.generic.labels.error,
  //       "From date must be before the to date"
  //     );
  //     isValid = false;
  //   }
  //   return isValid;
  // };

  const validateForm = () => {
    let isValid = true;
    let hasError = false;
  
    if (leaveCategory === "") {
      hasError = true;
      isValid = false;
    }
    
  
    if (leaveCategory === 0 || leaveType == 0 || fromDate1 === "" || toDate1 === "" || leaveDescription === "" || approvingAuthority == 0) {
      NotifyUser(appLables.generic.labels.error, "Please fill mandatory fields");
      isValid = false;
    } else if (handleLeaveDescription(leaveDescription)) {
      NotifyUser(appLables.generic.labels.error, "Leave description must have a maximum of 5000 characters");
      isValid = false;
    } else if (new Date(fromDate) > new Date(toDate)) {
      NotifyUser(appLables.generic.labels.error, "From date must be before the to date");
      isValid = false;
    }
  
    setError(hasError); // Set the error state here
    return isValid;
  };

  const handleLeaveDescription = (text) => {
    let flag = false;
    console.log("Length", text.length);
    if (text.length > maxLength) {
      flag = true;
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
        text: leave.leaveType,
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

  const leaveCategoryHandler = (e, data) => {
    if (data.value) {
      setleaveCategory(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          getLeaveTypeByLeaveCategory(item.key);
        }
      });
    } else {
      setLeaveTypeList([]);
      setleaveCategory("");
    }
  };

  const leaveTypeHandler = (e, data) => {
    if (data.value) {
      setleaveType(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedLeaveType(item);
        }
      });
    } else {
      setleaveType("");
    }
  };

  const approvingAuthorityHandler = (e, data) => {
    if (data.value) {
      setApprovingAuthority(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedApprovingAuthority(item);
        }
      });
    } else {
      setApprovingAuthority("");
    }
  };

  const getLeaveTypeByLeaveCategory = async (categoryId) => {
    await axios
      .get(
        `${END_POINT.ltsURL}/leave/getAllLeaveTypeByCategory/`.concat(
          parseInt(categoryId)
        )
      )
      .then((response) => {
        setLeaveTypeList(response.data.data);
      })
      .catch((error) => console.log(error));
  };

  const resetForm = (e) => {
    setleaveCategory("");
    setleaveType("");
    setleaveDescription("");
    setFromDate1("");
    setToDate1("");
    setApprovingAuthority("");
  };

  const handleFromDateChange = (date) => {
    const inputDate = new Date(date);
    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, "0"); // Adding 1 because months are zero-indexed
    const day = String(inputDate.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;
    console.log(formattedDate);
    setFromDate1(date);
    setFromDate(formattedDate);
  };

  const handleToDateChange = (date) => {
    const inputDate = new Date(date);
    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, "0"); // Adding 1 because months are zero-indexed
    const day = String(inputDate.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;
    setToDate1(date);
    setToDate(formattedDate);
  };

  const holidays1 = ["2023-10-03", "2023-10-12", "2023-10-10"];

  const datesOneDayBefore = [];

  for (const holiday of holidayDates) {
    const date = new Date(holiday);
    date.setDate(date.getDate() - 1);
    datesOneDayBefore.push(date.toISOString().split("T")[0]);
  }

  // ...

  // const filterWeekendsAndHolidays = (date) => {
  //   if (date.getDay() === 0 || date.getDay() === 6) {
  //     return false;
  //   }

  //   const formattedDate = date.toISOString().split("T")[0];
  //   const isHoliday = holidayDates.some((holidayDate) => {
  //     const holiday = new Date(holidayDate);
  //     const formattedHolidayDate = holiday.toISOString().split("T")[0];
  //     console.log("ss",formattedHolidayDate)
  //     return formattedHolidayDate === formattedDate;
  //   });

  //   return !isHoliday;
  // };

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
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label> 
                        {appLables.applyLeaves.labels.leaveCategory}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6} className={error ? 'error-border' : ''}>
                      <SearchableDropDown
                        name="leaveCategory"
                        id="leaveCategoryId"
                        value={leaveCategory}
                        options={getLeaveCategoryOptionList()}
                        onChange={leaveCategoryHandler}
                        
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.generic.labels.leaveType}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="leaveType"
                        value={leaveType}
                        options={getLeaveTypeOptionList()}
                        onChange={leaveTypeHandler}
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
                        {appLables.generic.labels.fromDate}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <ReactDatePicker
                        selected={fromDate1}
                        onChange={handleFromDateChange}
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
                      />
                      {/* <input
                        type="date"
                        id="fromDate"
                        class="form-control form-control-sm"
                        placeholder="Enter from date"
                        name="fromDate"
                        value={fromDate}
                        onChange={(e) => {
                          setFromDate(e.target.value);
                          if(e.target.value){
                            document.getElementById("toDate").disabled=false;
                          }
                          else{
                            document.getElementById("toDate").disabled=true;
                          }
                        }}

                      /> */}
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.generic.labels.toDate}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <ReactDatePicker
                        selected={toDate1}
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
                      />
                      {/* <input
                        type="date"
                        id="toDate"
                        class="form-control form-control-sm"
                        placeholder="Enter to date"
                        name="toDate"
                        value={toDate}
                        onChange={(e) => {
                          setToDate(e.target.value);
                        }}
                        min={fromDate}
                        disabled
                      /> */}
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.generic.labels.leaveDesc}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <textarea
                        className="h-200 description rows={4}"
                        placeholder="Enter leave description"
                        id="details"
                        name="details"
                        value={leaveDescription}
                        onChange={(e) => {
                          handleLeaveDescription(e.target.value);
                        }}
                      ></textarea>
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.applyLeaves.labels.approvingAuth}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="approvingAuthority"
                        value={approvingAuthority}
                        options={getApprovingAuthorityOptionList()}
                        onChange={approvingAuthorityHandler}
                      />
                    </Col>
                  </Row>
                </Col>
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
                      height={window.innerHeight - 350}
                      rows={rowData}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      // pagination={true}
                      // pageSize={5}
                      // showPageSize={true}
                      // showSearch={true}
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
      <Spinner loading={isLoading} />
    </div>
  );
}

export default ApplyLeaves;
