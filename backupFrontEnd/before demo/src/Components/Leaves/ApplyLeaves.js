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

function ApplyLeaves() {
  const [leaveCategory, setleaveCategory] = useState();
  const [leaveType, setleaveType] = useState();
  const [leaveDescription, setleaveDescription] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [approvingAuthority, setApprovingAuthority] = useState();
  const [leaveCategoryList, setLeaveCategoryList] = useState([]);
  const [leaveTypeList, setLeaveTypeList] = useState([]);
  const [approvingAuthorityList, setApprovingAuthorityList] = useState([]);
  const [selectedLeaveType, setSelectedLeaveType] = useState({});
  const [rowData, setRowData] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedApprovingAuthority, setSelectedApprovingAuthority] = useState(
    {}
  );
  const { handleSubmit } = useForm({});
  const maxLength = 5000;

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
        .get(`${END_POINT.ltsLeaveURL}/leave/getAllLeaveCategory`)
        .then((response) => {
          setLeaveCategoryList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLeaveCategory();
  }, []);

  useEffect(() => {
    const getAllApprovingAuthorities = async () => {
      await axios
        .get(
          `${END_POINT.ltsUserURL}/user/getApprovingManagerByUserName/sgupta@gmail.com`
        )
        .then((response) => {
          setApprovingAuthorityList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    const fetchUserDetails = async () => {
        setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsUserURL}/user/getLeaveBalanceByUsername/sgupta@gmail.com`)
        .then((response) => {
          console.log(response.data)
          setRowData(response.data.data)
        });
        setIsLoading(false);

    };
    getAllApprovingAuthorities();
    fetchUserDetails();
  }, []);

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
      await axios
        .post(`${END_POINT.ltsLeaveURL}/leave/addLeave`, data)
        .then((response) => {
          if (response.data.data.message === "Leave added successfully") {
            NotifyUser(appLables.generic.labels.success, response.data.message);
          }
          resetForm();
        })
        .catch((error) => console.log(error));
    }
  };

  const validateForm = () => {
    let isValid = true;
    if (
      leaveCategory === 0 ||
      leaveType == 0 ||
      fromDate == "" ||
      toDate == "" ||
      leaveDescription == "" ||
      approvingAuthority == 0
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
    }
    else if (handleLeaveDescription(leaveDescription)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Leave description must have maximum 5000 charecters"
      );
      isValid = false;
    }
    else if (new Date(fromDate) > new Date(toDate)) {
      NotifyUser(appLables.generic.labels.error, "From date must be before the to date");
      isValid = false;
    }
    return isValid;
  };

  const handleLeaveDescription = (text) => {
    let flag = false;
    console.log("Length", text.length)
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
        `${END_POINT.ltsLeaveURL}/leave/getAllLeaveTypeByCategory/`.concat(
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
    setFromDate("");
    setToDate("");
    setApprovingAuthority("");
    document.getElementById("toDate").disabled=true;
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
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                          {appLables.applyLeaves.labels.leaveCategory}:
                          <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="leaveCategory"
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
                      <input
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

                      />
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
                      <input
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
                  <button
                    class="compoffApplyButton"
                  >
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
                      height={window.innerHeight - 400}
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
