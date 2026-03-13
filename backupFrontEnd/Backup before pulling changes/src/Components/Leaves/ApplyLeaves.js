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

function ApplyLeaves() {
  const [leaveCategory, setleaveCategory] = useState([]);
  const [leaveType, setleaveType] = useState([]);
  const [leaveDescription, setleaveDescription] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [approvingAuthority, setApprovingAuthority] = useState([]);
  const [leaveCategoryList, setLeaveCategoryList] = useState([]);
  const [leaveTypeList, setLeaveTypeList] = useState([]);
  const [approvingAuthorityList, setApprovingAuthorityList] = useState([]);
  const [selectedLeaveType, setSelectedLeaveType] = useState({});
  const [selectedApprovingAuthority, setSelectedApprovingAuthority] = useState(
    {}
  );
  const { handleSubmit } = useForm({});
  const maxLength = 5000;

  const columnDefs = [
    { headerName: "Leave Type", field: "leaveType" },
    { headerName: "Leave Balance", field: "leaveBalance" },
  ];

  const rowData = [
    {
      leaveType: "Casual",
      leaveBalance: 5,
    },
    {
      leaveType: "Medical",
      leaveBalance: 5,
    },
    {
      leaveType: "Special",
      leaveBalance: 5,
    },
  ];

  useEffect(() => {
    const getAllLeaveCategory = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/leave/getAllLeaveCategory`)
        .then((response) => {
          console.log(response.data);
          setLeaveCategoryList(response.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLeaveCategory();
  }, []);

  useEffect(() => {
    const getAllApprovingAuthorities = async () => {
      await axios
        .get(
          `${END_POINT.ltsURL}/user/getApprovingAuthorityByEmployee/nashetty@galaxe.com`
        )
        .then((response) => {
          console.log(response.data);
          setApprovingAuthorityList(response.data);
        })
        .catch((error) => console.log(error));
    };
    getAllApprovingAuthorities();
  }, []);

  const handleLeaveSubmit = async () => {
    if (validateForm()) {
      const data = {
        leaveType: { id: selectedLeaveType.key },
        fromDate: fromDate,
        toDate: toDate,
        leaveDescription: leaveDescription,
        approvingAuthorities: selectedApprovingAuthority.text,
        username: "nashetty@galaxe.com",
      };
      console.log(data);
      await axios
        .post(`${END_POINT.ltsURL}/leave/addLeave`, data)
        .then((response) => {
          if (response.data.message === "Leave added successfully") {
            console.log("Hit 1");
            NotifyUser(appLables.generic.labels.success, response.data.message);
          }
        })
        .catch((error) => console.log(error));
    }
  };

  const validateForm = () => {
    let isValid = true;
    if (
      leaveCategory.length === 0 ||
      leaveType.length == 0 ||
      fromDate == "" ||
      toDate == "" ||
      leaveDescription == "" ||
      approvingAuthority.length == 0
    ) {
      console.log("Hit 2");
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
    }
    if (handleLeaveDescription(leaveDescription)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Leave description must have maximum 5000 charecters"
      );
      isValid = false;
    }
    return isValid;
  };

  const handleLeaveDescription = (text) => {
    let flag = false;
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
        text: authority.manager.firstName,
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
        console.log(response.data);
        setLeaveTypeList(response.data);
      })
      .catch((error) => console.log(error));
  };

  return (
    <div>
      <Card className="mt-3 me-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">Apply Leaves</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(handleLeaveSubmit)}>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          Leave Category:
                          <span className="classification_star">*</span>
                        </b>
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
                        <b>
                          Leave Type
                          <span className="classification_star">*</span>
                        </b>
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
                        <b>
                          From Date:
                          <span className="classification_star">*</span>
                        </b>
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
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          To Date
                          <span className="classification_star">*</span>
                        </b>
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
                        <b>
                          Leave Description:
                          <span className="classification_star">*</span>
                        </b>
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
                        <b>
                          Approving Authorities
                          <span className="classification_star">*</span>
                        </b>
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
                    onClick={() => {
                      // setCreateButtonClicked(true);
                    }}
                  >
                    Apply
                  </button>
                  &emsp;
                  <button
                     class="compoffResetButton "
                    type="button"
                    onClick={() => {
                      // resetValues();
                    }}
                  >
                    Reset
                  </button>
                  &emsp;
                </div>
              </Row>
              <hr />
              <div className="applyLeaveTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header as="h5" className="cardHeader">
                    <div className="cardHeading"> Leave Balance</div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 400}
                      rows={rowData}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      pagination={true}
                      pageSize={5}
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
    </div>
  );
}

export default ApplyLeaves;
