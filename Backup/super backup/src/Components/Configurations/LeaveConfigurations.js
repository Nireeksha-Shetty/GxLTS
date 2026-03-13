import React, { useEffect, useState } from "react";
import {Button, Card, Col, Form, Modal, ModalBody, ModalFooter, ModalHeader, OverlayTrigger, Row, Tab, Tabs, Tooltip} from "react-bootstrap";
import { useForm } from "react-hook-form";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import AgGrid from "../AgGrid/AgGrid";
import END_POINT from "../../END_POINT";
import axios from "axios";
import { appLables } from "../../LabelConfig";
import NotifyUser from "../Notifications/NotifyUser";
import Spinner from "../Spinner/Spinner";

function LeaveConfiguration() {
  const [leaveCategory, setLeaveCategory] = useState("");
  const [leaveCategoryDescription, setLeaveCategoryDescription] = useState("");
  const [leaveType, setLeaveType] = useState("");
  const [leaveTypeDescription, setLeaveTypeDescription] = useState("");
  const [leaveCategoryForLeaveType, setLeaveCategoryForLeaveType] = useState("");
  const [selectedLeaveCategory, setSelectedLeaveCategory] = useState("");
  const [leaveCategoryId, setLeaveCategoryId] = useState("");
  const [leaveTypeId, setLeaveTypeId] = useState("");
  const [leaveCategoryEditButtonClicked, setLeaveCategoryEditButtonClicked] = useState(false);
  const [leaveTypeEditButtonClicked, setLeaveTypeEditButtonClicked] = useState(false);
  const [leaveCategoryCreateButtonClicked, setLeaveCategoryCreateButtonClicked] = useState(false);
  const [leaveTypeCreateButtonClicked, setLeaveTypeCreateButtonClicked] = useState(false);
  const [isLeaveTypeLoad, setIsLeaveTypeLoad] = useState(false);
  const [isLeaveCategoryLoad, setIsLeaveCategoryLoad] = useState(false);
  const [isLeaveLimitLoad, setIsLeaveLimitLoad] = useState(false);
  const [leaveCategoryList, setLeaveCategoryList] = useState([]);
  const [leaveCategoryData, setLeaveCategoryData] = useState([]);
  const [newAllocation, setNewAllocation] = useState("");
  const [leaveLimitData, setLeaveLimitData] = useState([]);
  const [leaveCategoryDeleteData, setCategoryDeleteData] = useState([]);
  const [leaveTypeDeleteData, setLeaveTypeDeleteData] = useState([]);
  const [negetiveleaveLimitData, setNegetiveleaveLimitData] = useState([]);
  const [leaveTypeData, setLeaveTypeData] = useState([]);
  const [categoryConfirmationModal, setCategoryConfirmationModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState("");
  const [statusId, setStatusId] = useState("");
  const [typeConfirmationModal, setTypeConfirmationModal] = useState(false);
  const [leaveLimitEditData, setLeaveLimitEditData] = useState([]);
  const [leaveLimitModal, setLeaveLimitModal] = useState(false);
  const [leaveTypeForNegetiveLimit, setLeaveTypeForNegetiveLimit] = useState("");
  const [leaveTypeForNegetiveLimitList, setLeaveTypeForNegetiveLimitList] = useState([]);
  const [roleForNegetiveLimit, setRoleForNegetiveLimit] = useState("");
  const [negetiveLimit, setNegetiveLimit] = useState("");
  const [leaveCategoryIdForSubCategory, setLeaveCategoryIdForSubCategory] = useState("");
  const [negativeLimitEditButtonClicked, setNegativeLimitEditButtonClicked] = useState(false);
  const [negativeLimitCreateButtonClicked, setNegativeLimitCreateButtonClicked,] = useState(false);
  const [statusCreateButtonClicked, setStatusCreateButtonClicked] = useState(false);
  const [statusEditButtonClicked, setStatusEditButtonClicked] = useState(false);
  const [limitId, setLimitId] = useState("");
  const [isLeaveLimit, setIsLeaveLimit] = useState(false);
  const [isNegetiveLeaveLimit, setIsNegetiveLeaveLimit] = useState(false);
  const [isLeaveStatus, setIsLeaveStatus] = useState(false);
  const [roleListForNegetiveLimit, setRoleListForNegetiveLimit] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [statusName, setStatusName] = useState("");
  const [statusDesc, setStatusDesc] = useState("");
  const [statusRemarks, setStatusRemarks] = useState("");
  const [leaveCategoryRemarks, setLeaveCategoryRemarks] = useState("");
  const [leaveSubCategroyRemarks, setLeaveSubCategroyRemarks] = useState("");
  const [leaveStatusData, setLeaveStatusData] = useState([]);
  const { handleSubmit } = useForm({});

  // column defs
  const leaveCategoryColumnDefs = [
    {
      headerName: "Leave Category",
      field: "leaveCategory",
    },
    {
      headerName: "Description",
      field: "leaveDescription",
    },
    {
      headerName: "Remarks",
      field: "remarks",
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
                setCategoryDeleteData(params.data);
                setCategoryConfirmationModal(true);
              }}
            ></i>
            <i
              class="fa fa-edit"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                setLeaveCategory(params.data.leaveCategory);
                setLeaveCategoryDescription(params.data.leaveDescription);
                setLeaveCategoryId(params.data.id);
                setLeaveCategoryRemarks(params.data.remarks)
                setLeaveCategoryEditButtonClicked(true);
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
      headerName: "Leave Sub Category",
      field: "leaveSubCategory",
    },
    {
      headerName: "Description",
      field: "leaveDescription",
    },
    {
      headerName: "Remarks",
      field: "remarks",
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
                setLeaveType(params.data.leaveSubCategory);
                setLeaveTypeDescription(params.data.leaveDescription);
                selectLeaveCategoryData(e, params.data.leaveCategory);
                setLeaveCategoryIdForSubCategory(params.data.leaveCategoryId);
                setLeaveSubCategroyRemarks(params.data.remarks);
                setLeaveTypeId(params.data.id);
                setLeaveTypeEditButtonClicked(true);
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
      headerName: "Role",
      field: "role",
    },
    {
      headerName: "Limit Allowed",
      field: "limitAllowed",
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

  const negetiveleaveLimitColumnDefs = [
    {
      headerName: "Leave Type",
      field: "leaveType",
    },
    {
      headerName: "Role",
      field: "role",
    },
    {
      headerName: "Negative allowed",
      field: "negativeAllowed",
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
                setLeaveCategoryEditButtonClicked(true);
                setNegetiveLimit(params.data.negativeAllowed);
                setRoleForLimit(e, params.data.role);
                setLimitId(params.data.id);
                setNegetiveLimit(params.data.negativeAllowed);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const leaveStatusColumnDefs = [
    {
      headerName: "Status Name",
      field: "statusName",
    },
    {
      headerName: "Status Description",
      field: "statusDesc",
    },
    {
      headerName: "Remarks",
      field: "remarks",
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
                setStatusEditButtonClicked(true);
                setStatusId(params.data.id);
                setStatusName(params.data.statusName);
                setStatusDesc(params.data.statusDesc);
                setStatusRemarks(params.data.remarks);
              }}
            ></i>
          </div>
        );
      },
    },
  ];
  // column defs

  //row data
  useEffect(() => {
    const leaveCategoryData = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-category`)
        .then((response) => {
          setLeaveCategoryData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    leaveCategoryData();
  }, [isLeaveCategoryLoad]);

  useEffect(() => {
    const leaveTypeData = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-sub-category`)
        .then((response) => {
          setLeaveTypeData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    leaveTypeData();
  }, [isLeaveTypeLoad]);

  useEffect(() => {
    const leaveLimitData = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-leave-limit`)
        .then((response) => {
          setLeaveLimitData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    leaveLimitData();
  }, [isLeaveLimitLoad]);

  useEffect(() => {
    const getLeaveTypeLimitData = async () => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-negetive-leave-config`)
        .then((response) => {
          setNegetiveleaveLimitData(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getLeaveTypeLimitData();
  }, [isNegetiveLeaveLimit]);

  useEffect(() => {
    const getLeaveStatusData = async () => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-status`)
        .then((response) => {
          setLeaveStatusData(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getLeaveStatusData();
  }, [isLeaveStatus]);
  //row data

  //add and edit api
  const handleAddLeaveCategory = async () => {
    if (validateLeaveCategoryForm()) {
      if (leaveCategoryCreateButtonClicked) {
        const data = {
          leaveCategory: leaveCategory,
          leaveDescription: leaveCategoryDescription,
          remarks: leaveCategoryRemarks
        };
        await axios
          .post(`${END_POINT.ltsLeaveURL}/leave/add-leave-category/123`, data)
          .then((response) => {
            if (
              response.data.message === "Leave category created successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetLeaveCategoryForm();
              setIsLeaveCategoryLoad(!isLeaveCategoryLoad);
            } else if (
              response.data.message === "Leave category already exists"
            ) {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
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
          leaveDescription: leaveCategoryDescription,
          remarks: leaveCategoryRemarks
        };
        await axios
          .post(`${END_POINT.ltsLeaveURL}/leave/edit-leave-category/123`, data)
          .then((response) => {
            if (
              response.data.message === "Leave category updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetLeaveCategoryForm();
              setIsLeaveCategoryLoad(!isLeaveCategoryLoad);
            } else if (
              response.data.message ===
              "Leave category with the same category name already exists"
            ) {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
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
          leaveCategoryId: selectedLeaveCategory.key,
          leaveSubCategory: leaveType,
          leaveDescription: leaveTypeDescription,
          remarks: leaveSubCategroyRemarks
        };
        await axios
          .post(
            `${END_POINT.ltsLeaveURL}/leave/add-leave-sub-category/123`,
            data
          )
          .then((response) => {
            if (
              response.data.message ===
              "Leave sub category created successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetLeaveTypeForm();
              setIsLeaveTypeLoad(!isLeaveCategoryLoad);
              setIsLeaveLimitLoad(!isLeaveLimitLoad);
            } else if (
              response.data.message === "Leave sub category already exists"
            ) {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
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
          leaveCategoryId: leaveCategoryIdForSubCategory,
          leaveSubCategory: leaveType,
          leaveDescription: leaveTypeDescription,
          remarks: leaveSubCategroyRemarks
        };
        await axios
          .post(
            `${END_POINT.ltsLeaveURL}/leave/edit-leave-sub-category/123`,
            data
          )
          .then((response) => {
            if (
              response.data.message === "Leave sub category updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetLeaveTypeForm();
              setIsLeaveTypeLoad(!isLeaveTypeLoad);
            } else if (
              response.data.message ===
              "Leave sub category with the same category and subcategory name already exists"
            ) {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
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

  const handleNegativeLeaveLimit = async () => {
    if (validateLeaveLimitForm()) {
      if (negativeLimitCreateButtonClicked) {
        const data = {
          leaveId: 3,
          roleId: selectedRole.key,
          negativeAllowed: negetiveLimit,
        };
        await axios
          .post(
            `${END_POINT.ltsLeaveURL}/leave/create-negetive-leave-config/123`,
            data
          )
          .then((response) => {
            if (
              response.data.message === "Leave limit allocated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetNegetiveLeaveLimitForm();
              setIsNegetiveLeaveLimit(!isNegetiveLeaveLimit);
            } else if (
              response.data.message ===
              "Negetive limit already allocated for this role"
            ) {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            } else {
              NotifyUser(appLables.generic.labels.error, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
        setNegativeLimitCreateButtonClicked(false);
      }
      if (negativeLimitEditButtonClicked) {
        const data = {
          id: limitId,
          leaveId: 3,
          roleId: selectedRole.key,
          negativeAllowed: negetiveLimit,
        };
        await axios
          .post(
            `${END_POINT.ltsLeaveURL}/leave/edit-negetive-leave-config/123`,
            data
          )
          .then((response) => {
            if (
              response.data.message ===
              "Negetive leave limit updated successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetNegetiveLeaveLimitForm();
              setIsNegetiveLeaveLimit(!isNegetiveLeaveLimit);
            } else if (
              response.data.message ===
              "Negetive limit already allocated for this role"
            ) {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            } else {
              NotifyUser(appLables.generic.labels.error, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
        setNegativeLimitCreateButtonClicked(false);
      }
    }
  };

  const handleStatus = async () => {
    if (validateStatusForm()) {
      if (statusCreateButtonClicked) {
        const data = {
          statusName: statusName,
          statusDesc: statusDesc,
          remarks: statusRemarks,
        };
        await axios
          .post(`${END_POINT.ltsLeaveURL}/leave/create-status/123`, data)
          .then((response) => {
            if (response.data.message === "Status added successfully") {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetStatusForm();
              setIsLeaveStatus(!isLeaveStatus);
            } else if (
              response.data.message === "Status with same name already exists"
            ) {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            } else {
              NotifyUser(appLables.generic.labels.error, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
        setStatusCreateButtonClicked(false);
      }
      if (statusEditButtonClicked) {
        const data = {
          id: statusId,
          statusName: statusName,
          statusDesc: statusDesc,
          remarks: statusRemarks,
        };
        await axios
          .post(`${END_POINT.ltsLeaveURL}/leave/edit-satus/123`, data)
          .then((response) => {
            if (response.data.message === "Status updated successfully") {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetStatusForm();
              setIsLeaveStatus(!isLeaveStatus);
            } else if (
              response.data.message === "Status with same name already exists"
            ) {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            } else {
              NotifyUser(appLables.generic.labels.error, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
        setNegativeLimitCreateButtonClicked(false);
      }
    }
  };

  const handleLeaveLimitUpdate = async () => {
    const data = {
      id: leaveLimitEditData.id,
      leaveId: leaveLimitEditData.leaveTypeId,
      limitAllowed: newAllocation,
    };
    await axios
      .post(`${END_POINT.ltsLeaveURL}/leave/update-leave-limit/123`, data)
      .then((response) => {
        if (response.data.message === "Leave type limit updated successfully") {
          NotifyUser(appLables.generic.labels.success, response.data.message);
          resetLeaveLimitForm();
        } else {
          NotifyUser(appLables.generic.labels.error, response.data.message);
        }
      })
      .catch((error) => {
        console.log(error);
        NotifyUser(appLables.generic.labels.error, error);
      });
    setIsLeaveLimitLoad(!isLeaveLimitLoad);
  };
  //add edit api

  //validate form
  const validateLeaveCategoryForm = () => {
    let isValid = true;

    if (leaveCategory === "" || leaveCategoryDescription == ""|| leaveCategoryRemarks == "") {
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
      leaveTypeDescription == "" || leaveSubCategroyRemarks == ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
    }
    return isValid;
  };

  const validateLeaveLimitForm = () => {
    let isValid = true;
    if (roleForNegetiveLimit === "" || negetiveLimit == "") {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
    }
    return isValid;
  };

  const validateStatusForm = () => {
    let isValid = true;

    if (statusName === "" || statusDesc === "" || statusRemarks === " ") {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
    }
    return isValid;
  };
  //validate form

  //reset form
  const resetLeaveCategoryForm = (e) => {
    setLeaveCategoryEditButtonClicked(false);
    setLeaveCategory("");
    setLeaveCategoryDescription("");
    setLeaveCategoryRemarks("");
  };

  const resetLeaveTypeForm = (e) => {
    setLeaveTypeEditButtonClicked(false);
    setLeaveCategoryForLeaveType("");
    setLeaveSubCategroyRemarks("");
    setLeaveType("");
    setLeaveTypeDescription("");
  };

  const resetNegetiveLeaveLimitForm = (e) => {
    setNegativeLimitEditButtonClicked(false);
    setRoleForNegetiveLimit("");
    setNegetiveLimit("");
  };

  const resetStatusForm = (e) => {
    setStatusEditButtonClicked(false);
    setStatusName("");
    setStatusDesc("");
    setStatusRemarks("");
  };

  const resetLeaveLimitForm = (e) => {
    setNewAllocation("");
  };
  //reset form

  //searchable dropdown data
  useEffect(() => {
    const getAllLeaveCategory = async () => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-category`)
        .then((response) => {
          setLeaveCategoryList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLeaveCategory();
  }, [isLeaveCategoryLoad]);

  useEffect(() => {
    const getAllLeaveType = async () => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-sub-category`)
        .then((response) => {
          setLeaveTypeForNegetiveLimitList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLeaveType();
  }, [isLeaveCategoryLoad]);

  useEffect(() => {
    const getAllRole = async () => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/role/get-all-roles`)
        .then((response) => {
          setRoleListForNegetiveLimit(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllRole();
  }, []);
  //searchable dropdown data

  //searchable dropdown option data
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

  const getLeaveTypeOptionList = () => {
    let optionsSource = [];
    leaveTypeForNegetiveLimitList.map((leave) =>
      optionsSource.push({
        key: leave.id,
        value: leave.id,
        text: leave.leaveSubCategory,
      })
    );
    return optionsSource;
  };

  const getRoleOptionList = () => {
    let optionsSource = [];
    roleListForNegetiveLimit.map((role) =>
      optionsSource.push({
        key: role.id,
        value: role.roleName,
        text: role.roleName,
      })
    );
    return optionsSource;
  };
  //searchable dropdown option data

  //searchable dropdown handler
  const leaveCategoryHandler = (e, data) => {
    if (data.value) {
      setLeaveCategoryForLeaveType(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedLeaveCategory(item);
        }
      });
    } else {
      setLeaveCategoryForLeaveType("");
    }
  };

  const leaveTypeLimitHandler = (e, data) => {
    if (data.value) {
      setLeaveTypeForNegetiveLimit(data.value);
    }
  };

  const roleHandler = (e, data) => {
    if (data.value) {
      setRoleForNegetiveLimit(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedRole(item);
        }
      });
    } else {
      setRoleForNegetiveLimit("");
    }
  };
  //searchable dropdown handler

  //searchable dropdown edit data
  const setRoleForLimit = (e, result) => {
    const data = {
      value: result,
      options: getRoleOptionList(),
    };
    roleHandler(e, data);
    return data;
  };

  const selectLeaveCategoryData = (e, result) => {
    const data = {
      value: result,
      options: getLeaveCategoryOptionList(),
    };
    leaveCategoryHandler(e, data);
    return data;
  };
  //searchable dropdown edit data

  //Delete function
  const handleDelete = async () => {
    const data = {
      id: leaveCategoryDeleteData.id,
      leaveCategory: leaveCategoryDeleteData.leaveCategory,
      leaveDescription: leaveCategoryDeleteData.leaveCategoryDescription,
    };
    await axios
      .post(`${END_POINT.ltsLeaveURL}/leave/delete-leave-category/123`, data)
      .then((response) => {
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
    setIsLeaveTypeLoad(!isLeaveTypeLoad);
  };

  const handleLeaveTypeDelete = async () => {
    const data = {
      id: leaveTypeDeleteData.id,
      leaveSubCategory: leaveTypeDeleteData.leaveCategory,
      leaveDescription: leaveTypeDeleteData.leaveCategoryDescription,
    };
    await axios
      .post(
        `${END_POINT.ltsLeaveURL}/leave/delete-leave-sub-category/123`,
        data
      )
      .then((response) => {
        if (
          response.data.message === "Leave sub category disabled successfully"
        ) {
          NotifyUser(appLables.generic.labels.success, response.data.message);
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
  //Delete function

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
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Reamrks:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                      <input
                          type="text"
                          id="leaveCategoryRemarks"
                          name="leaveCategoryRemarks"
                          placeholder="Enter remarks"
                          value={leaveCategoryRemarks}
                          onChange={(e) => {
                            setLeaveCategoryRemarks(e.target.value);
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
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
                          className="h-100 description rows={4}"
                          placeholder="Enter leave description"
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
        <Tab eventKey="profile" title="Leave Sub Category">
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
                          Leave sub category name:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="leaveType"
                          name="leaveType"
                          placeholder="Enter leave sub category"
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
                          className="h-100 description rows={4}"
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
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Reamrks:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                      <input
                          type="text"
                          id="leaveSubCategroyRemarks"
                          name="leaveSubCategroyRemarks"
                          placeholder="Enter remarks"
                          value={leaveSubCategroyRemarks}
                          onChange={(e) => {
                            setLeaveSubCategroyRemarks(e.target.value);
                          }}
                        />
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
        <Tab eventKey="longer-tab" title="Leave Limit">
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
        <Tab eventKey="Negetive Leave" title="Negetive Leave">
          <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
            <Card.Header className=" cardHeader">
              <div className="cardHeading">
                {" "}
                {leaveCategoryEditButtonClicked
                  ? "Edit Negetive Leave Limit"
                  : "Add Negetive Leave Limit"}
              </div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleNegativeLeaveLimit)}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Leave Type:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          disabled={true}
                          name="leaveType"
                          value={3}
                          options={getLeaveTypeOptionList()}
                          onChange={leaveTypeLimitHandler}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Role:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          disabled={negativeLimitEditButtonClicked}
                          name="role"
                          value={roleForNegetiveLimit}
                          options={getRoleOptionList()}
                          onChange={roleHandler}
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
                          Negetive leave limit:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="number"
                          id="negetiveLimit"
                          name="negetiveLimit"
                          placeholder="Enter limit"
                          value={negetiveLimit}
                          onChange={(e) => {
                            setNegetiveLimit(e.target.value);
                          }}
                        ></input>
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {leaveCategoryEditButtonClicked ? (
                      <>
                        <button
                          class="compoffApplyButton"
                          onClick={() => {
                            setNegativeLimitEditButtonClicked(true);
                          }}
                        >
                          Update
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetNegetiveLeaveLimitForm();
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
                            setNegativeLimitCreateButtonClicked(true);
                          }}
                        >
                          Add
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetLeaveLimitForm();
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
              <div className="cardHeading">Negetive leave limit</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 350}
                rows={negetiveleaveLimitData}
                columns={negetiveleaveLimitColumnDefs}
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
        <Tab eventKey="Leave Status" title="Leave Status">
          <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
            <Card.Header className=" cardHeader">
              <div className="cardHeading">
                {" "}
                {leaveCategoryEditButtonClicked
                  ? "Edit Leave Status"
                  : "Add Leave Status"}
              </div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleStatus)}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Status name:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="statusName"
                          name="statusName"
                          placeholder="Enter status name"
                          value={statusName}
                          onChange={(e) => {
                            setStatusName(e.target.value);
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Status description:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="statusDesc"
                          name="statusDesc"
                          placeholder="Enter status description"
                          value={statusDesc}
                          onChange={(e) => {
                            setStatusDesc(e.target.value);
                          }}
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
                          Remarks:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="statusRemarks"
                          name="statusRemarks"
                          placeholder="Enter remarks"
                          value={statusRemarks}
                          onChange={(e) => {
                            setStatusRemarks(e.target.value);
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {statusEditButtonClicked ? (
                      <>
                        <button
                          class="compoffApplyButton"
                          onClick={() => {
                            setStatusEditButtonClicked(true);
                          }}
                        >
                          Update
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetStatusForm();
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
                            setStatusCreateButtonClicked(true);
                          }}
                        >
                          Add
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetStatusForm();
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
              <div className="cardHeading">Leave Status</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 350}
                rows={leaveStatusData}
                columns={leaveStatusColumnDefs}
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
        <ModalHeader>Edit Leave Limit</ModalHeader>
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
              />
            </div>
            <div className="form-group  mb-2">
              <label htmlFor="leaveTypeLimitAllocated">
                Leave Limit Allocated
              </label>
              <input
                type="number"
                className="form-control"
                id="leaveTypeLimitAllocated"
                name="leaveTypeLimitAllocated"
                value={leaveLimitEditData.limitAllowed}
                disabled={true}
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
                onChange={(e) => {
                  setNewAllocation(e.target.value);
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
            onClick={() => {
              setLeaveLimitModal(false);
              resetLeaveLimitForm();
            }}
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
