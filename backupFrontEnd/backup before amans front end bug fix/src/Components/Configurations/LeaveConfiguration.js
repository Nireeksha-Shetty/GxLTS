import React, { useEffect, useState } from "react";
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
  Tabs,
  Tooltip,
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { faEdit, faTrashAlt } from "@fortawesome/free-solid-svg-icons";
import AgGrid from "../AgGrid/AgGrid";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import END_POINT from "../../END_POINT";
import axios from "axios";
import { appLables } from "../../LabelConfig";
import NotifyUser from "../Notification/NotifyUser";
import Spinner from "../Spinner/Spinner";

function LeaveConfiguration() {
  const [leaveCategory, setLeaveCategory] = useState("");
  const [leaveCategoryDescription, setLeaveCategoryDescription] = useState("");
  const [leaveType, setLeaveType] = useState("");
  const [catergoryData, setCategoryData] = useState([]);
  const [leaveTypeDescription, setLeaveTypeDescription] = useState("");
  const [leaveCategoryForLeaveType, setLeaveCategoryForLeaveType] =
    useState("");
  const [selectedLeaveCategory, setSelectedLeaveCategory] = useState("");
  const [leaveCategoryId, setLeaveCategoryId] = useState("");
  const [leaveTypeId, setLeaveTypeId] = useState("");
  const [leaveCategoryEditButtonClicked, setLeaveCategoryEditButtonClicked] =
    useState(false);
  const [leaveTypeEditButtonClicked, setLeaveTypeEditButtonClicked] =
    useState(false);
  const [
    leaveCategoryCreateButtonClicked,
    setLeaveCategoryCreateButtonClicked,
  ] = useState(false);
  const [leaveTypeCreateButtonClicked, setLeaveTypeCreateButtonClicked] =
    useState(false);
  const [isLeaveTypeLoad, setIsLeaveTypeLoad] = useState(false);
  const [isLeaveCategoryLoad, setIsLeaveCategoryLoad] = useState(false);
  const [isLeaveLimitLoad, setIsLeaveLimitLoad] = useState(false);
  const [leaveCategoryList, setLeaveCategoryList] = useState([]);
  const [leaveCategoryData, setLeaveCategoryData] = useState([]);
  const [newAllocation, setNewAllocation] = useState();
  const [leaveLimitData, setLeaveLimitData] = useState([]);
  const [leaveCategoryDeleteData, setCategoryDeleteData] = useState([]);
  const [leaveTypeDeleteData, setLeaveTypeDeleteData] = useState([]);
  const [leaveTypeData, setLeaveTypeData] = useState([]);
  const [categoryConfirmationModal, setCategoryConfirmationModal] =
    useState(false);
  const [typeConfirmationModal, setTypeConfirmationModal] = useState(false);
  const [leaveLimitEditData, setLeaveLimitEditData] = useState([]);
  const [leaveLimitModal, setLeaveLimitModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { handleSubmit } = useForm({});

  const leaveCategoryColumnDefs = [
    {
      headerName: "Leave Category",
      field: "leaveCategory",
    },
    {
      headerName: "Description",
      field: "leaveCategoryDescription",
    },
    {
      headerName: "Action",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-trash"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                console.log(params);
                setCategoryDeleteData(params.data);
                setCategoryConfirmationModal(true);
              }}
            ></i>
            <i
              class="fa fa-edit"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                console.log(params.data);
                setLeaveCategory(params.data.leaveCategory);
                setLeaveCategoryDescription(
                  params.data.leaveCategoryDescription
                );
                setLeaveCategoryId(params.data.id);
                setLeaveCategoryEditButtonClicked(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const leaveLimitColumnDefs = [
    {
      headerName: "Leave Type",
      field: "leaveType",
    },
    {
      headerName: "Allocated Limit",
      field: "allocation",
    },
    {
      headerName: "Action",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-edit"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                console.log(params.data);
                setLeaveLimitEditData(params.data);
                setLeaveLimitModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const leaveTypeColumnDefs = [
    {
      headerName: "Leave Category",
      field: "leaveCategory",
    },
    {
      headerName: "Leave Type",
      field: "leaveType",
    },
    {
      headerName: "Description",
      field: "leaveTypeDescription",
    },
    {
      headerName: "Action",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-trash"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                setLeaveTypeDeleteData(params.data);
                setTypeConfirmationModal(true);
              }}
            ></i>
            <i
              class="fa fa-edit"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                console.log(params.data);
                setLeaveType(params.data.leaveType);
                setLeaveTypeDescription(params.data.leaveTypeDescription);
                selectLeaveCategoryData(e, params.data.leaveCategory);
                setLeaveTypeId(params.data.id);
                setLeaveTypeEditButtonClicked(true);
                // setLeaveCategoryDescription(
                //   params.data.leaveCategoryDescription
                // );
                // setLeaveCategoryId(params.data.id);
                // setLeaveCategoryEditButtonClicked(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  //   const leaveCategoryData = [
  //     {
  //       leaveCategory: "abc",
  //       leaveCategoryDescription: "abc",
  //     },
  //     {
  //       leaveCategory: "abc",
  //       leaveCategoryDescription: "abc",
  //     },
  //   ];

  const resetLeaveCategoryForm = (e) => {
    setLeaveCategoryEditButtonClicked(false);
    setLeaveCategory("");
    setLeaveCategoryDescription("");
  };

  const resetLeaveTypeForm = (e) => {
    setLeaveTypeEditButtonClicked(false);
    setLeaveCategoryForLeaveType("");
    setLeaveType("");
    setLeaveTypeDescription("");
  };

  useEffect(() => {
    const leaveTypeData = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/getAllLeaveType`)
        .then((response) => {
          console.log("kkk");
          console.log(response.data.data);
          setLeaveTypeData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    leaveTypeData();
  }, [isLeaveTypeLoad]);

  useEffect(() => {
    const leaveCategoryData = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/getAllLeaveCategory`)
        .then((response) => {
          console.log(response.data.data);
          setLeaveCategoryData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    leaveCategoryData();
  }, [isLeaveCategoryLoad]);

  useEffect(() => {
    const leaveLimitData = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/getAllLeaveTypeLimit`)
        .then((response) => {
          console.log(response.data.data);
          setLeaveLimitData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    leaveLimitData();
  }, [isLeaveLimitLoad]);

  const handleAddLeaveCategory = async () => {
    if (validateLeaveCategoryForm()) {
      if (leaveCategoryCreateButtonClicked) {
        const data = {
          leaveCategory: leaveCategory,
          leaveCategoryDescription: leaveCategoryDescription,
        };
        console.log(data);
        await axios
          .post(
            `${END_POINT.ltsURL}/leave/addLeaveCategory/sgupta@gmail.com`,
            data
          )
          .then((response) => {
            console.log(response.data);
            if (
              response.data.data.message ===
              "Leave category created successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.data.message
              );
              resetLeaveCategoryForm();
              setIsLeaveCategoryLoad(!isLeaveCategoryLoad);
            } else if (
              response.data.data.message === "Leave category already exists"
            ) {
              NotifyUser(
                appLables.generic.labels.warn,
                response.data.data.message
              );
            } else {
              NotifyUser(appLables.generic.labels.error, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
        setLeaveCategoryCreateButtonClicked(false);
      }
      if (leaveCategoryEditButtonClicked) {
        const data = {
          id: leaveCategoryId,
          leaveCategory: leaveCategory,
          leaveCategoryDescription: leaveCategoryDescription,
        };
        console.log(data);
        await axios
          .post(
            `${END_POINT.ltsURL}/leave/updateLeaveCategory/sgupta@gmail.com`,
            data
          )
          .then((response) => {
            console.log(response.data);
            if (
              response.data.data.message ===
              "Leave category updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.data.message
              );
              resetLeaveCategoryForm();
              setIsLeaveCategoryLoad(!isLeaveCategoryLoad);
            } else if (
              response.data.data.message ===
              "Leave category with the same name already exists"
            ) {
              NotifyUser(
                appLables.generic.labels.warn,
                response.data.data.message
              );
            } else {
              NotifyUser(appLables.generic.labels.error, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
        setLeaveCategoryEditButtonClicked(false);
      }
    }
  };

  const handleAddLeaveType = async () => {
    if (validateLeaveTypeForm()) {
      if (leaveTypeCreateButtonClicked) {
        const data = {
          fkLeaveCategoryId: selectedLeaveCategory.key,
          leaveType: leaveType,
          leaveTypeDescription: leaveTypeDescription,
        };
        console.log(data);
        await axios
          .post(`${END_POINT.ltsURL}/leave/addLeaveType/sgupta@gmail.com`, data)
          .then((response) => {
            console.log(response.data);
            if (
              response.data.data.message === "Leave type created successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.data.message
              );
              resetLeaveTypeForm();
              setIsLeaveTypeLoad(!isLeaveCategoryLoad);
              setIsLeaveLimitLoad(!isLeaveLimitLoad);
            } else if (
              response.data.data.message === "Leave type already exists"
            ) {
              NotifyUser(
                appLables.generic.labels.warn,
                response.data.data.message
              );
            } else {
              NotifyUser(appLables.generic.labels.error, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
        setLeaveTypeCreateButtonClicked(false);
      }
      if (leaveTypeEditButtonClicked) {
        const data = {
          id: leaveTypeId,
          leaveType: leaveType,
          leaveTypeDescription: leaveTypeDescription,
        };
        console.log(data);
        await axios
          .post(
            `${END_POINT.ltsURL}/leave/updateLeaveType/sgupta@gmail.com`,
            data
          )
          .then((response) => {
            console.log(response.data);
            if (
              response.data.data.message === "Leave type updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.data.message
              );
              resetLeaveTypeForm();
              setIsLeaveTypeLoad(!isLeaveTypeLoad);
            } else if (
              response.data.data.message ===
              "Leave type with the same name already exists"
            ) {
              NotifyUser(
                appLables.generic.labels.warn,
                response.data.data.message
              );
            } else {
              NotifyUser(appLables.generic.labels.error, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
        setLeaveCategoryEditButtonClicked(false);
      }
    }
  };

  const validateLeaveCategoryForm = () => {
    let isValid = true;

    if (leaveCategory === 0 || leaveCategoryDescription == 0) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
    }
    return isValid;
  };

  const validateLeaveTypeForm = () => {
    let isValid = true;

    if (
      leaveCategoryForLeaveType === "" ||
      leaveType == "" ||
      leaveTypeDescription == ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
    }
    return isValid;
  };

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

  const getLeaveCategoryOptionList = () => {
    let optionsSource = [];
    leaveCategoryList.map((leave) =>
      optionsSource.push({
        key: leave.id,
        value: leave.leaveCategory,
        text: leave.leaveCategory,
      })
    );
    return optionsSource;
  };

  const leaveCategoryHandler = (e, data) => {
    if (data.value) {
      console.log(data.value);
      setLeaveCategoryForLeaveType(data.value);
      data.options.map((item) => {
        console.log(item.value);
        if (item.value === data.value) {
          console.log("hii");
          console.log(item);
          setSelectedLeaveCategory(item);
        }
      });
    } else {
      setLeaveCategoryForLeaveType("");
    }
  };

  const selectLeaveCategoryData = (e, result) => {
    console.log(result);
    const data = {
      value: result,
      options: getLeaveCategoryOptionList(),
    };
    leaveCategoryHandler(e, data);
    return data;
  };

  const handleDelete = async () => {
    console.log(leaveCategoryDeleteData);
    const data = {
      id: leaveCategoryDeleteData.id,
      leaveCategory: leaveCategoryDeleteData.leaveCategory,
      leaveCategoryDescription:
        leaveCategoryDeleteData.leaveCategoryDescription,
    };
    console.log(data);
    await axios
      .post(
        `${END_POINT.ltsURL}/leave/deleteLeaveCategory/sgupta@gmail.com`,
        data
      )
      .then((response) => {
        console.log(response.data);
        if (
          response.data.data.message === "Leave category disabled successfully"
        ) {
          NotifyUser(
            appLables.generic.labels.success,
            "Leave category deleted successfully"
          );
        } else {
          NotifyUser(appLables.generic.labels.error, response.data.message);
        }
      })
      .catch((error) => {
        console.log(error);
        NotifyUser(appLables.generic.labels.error, error);
      });
    setIsLeaveCategoryLoad(!isLeaveCategoryLoad);
  };

  const handleLeaveTypeDelete = async () => {
    console.log(leaveTypeDeleteData);
    const data = {
      id: leaveTypeDeleteData.id,
      leaveType: leaveTypeDeleteData.leaveCategory,
      leaveTypeDescription: leaveTypeDeleteData.leaveCategoryDescription,
    };
    console.log(data);
    await axios
      .post(`${END_POINT.ltsURL}/leave/deleteLeaveType/sgupta@gmail.com`, data)
      .then((response) => {
        console.log(response.data);
        if (response.data.data.message === "Leave type disabled successfully") {
          NotifyUser(
            appLables.generic.labels.success,
            "Leave type deleted successfully"
          );
        } else {
          NotifyUser(appLables.generic.labels.error, response.data.message);
        }
      })
      .catch((error) => {
        console.log(error);
        NotifyUser(appLables.generic.labels.error, error);
      });
    setIsLeaveTypeLoad(!isLeaveTypeLoad);
  };

  const handleLeaveLimitUpdate = async () => {
    console.log(leaveLimitEditData);
    const data = {
      id: leaveLimitEditData.id,
      leaveTypeId: leaveLimitEditData.leaveTypeId,
      allocation: newAllocation,
    };
    console.log(data);
    await axios
      .post(
        `${END_POINT.ltsURL}/leave/updateLeaveTypeLimitBasedOnLeaveTypeId/sgupta@gmail.com`,
        data
      )
      .then((response) => {
        console.log(response.data);
        if (
          response.data.data.message === "Leave type limit updated successfully"
        ) {
          NotifyUser(
            appLables.generic.labels.success,
            response.data.data.message
          );
        } else {
          NotifyUser(
            appLables.generic.labels.error,
            response.data.data.message
          );
        }
      })
      .catch((error) => {
        console.log(error);
        NotifyUser(appLables.generic.labels.error, error);
      });
    setIsLeaveLimitLoad(!isLeaveTypeLoad);
  };

  return (
    <div>
      <Tabs
        defaultActiveKey="home"
        id="fill-tab-example"
        className="mb-3 tabs"
        fill
      >
        <Tab eventKey="home" title="Leave Category">
          <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
            <Card.Header className=" cardHeader">
              <div className="cardHeading">
                {leaveCategoryEditButtonClicked
                  ? "Edit Leave Category"
                  : "Add Leave Category"}
              </div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleAddLeaveCategory)}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Leave category name:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="leaveCategory"
                          placeholder="Enter leave category"
                          value={leaveCategory}
                          onChange={(e) => setLeaveCategory(e.target.value)}
                          // options={getLeaveCategoryOptionList()}
                          // onChange={leaveCategoryHandler}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Leave description:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <textarea
                          className="h-200 description rows={4}"
                          placeholder="Enter description"
                          id="details"
                          name="details"
                          value={leaveCategoryDescription}
                          onChange={(e) => {
                            setLeaveCategoryDescription(e.target.value);
                          }}
                        ></textarea>
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-1" style={{ textAlign: "right" }}>
                  <div>
                    {leaveCategoryEditButtonClicked ? (
                      <>
                        <button
                          class="compoffApplyButton"
                          onClick={() => {
                            setLeaveCategoryEditButtonClicked(true);
                          }}
                        >
                          Update
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetLeaveCategoryForm();
                          }}
                        >
                          Close
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="submit"
                          class="compoffApplyButton"
                          onClick={() => {
                            setLeaveCategoryCreateButtonClicked(true);
                          }}
                        >
                          Add
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetLeaveCategoryForm();
                          }}
                        >
                          Reset
                        </button>
                      </>
                    )}
                  </div>
                </Row>
              </Form>
            </Card.Body>
          </Card>
          <Card className="mt-3 me-2 mb-2">
            <Card.Header className="cardHeader">
              <div className="cardHeading">Leave Category</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 350}
                rows={leaveCategoryData}
                columns={leaveCategoryColumnDefs}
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
              />
            </Card.Body>
          </Card>
        </Tab>
        <Tab eventKey="profile" title="Leave Type">
          <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
            <Card.Header className=" cardHeader">
              <div className="cardHeading">
                {" "}
                {leaveCategoryEditButtonClicked
                  ? "Edit Leave Type"
                  : "Add Leave Type"}
              </div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleAddLeaveType)}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Leave category:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          disabled={leaveTypeEditButtonClicked}
                          name="leaveCategory"
                          value={leaveCategoryForLeaveType}
                          options={getLeaveCategoryOptionList()}
                          onChange={leaveCategoryHandler}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Leave type name:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          value={leaveType}
                          onChange={(e) => setLeaveType(e.target.value)}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-0">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Leave type description:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <textarea
                          className="h-200 description rows={4}"
                          placeholder="Enter leave description"
                          id="details"
                          name="details"
                          value={leaveTypeDescription}
                          onChange={(e) => {
                            setLeaveTypeDescription(e.target.value);
                          }}
                        ></textarea>
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {leaveTypeEditButtonClicked ? (
                      <>
                        <button
                          class="compoffApplyButton"
                          onClick={() => {
                            setLeaveTypeEditButtonClicked(true);
                          }}
                        >
                          Update
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetLeaveTypeForm();
                          }}
                        >
                          Close
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="submit"
                          class="compoffApplyButton"
                          onClick={() => {
                            setLeaveTypeCreateButtonClicked(true);
                          }}
                        >
                          Add
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetLeaveTypeForm();
                          }}
                        >
                          Reset
                        </button>
                      </>
                    )}
                  </div>
                </Row>
              </Form>
            </Card.Body>
          </Card>
          <Card className="mt-3 me-2 mb-2">
            <Card.Header className="cardHeader">
              <div className="cardHeading">Leave Type</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 350}
                rows={leaveTypeData}
                columns={leaveTypeColumnDefs}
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
              />
            </Card.Body>
          </Card>
        </Tab>
        <Tab eventKey="longer-tab" title="Leave Balance">
          <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
            <Card.Header className=" cardHeader">
              <div className="cardHeading">Edit Leave Limit</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 350}
                rows={leaveLimitData}
                columns={leaveLimitColumnDefs}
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
              />
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
      <Modal
        id="delete"
        show={categoryConfirmationModal}
        onHide={() => setCategoryConfirmationModal(false)}
        centered
      >
        <ModalHeader>Delete Leave Category</ModalHeader>
        <ModalBody className="p-3">
          <text>
            All the associated leave type under this leave category will be
            deleted. Are you sure you want to delete this leave category?
          </text>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              handleDelete();
              setCategoryConfirmationModal(false);
            }}
          >
            Yes
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setCategoryConfirmationModal(false)}
          >
            No
          </Button>
        </ModalFooter>
      </Modal>
      <Modal
        id="delete"
        show={typeConfirmationModal}
        onHide={() => setTypeConfirmationModal(false)}
        centered
      >
        <ModalHeader>Delete Leave Type</ModalHeader>
        <ModalBody className="p-3">
          <text>Are you sure you want to delete this leave type?</text>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              handleLeaveTypeDelete();
              setTypeConfirmationModal(false);
            }}
          >
            Yes
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setCategoryConfirmationModal(false)}
          >
            No
          </Button>
        </ModalFooter>
      </Modal>
      <Modal
        id="delete"
        show={leaveLimitModal}
        onHide={() => setLeaveLimitModal(false)}
        centered
      >
        <ModalHeader>Edit Leave Type Limit</ModalHeader>
        <ModalBody className="p-3">
          <form>
            <div className="form-group mb-2">
              <label htmlFor="leaveType">Leave Type</label>
              <input
                type="text"
                className="form-control"
                id="leaveType"
                name="leaveType"
                value={leaveLimitEditData.leaveType}
                disabled={true}
                // Add appropriate state and event handlers
              />
            </div>
            <div className="form-group  mb-2">
              <label htmlFor="leaveTypeLimitAllocated">
                Leave Type Limit Allocated
              </label>
              <input
                type="number"
                className="form-control"
                id="leaveTypeLimitAllocated"
                name="leaveTypeLimitAllocated"
                value={leaveLimitEditData.allocation}
                disabled={true}
                // Add appropriate state and event handlers
              />
            </div>
            <div className="form-group  mb-2">
              <label htmlFor="newLimitAllocated">New Limit Allocated</label>
              <input
                type="number"
                className="form-control"
                id="newLimitAllocated"
                name="newLimitAllocated"
                value={newAllocation}
                onChange={(e)=>{
                  setNewAllocation(e.target.value)
                }}
              />
            </div>
          </form>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              handleLeaveLimitUpdate();
              setLeaveLimitModal(false);
            }}
          >
            Update
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setLeaveLimitModal(false)}
          >
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default LeaveConfiguration;
