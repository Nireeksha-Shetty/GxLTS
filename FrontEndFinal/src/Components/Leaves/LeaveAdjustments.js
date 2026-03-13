import React, { useEffect, useState } from "react";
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
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import "react-datepicker/dist/react-datepicker.css";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";
import { GridApi } from "ag-grid-community";

function LeaveAdjustments() {
  const [employee, setEmployee] = useState("");
  const [actionType, setActionType] = useState("");
  const [leaveType, setLeaveType] = useState("");
  const [noOfDays, setNoOfDays] = useState("");
  const [comment, setComment] = useState("");
  const [errorFields, setErrorFields] = useState({});
  const [employeeList, setEmployeeList] = useState([]);
  const [leaveTypeList, setLeaveTypeList] = useState([]);
  const [leaveBalanceList, setLeaveBalanceList] = useState([]);
  const [leaveDeductionList, setLeaveDeductionList] = useState([]);
  const [lopDatesList, setLopDatesList] = useState([]);
  const [empCode, setEmpCode] = useState("");
  const [empRole, setEmpRole] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [actionTypeOptions, setActionTypeOptions] = useState([]);
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [balanceForLeaveType, setBalanceForLeaveType] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectedRowsForLOP, setSelectedRowsForLOP] = useState([]);
  const [selectedRowCount, setSelectedRowCount] = useState("");
  const [selectedELCount, setSelectedELCount] = useState("");
  const [noOfLeavesState, setNoOfLeavesState] = useState({});
  const { handleSubmit } = useForm({});

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      try {
        const employeeResponse = await axios.get(
          `${END_POINT.ltsUserURL}/api/user/get-all-active-user`
        );
        const actionTypeResponse = await axios.get(
          `${END_POINT.ltsURL}/leave/get-leave-action-type`
        );
        const leaveTypeResponse = await axios.get(
          `${END_POINT.ltsURL}/leave/get-all-general-comp-off-leave`
        );

        if (
          employeeResponse.data.data &&
          employeeResponse.data.data.length > 0
        ) {
          setEmployeeList(employeeResponse.data.data);
        } else {
          setEmployeeList([]);
        }

        if (
          actionTypeResponse.data.data &&
          actionTypeResponse.data.data.length > 0
        ) {
          setActionTypeOptions(actionTypeResponse.data.data);
        } else {
          setActionTypeOptions([]);
        }

        if (
          leaveTypeResponse.data.data &&
          leaveTypeResponse.data.data.length > 0
        ) {
          setLeaveTypeList(leaveTypeResponse.data.data);
        } else {
          setLeaveTypeList([]);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (leaveType) {
      leaveBalanceList.map((item) => {
        if (item.leaveId === leaveType) {
          setBalanceForLeaveType(item.balanceLeave);
        }
        return null;
      });
    }
  }, [leaveBalanceList]);

  useEffect(() => {
    const initialNoOfLeavesState = {};
    leaveDeductionList.forEach((row) => {
      initialNoOfLeavesState[row.id] = 1;
    });
    setNoOfLeavesState(initialNoOfLeavesState);
  }, [leaveDeductionList]);

  useEffect(() => {
    let sum = 0;
    selectedRows.forEach((row) => {
      sum += noOfLeavesState[row.id] || 0;
    });
    setSelectedELCount(sum);
    if (sum == 0) {
      setSelectedELCount("");
    }
  }, [selectedRows, noOfLeavesState]);

  const CustomCommentsRenderer = (params) => {
    const isSelected = selectedRows.some((row) => row.id === params.data.id);
    const handleIncrement = () => {
      const newValue = Math.min(
        params.data.noOfLeaves,
        noOfLeavesState[params.data.id] + 1
      );
      updateNoOfLeaves(newValue);
    };

    const handleDecrement = () => {
      const newValue = Math.max(1, noOfLeavesState[params.data.id] - 1);
      updateNoOfLeaves(newValue);
    };

    const updateNoOfLeaves = (newValue) => {
      const updatedNoOfLeavesState = {
        ...noOfLeavesState,
        [params.data.id]: newValue,
      };
      setNoOfLeavesState(updatedNoOfLeavesState);
    };

    return (
      <div className="custom-no-of-days">
        <button
          className={`btn1 ${!isSelected ? "disabled" : ""}`}
          onClick={handleDecrement}
          disabled={!isSelected}
        >
          -
        </button>
        <span className="value1">{noOfLeavesState[params.data.id] || ""}</span>
        <button
          className={`btn1 ${!isSelected ? "disabled" : ""}`}
          onClick={handleIncrement}
          disabled={!isSelected}
        >
          +
        </button>
      </div>
    );
  };

  const columnDefs = [
    {
      headerName: appLables.leaveAdjustment.tableHeader.leaveType,
      field: "leaveType",
    },
    {
      headerName: appLables.leaveAdjustment.tableHeader.leaveBalance,
      field: "balanceLeave",
    },
  ];

  const lopColumnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
      flex: 0.5,
    },
    {
      headerName: appLables.leaveAdjustment.tableHeader.date,
      field: "date",
      cellRenderer: (params) => {
        const rowData = params.data;
        return rowData ? rowData : "";
      },
    },
  ];

  const leaveDeductionColumnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
      flex: 0.5,
    },

    {
      headerName: "No Of Days",
      field: "noOfLeaves",
      cellRenderer: CustomCommentsRenderer,
      autoHeight: true,
      autoWidth: true,
    },

    {
      headerName: "Date",
      field: "date",
      width: 200,
    },
  ];

  const getEmployeeList = () => {
    let optionsSource = [];
    employeeList.map((employee) =>
      optionsSource.push({
        key: employee.id,
        value: employee.id,
        text:
          employee.empCode +
          " - " +
          employee.firstName +
          " " +
          employee.lastName,
        empCode: employee.empCode,
        roleId: employee.roleId,
      })
    );
    return optionsSource;
  };

  const getLeaveType = () => {
    let optionsSource = [];
    leaveTypeList.map((leaveType) =>
      optionsSource.push({
        key: leaveType.id,
        value: leaveType.id,
        text: leaveType.leaveSubCategory,
      })
    );
    return optionsSource;
  };

  const getActionType = () => {
    let optionSource = [];
    actionTypeOptions.map((selectedType) => {
      optionSource.push({
        key: selectedType.id,
        value: selectedType.id,
        text: selectedType.actionType,
      });
    });
    return optionSource;
  };

  const setFieldError = (fieldName, isValid) => {
    setErrorFields((prevState) => ({
      ...prevState,
      [fieldName]: !isValid,
    }));

    const element = document.getElementById(fieldName);
    if (element) {
      if (isValid) {
        element.classList.add("error-border");
      } else {
        element.classList.remove("error-border");
      }
    }
  };

  const handleComment = (text) => {
    if (text.trim() !== "") {
      setFieldError("comment", false);
    }
    const trimmedValue = text.slice(0, 300);
    setComment(trimmedValue);
  };

  const handleEmployeeChange = (e, data) => {
    if (data.value) {
      setEmployee(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setEmpRole(item.roleId);
          setEmpCode(item.empCode);
          getLeaveBalanceByEmpCode(item.empCode);
          getLopDates(item.empCode);
          getLeaveDeductionHistory(item.empCode);
        }
      });
    } else {
      setEmployee("");
    }
  };

  const handleActionTypeChange = (e, data) => {
    if (data.value) {
      setFieldError("actionType", false);
      setFieldError("leaveType", false);
      if (data.value === 3 || data.value === 4) {
        setLeaveType(1);
      }
      setActionType(data.value);
    } else {
      setActionType("");
      setLeaveType("");
    }
  };

  const handleLeaveTypeChange = (e, data) => {
    if (data.value) {
      setFieldError("leaveType", false);
      setLeaveType(data.value);
    } else {
      setLeaveType("");
    }
  };

  const fetchData = async (endpoint, setDataFunction) => {
    setIsLoading(true);
    try {
      const response = await axios.get(endpoint);
      setDataFunction(response.data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getLeaveBalanceByEmpCode = async (empcode) => {
    await fetchData(
      `${END_POINT.ltsURL}/leave/get-leave-balance/${empcode}`,
      setLeaveBalanceList
    );
  };

  const getLeaveDeductionHistory = async (empcode) => {
    await fetchData(
      `${END_POINT.ltsURL}/leave/get-all-leave-deduction-dates/${empcode}`,
      setLeaveDeductionList
    );
  };

  const getLopDates = async (empcode) => {
    await fetchData(
      `${END_POINT.ltsURL}/leave/get-all-lop-dates/${empcode}`,
      setLopDatesList
    );
  };

  const validateForm = () => {
    let isValid = true;
    let errorFields = {};
    let errorMessage;
    console.log(actionType)
    if (actionType == 4) {
      console.log("llll")
      console.log(selectedELCount)
      if (
        selectedELCount === "" ||
        employee === "" ||
        leaveType === "" ||
        actionType === "" ||
        comment === ""
      ) {
        setFieldError("employee", employee === "");
        setFieldError("leaveType", leaveType === "");
        setFieldError("actionType", actionType === "");
        setFieldError("noOfDays", selectedELCount === "");
        setFieldError("comment", comment === "");
        errorMessage = "Please fill mandatory fields";
        isValid = false;
      }
    } else {
      if (
        employee === "" ||
        leaveType === "" ||
        actionType === "" ||
        noOfDays === "" ||
        comment === ""
      ) {
        setFieldError("employee", employee === "");
        setFieldError("leaveType", leaveType === "");
        setFieldError("actionType", actionType === "");
        setFieldError("noOfDays", noOfDays === "");
        setFieldError("comment", comment === "");
        errorMessage = "Please fill mandatory fields";
        isValid = false;
      }
    }

    NotifyUser(appLables.generic.labels.error, errorMessage);

    return isValid;
  };

  const resetForm = (e) => {
    setSelectedRows([]);
    setEmployee("");
    setActionType("");
    setSelectedRowCount("");
    setLeaveType("");
    setNoOfDays("");
    setComment("");
    resetFormErrors();
  };

  const resetSubmitForm = (e) => {
    setSelectedRows([]);
    setActionType("");
    setSelectedRowCount("");
    setLeaveType("");
    setNoOfDays("");
    setComment("");
    resetFormErrors();
  };

  const resetFormErrors = () => {
    const fields = ["employee", "leaveType", "actionType", "noOfDays", "comment"];
    fields.forEach(fieldName => {
        setFieldError(fieldName, false);
    });
};

  const handleNegetiveLeaveAdd = async () => {
    if (validateForm()) {
      if (actionType == 1) {
        const data = {
          userId: employee,
          actionId: actionType,
          leaveId: leaveType,
          noOfDays: noOfDays,
          comment: comment,
          roleId: empRole,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/deduct-negetive-leave-balance/${localStorage.getItem(
              "empCode"
            )}`,
            data
          )
          .then((response) => {
            if (
              response.data.message === "Leave balance updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              getLeaveBalanceByEmpCode(empCode);
              resetSubmitForm();
            } else if (
              response.data.message ===
              "Insufficient negative leave balance to apply this leave"
            ) {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            } else {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
      }
    }
  };

  const handleLeaveSubmit = async () => {
    if (validateForm()) {
      if (actionType == 1) {
        const data = {
          userId: employee,
          actionId: actionType,
          leaveId: leaveType,
          noOfDays: noOfDays,
          comment: comment,
          roleId: empRole,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/deduct-leave-balance/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            if (
              response.data.message === "Leave balance updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              getLeaveBalanceByEmpCode(empCode);
              resetSubmitForm();
            } else if (
              response.data.message ===
              "Insufficient leave balance to apply this leave"
            ) {
              setConfirmationModal(true);
            } else {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
      } else if (actionType == 2) {
        const data = {
          userId: employee,
          actionId: actionType,
          leaveId: leaveType,
          noOfDays: noOfDays,
          comment: comment,
          roleId: empRole,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/add-leave-balance/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            if (
              response.data.message === "Leave balance updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              getLeaveBalanceByEmpCode(empCode);
              resetSubmitForm();
            } else {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
      }

      else if (actionType == 3) {
        const data = {
          userId: employee,
          actionId: actionType,
          leaveId: leaveType,
          noOfDays: noOfDays,
          comment: comment,
          roleId: empRole,
        };
        console.log(data)
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/add-leave-balance/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            if (
              response.data.message === "Leave balance updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              getLeaveBalanceByEmpCode(empCode);
              resetSubmitForm();
            } else {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
      }
      else if (actionType == 4) {
        const data = {
          userId: employee,
          actionId: actionType,
          leaveId: leaveType,
          noOfDays: selectedELCount,
          comment: comment,
          roleId: empRole,
        };
        console.log(data)
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/add-leave-balance/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            if (
              response.data.message === "Leave balance updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              getLeaveBalanceByEmpCode(empCode);
              resetSubmitForm();
            } else {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
      }
    }
  };

  const characterCount = comment.length;
  const isMaxLimitReached = characterCount === 300;

  const handleSelectedRowsForLOP = (selectedRows) => {
    setFieldError("noOfDays", false);
    setSelectedRowsForLOP(selectedRows);
    let selectedRecords = selectedRows;
    setSelectedRowCount(selectedRecords.length);
    setNoOfDays(selectedRecords.length);
    if (selectedRecords.length == 0) {
      setNoOfDays("");
    }
  };

  const handleSelectedRowsForEL = (selectedRows) => {
    setFieldError("noOfDays", false);
    setSelectedRows(selectedRows);
    const updatedNoOfLeavesState = { ...noOfLeavesState };
    leaveDeductionList.forEach((row) => {
      if (!selectedRows.some((selectedRow) => selectedRow.id === row.id)) {
        updatedNoOfLeavesState[row.id] = 1;
      }
    });
    setNoOfLeavesState(updatedNoOfLeavesState);
  };

  return (
    <div>
      <Card className="me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">
            {appLables.leaveAdjustment.headings.leaveAdjustment}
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
                        {appLables.leaveAdjustment.labels.employee}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <SearchableDropDown
                        name="employee"
                        id="employee"
                        value={employee}
                        options={getEmployeeList()}
                        onChange={handleEmployeeChange}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.leaveAdjustment.labels.action}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <SearchableDropDown
                        name="actionType"
                        id="actionType"
                        value={actionType}
                        options={getActionType()}
                        onChange={handleActionTypeChange}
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
                        {appLables.leaveAdjustment.labels.leaveType}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <SearchableDropDown
                        name="leaveType"
                        id="leaveType"
                        value={leaveType}
                        options={getLeaveType()}
                        onChange={handleLeaveTypeChange}
                        disabled={
                          !actionType || actionType === 3 || actionType === 4
                        }
                      />
                    </Col>
                  </Row>
                </Col>

                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.leaveAdjustment.labels.noOfDays}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={7}>
                      <input
                        type="number"
                        name="noOfDays"
                        id="noOfDays"
                        value={actionType === 4 ? selectedELCount : noOfDays}
                        onChange={(e) => {
                          setFieldError("noOfDays", false);
                          setNoOfDays(e.target.value);
                        }}
                        disabled={
                          !actionType || actionType === 3 || actionType === 4
                        }
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <Row>
                    <Col md={3} className="discriptionLabel">
                      <label>
                        {appLables.leaveAdjustment.labels.comments}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={9} className="discriptionTest">
                      <textarea
                        placeholder="Enter comment"
                        id="comment"
                        name="comment"
                        value={comment}
                        onChange={(e) => {
                          handleComment(e.target.value);
                        }}
                        style={{ width: "100%" }}
                      ></textarea>
                      <p
                        style={{
                          fontSize: "x-small",
                          float: "right",
                          // color: isMaxLimitReached ? "red" : "green",
                        }}
                      >
                        {isMaxLimitReached
                          ? "Maximum count reached 300/300"
                          : `${characterCount}/300 characters filled`}
                      </p>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row style={{ textAlign: "right" }}>
                <div>
                  <button
                    class="compoffApplyButton"
                    onClick={() => {
                      // setEditButtonClicked(true);
                    }}
                  >
                    {appLables.generic.buttons.update}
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
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
      <hr />
      {!employee ? (
        ""
      ) : (
        <Row>
          <Col md={6}>
            <Card className="mb-3">
              <Card.Header className="cardHeader">
                <div className="cardHeading">
                  {appLables.leaveAdjustment.headings.leaveBalance}
                </div>
              </Card.Header>
              <Card.Body style={{ padding: "0px" }}>
                <AgGrid
                  height={247}
                  rows={leaveBalanceList}
                  columns={columnDefs}
                  rowHeight={35}
                  headerHeight={40}
                  pagination={true}
                  pageSize={5}
                  //   showPageSize={true}
                  //   showSearch={true}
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
          </Col>
          {!(employee && actionType == 3) ? (
            ""
          ) : (
            <Col md={6}>
              <Card className="mb-3">
                <Card.Header className="cardHeader">
                  <div className="cardHeading">
                    {appLables.leaveAdjustment.headings.leaveAppliedDates}+{" "}
                    {selectedRowCount}
                  </div>
                </Card.Header>
                <Card.Body style={{ padding: "0px" }}>
                  <AgGrid
                    height={247}
                    rows={lopDatesList}
                    columns={lopColumnDefs}
                    rowHeight={35}
                    headerHeight={40}
                    pagination={true}
                    pageSize={5}
                    //   showPageSize={true}
                    //   showSearch={true}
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
                    getSelectedRows={handleSelectedRowsForLOP}
                  />
                </Card.Body>
              </Card>
            </Col>
          )}
          {!(employee && actionType == 4) ? (
            ""
          ) : (
            <Col md={6}>
              <Card className="mb-3">
                <Card.Header className="cardHeader">
                  <div className="cardHeading">
                    {appLables.leaveAdjustment.headings.elDeductions} +{" "}
                    {selectedELCount}
                  </div>
                </Card.Header>
                <Card.Body style={{ padding: "0px" }}>
                  <AgGrid
                    height={247}
                    rows={leaveDeductionList}
                    columns={leaveDeductionColumnDefs}
                    rowHeight={35}
                    headerHeight={40}
                    pagination={true}
                    pageSize={5}
                    //   showPageSize={true}
                    //   showSearch={true}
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
                    getSelectedRows={handleSelectedRowsForEL}
                    frameworkComponents={{ CustomCommentsRenderer }}
                  />
                </Card.Body>
              </Card>
            </Col>
          )}
        </Row>
      )}
      <Modal
        id="delete"
        show={confirmationModal}
        onHide={() => setConfirmationModal(false)}
        centered
      >
        <ModalHeader>Apply Leave</ModalHeader>
        <ModalBody className="p-3">
          <text>
            Your current balance is {balanceForLeaveType}. Would you like to
            take negetive leave?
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

export default LeaveAdjustments;
