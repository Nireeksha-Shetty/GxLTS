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
  const [empCode, setEmpCode] = useState("");
  const [empRole, setEmpRole] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [actionTypeOptions, setActionTypeOptions] = useState([]);
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [balanceForLeaveType, setBalanceForLeaveType] = useState("");
  const { handleSubmit } = useForm({});

  const columnDefs = [
    {
      headerName: appLables.leaveAdjustment.tableHeader.leaveType,
      field: "leaveType",
      // tooltipField: "leaveType.leaveSubCategory",
    },
    {
      headerName: appLables.leaveAdjustment.tableHeader.leaveBalance,
      field: "balanceLeave",
      // tooltipField: "appliedDate",
    },
  ];

  useEffect(() => {
    const getAllEmployee = async () => {
      setIsLoading(true);
      try {
        setIsLoading(true);
        const response = await axios.get(
          `${END_POINT.ltsUserURL}/api/user/get-all-active-user`
        );
        console.log(response.data.data);
        if (response.data.data && response.data.data.length > 0) {
          console.log(response.data.data);
          setEmployeeList(response.data.data);
          setIsLoading(false);
        } else {
          setEmployeeList([]);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };
    getAllEmployee();
  }, []);

  useEffect(() => {
    const getAllActionType = async () => {
      setIsLoading(true);
      try {
        setIsLoading(true);
        const response = await axios.get(
          `${END_POINT.ltsURL}/leave/get-leave-action-type`
        );
        console.log(response.data.data);
        if (response.data.data && response.data.data.length > 0) {
          setActionTypeOptions(response.data.data);
          setIsLoading(false);
        } else {
          setActionTypeOptions([]);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };
    getAllActionType();
  }, []);

  useEffect(() => {
    const getAllLeaveType = async () => {
      setIsLoading(true);
      try {
        setIsLoading(true);
        const response = await axios.get(
          `${END_POINT.ltsURL}/leave/get-all-general-comp-off-leave`
        );
        console.log(response.data.data);
        if (response.data.data && response.data.data.length > 0) {
          setLeaveTypeList(response.data.data);
          setIsLoading(false);
        } else {
          setEmployeeList([]);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };
    getAllLeaveType();
  }, []);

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

  const handleComment = (text) => {
    if (text.trim() !== "") {
      setErrorFields({ ...errorFields, comment: false });
      const element = document.getElementById("comment");
      if (element) {
        element.classList.remove("error-border");
      }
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
        }
      });
    } else {
      setEmployee("");
    }
  };

  const handleActionTypeChange = (e, data) => {
    console.log(data.value);
    if (data.value) {
      setErrorFields({
        ...errorFields,
        actionType: false,
      });
      setActionType(data.value);
    } else {
      setActionType("");
      setLeaveType("");
    }
  };

  const handleLeaveTypeChange = (e, data) => {
    if (data.value) {
      setErrorFields({
        ...errorFields,
        leaveType: false,
      });
      setLeaveType(data.value);
    } else {
      setLeaveType("");
    }
  };

  const getLeaveBalanceByEmpCode = async (empcode) => {
    setIsLoading(true);
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${END_POINT.ltsURL}/leave/get-leave-balance/${empcode}`
      );
      console.log(response.data.data);
      setLeaveBalanceList(response.data.data);
      setIsLoading(false);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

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

  const validateForm = () => {
    let isValid = true;
    let errorFields = {};
    let errorMessage;

    if (
      employee === "" ||
      leaveType === "" ||
      actionType === "" ||
      noOfDays === "" ||
      comment === ""
    ) {
      Object.assign(errorFields, {
        employee: employee === "",
        leaveType: leaveType === "",
        actionType: actionType === "",
        noOfDays: noOfDays === "",
        comment: comment === "",
      });
      errorMessage = "Please fill mandatory fields";
      isValid = false;
    }

    NotifyUser(appLables.generic.labels.error, errorMessage);

    Object.keys(errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        if (errorFields[fieldName]) {
          element.classList.add("error-border");
        } else {
          element.classList.remove("error-border");
        }
      }
    });

    return isValid;
  };

  const resetForm = (e) => {
    setActionType("");
    setLeaveType("");
    setNoOfDays("");
    setComment("");
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
    let fields = [];

    setErrorFields({
      employee: false,
      leaveType: false,
      actionType: false,
      noOfDays: false,
      comment: false,
    });
    fields = ["employee", "leaveType", "actionType", "noOfDays", "comment"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const handleNegetiveLeaveAdd = async () => {
    console.log("kkkk");
    if (validateForm()) {
      console.log("llll");
      console.log(actionType);
      if (actionType == 1) {
        const data = {
          userId: employee,
          actionId: actionType,
          leaveId: leaveType,
          noOfDays: noOfDays,
          comment: comment,
          roleId: empRole
        };
        console.log(data);
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/deduct-negetive-leave-balance/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            console.log(response.data);
            if (
              response.data.message === "Leave balance updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              getLeaveBalanceByEmpCode(empCode);
              resetForm();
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
      //   let level1 = constantValue >= 1? selectedScopesForLevel1.map((item) => item.value) : [];
      //   let level2 = constantValue >= 2? selectedScopesForLevel2.map((item) => item.value) : [];
      //   let level3 = constantValue >= 3? selectedScopesForLevel3.map((item) => item.value) : [];
      //   let level4 = constantValue >= 4? selectedScopesForLevel4.map((item) => item.value) : [];
      //   const formData = {
      //     cycleId: selectedLopCycle,
      //     leaveId: leaveType,
      //     fromDate: fromDate,
      //     toDate: toDate,
      //     empCode: loggedInUser,
      //     leaveDesc: leaveDescription,
      //     managerId: level1,
      //     accountHeadId: level2,
      //     indiaHeadId: level3,
      //     hrHeadId: level4,
      //   };
      //   const data = new FormData();
      //   data.append(
      //     "leaveRequest",
      //     new Blob([JSON.stringify(formData)], { type: "application/json" })
      //   );
      //   if (file) data.append("file", file);
      //   await axios
      //     .post(
      //       `${END_POINT.ltsLeaveURL}/leave/add-leave/${localStorage.getItem(
      //         "empCode"
      //       )}/${loggedInRole}`,
      //       data,
      //       {
      //         headers: {
      //           "Content-Type": "multipart/form-data",
      //         },
      //       }
      //     )
      //     .then((response) => {
      //       if (response.data.message === "Leave applied successfully") {
      //         setLoad(!load);
      //         if (dataCollected) {
      //           setTimeout(() => {
      //             NotifyUser(
      //               appLables.generic.labels.success,
      //               response.data.message
      //             );
      //           }, 500);
      //           setDataCollected(false);
      //         }
      //         resetForm();
      //       } else if (
      //         response.data.message ===
      //           "Insufficient leave balance to apply this leave" &&
      //         (leaveType == 1 || leaveType == 2 || leaveType == 3)
      //       ) {
      //         if (balanceForLeaveType == 0 || balanceForLeaveType < 0) {
      //           setConfirmationModalFor0Balance(true);
      //         } else {
      //           setConfirmationModal(true);
      //         }
      //       } else if (
      //         response.data.message ===
      //         "This special leave has already been taken."
      //       ) {
      //         NotifyUser(appLables.generic.labels.warn, response.data.message);
      //       } else if (
      //         response.data.message ===
      //         "Duration is greater than the duration allowed"
      //       ) {
      //         NotifyUser(appLables.generic.labels.warn, response.data.message);
      //       } else {
      //         NotifyUser(appLables.generic.labels.warn, response.data.message);
      //       }
      //       resetFormErrors();
      //     })
      //     .catch((error) => {
      //       console.log(error);
      //       NotifyUser(appLables.generic.labels.error, error);
      //     });
    }
  };

  const handleLeaveSubmit = async () => {
    console.log("kkkk");
    if (validateForm()) {
      console.log("llll");
      console.log(actionType);
      if (actionType == 1) {
        const data = {
          userId: employee,
          actionId: actionType,
          leaveId: leaveType,
          noOfDays: noOfDays,
          comment: comment,
          roleId: empRole
        };
        console.log(data);
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/deduct-leave-balance/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            console.log(response.data);
            if (
              response.data.message === "Leave balance updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              getLeaveBalanceByEmpCode(empCode);
              resetForm();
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
      }
      else if (actionType == 2) {
        const data = {
          userId: employee,
          actionId: actionType,
          leaveId: leaveType,
          noOfDays: noOfDays,
          comment: comment,
          roleId: empRole
        };
        console.log(data);
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/add-leave-balance/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            console.log(response.data);
            if (
              response.data.message === "Leave balance updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              getLeaveBalanceByEmpCode(empCode);
              resetForm();
            } 
            else {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
      }
      //   let level1 = constantValue >= 1? selectedScopesForLevel1.map((item) => item.value) : [];
      //   let level2 = constantValue >= 2? selectedScopesForLevel2.map((item) => item.value) : [];
      //   let level3 = constantValue >= 3? selectedScopesForLevel3.map((item) => item.value) : [];
      //   let level4 = constantValue >= 4? selectedScopesForLevel4.map((item) => item.value) : [];
      //   const formData = {
      //     cycleId: selectedLopCycle,
      //     leaveId: leaveType,
      //     fromDate: fromDate,
      //     toDate: toDate,
      //     empCode: loggedInUser,
      //     leaveDesc: leaveDescription,
      //     managerId: level1,
      //     accountHeadId: level2,
      //     indiaHeadId: level3,
      //     hrHeadId: level4,
      //   };
      //   const data = new FormData();
      //   data.append(
      //     "leaveRequest",
      //     new Blob([JSON.stringify(formData)], { type: "application/json" })
      //   );
      //   if (file) data.append("file", file);
      //   await axios
      //     .post(
      //       `${END_POINT.ltsLeaveURL}/leave/add-leave/${localStorage.getItem(
      //         "empCode"
      //       )}/${loggedInRole}`,
      //       data,
      //       {
      //         headers: {
      //           "Content-Type": "multipart/form-data",
      //         },
      //       }
      //     )
      //     .then((response) => {
      //       if (response.data.message === "Leave applied successfully") {
      //         setLoad(!load);
      //         if (dataCollected) {
      //           setTimeout(() => {
      //             NotifyUser(
      //               appLables.generic.labels.success,
      //               response.data.message
      //             );
      //           }, 500);
      //           setDataCollected(false);
      //         }
      //         resetForm();
      //       } else if (
      //         response.data.message ===
      //           "Insufficient leave balance to apply this leave" &&
      //         (leaveType == 1 || leaveType == 2 || leaveType == 3)
      //       ) {
      //         if (balanceForLeaveType == 0 || balanceForLeaveType < 0) {
      //           setConfirmationModalFor0Balance(true);
      //         } else {
      //           setConfirmationModal(true);
      //         }
      //       } else if (
      //         response.data.message ===
      //         "This special leave has already been taken."
      //       ) {
      //         NotifyUser(appLables.generic.labels.warn, response.data.message);
      //       } else if (
      //         response.data.message ===
      //         "Duration is greater than the duration allowed"
      //       ) {
      //         NotifyUser(appLables.generic.labels.warn, response.data.message);
      //       } else {
      //         NotifyUser(appLables.generic.labels.warn, response.data.message);
      //       }
      //       resetFormErrors();
      //     })
      //     .catch((error) => {
      //       console.log(error);
      //       NotifyUser(appLables.generic.labels.error, error);
      //     });
    }
  };

  const characterCount = comment.length;
  const isMaxLimitReached = characterCount === 300;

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
                        disabled={!actionType}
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
                        value={noOfDays}
                        onChange={(e) => {
                          setErrorFields({ ...errorFields, noOfDays: false });
                          const element = document.getElementById("noOfDays");
                          if (element) {
                            element.classList.remove("error-border");
                          }
                          setNoOfDays(e.target.value);
                        }}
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
