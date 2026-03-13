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
  const [leaveCategoryForLeaveType, setLeaveCategoryForLeaveType] =
    useState("");
  const [selectedLeaveCategory, setSelectedLeaveCategory] = useState("");
  const [leaveCategoryId, setLeaveCategoryId] = useState("");
  const [leaveTypeId, setLeaveTypeId] = useState("");
  const [leaveCategoryEditButtonClicked, setLeaveCategoryEditButtonClicked] =
    useState(false);
  const [lopCycleEditButtonClicked, setLopCycleEditButtonClicked] =
    useState(false);
  const [leaveTypeEditButtonClicked, setLeaveTypeEditButtonClicked] =
    useState(false);
  const [
    leaveCategoryCreateButtonClicked,
    setLeaveCategoryCreateButtonClicked,
  ] = useState(false);
  const [lopCycleCreateButtonClicked, setLopCycleCreateButtonClicked] =
    useState(false);
  const [leaveTypeCreateButtonClicked, setLeaveTypeCreateButtonClicked] =
    useState(false);
  const [isLeaveTypeLoad, setIsLeaveTypeLoad] = useState(false);
  const [isLeaveCategoryLoad, setIsLeaveCategoryLoad] = useState(false);
  const [isLeaveLimitLoad, setIsLeaveLimitLoad] = useState(false);
  const [leaveCategoryList, setLeaveCategoryList] = useState([]);
  const [leaveCategoryData, setLeaveCategoryData] = useState([]);
  const [newAllocation, setNewAllocation] = useState("");
  const [leaveLimitData, setLeaveLimitData] = useState([]);
  const [leaveCategoryDeleteData, setCategoryDeleteData] = useState([]);
  const [lopCycleDeleteData, setLopCycleDeleteData] = useState([]);
  const [leaveTypeDeleteData, setLeaveTypeDeleteData] = useState([]);
  const [negetiveleaveLimitData, setNegetiveleaveLimitData] = useState([]);
  const [leaveTypeData, setLeaveTypeData] = useState([]);
  const [categoryConfirmationModal, setCategoryConfirmationModal] =
    useState(false);
  const [lopCycleConfirmationModal, setLopCycleConfirmationModal] =
    useState(false);
  const [selectedRole, setSelectedRole] = useState("");
  const [statusId, setStatusId] = useState("");
  const [cycleId, setCycleId] = useState("");
  const [typeConfirmationModal, setTypeConfirmationModal] = useState(false);
  const [leaveLimitEditData, setLeaveLimitEditData] = useState([]);
  const [leaveLimitModal, setLeaveLimitModal] = useState(false);
  const [leaveTypeForNegetiveLimit, setLeaveTypeForNegetiveLimit] =
    useState("");
  const [leaveTypeForNegetiveLimitList, setLeaveTypeForNegetiveLimitList] =
    useState([]);
  const [roleForNegetiveLimit, setRoleForNegetiveLimit] = useState("");
  const [negetiveLimit, setNegetiveLimit] = useState("");
  const [leaveCategoryIdForSubCategory, setLeaveCategoryIdForSubCategory] =
    useState("");
  const [negativeLimitEditButtonClicked, setNegativeLimitEditButtonClicked] =
    useState(false);
  const [
    negativeLimitCreateButtonClicked,
    setNegativeLimitCreateButtonClicked,
  ] = useState(false);
  const [statusCreateButtonClicked, setStatusCreateButtonClicked] =
    useState(false);
  const [statusEditButtonClicked, setStatusEditButtonClicked] = useState(false);
  const [limitId, setLimitId] = useState("");
  const [leaveLimitId, setLeaveLimitId] = useState("");
  const [isLeaveLimit, setIsLeaveLimit] = useState(false);
  const [isNegetiveLeaveLimit, setIsNegetiveLeaveLimit] = useState(false);
  const [isLeaveStatus, setIsLeaveStatus] = useState(false);
  const [isLopCycle, setIsLopCycle] = useState(false);
  const [roleListForNegetiveLimit, setRoleListForNegetiveLimit] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [statusName, setStatusName] = useState("");
  const [cycleName, setCycleName] = useState("");
  const [statusDesc, setStatusDesc] = useState("");
  const [cycleDesc, setCycleDesc] = useState("");
  const [statusRemarks, setStatusRemarks] = useState("");
  const [cycleRemarks, setCycleRemarks] = useState("");
  const [leaveCategoryRemarks, setLeaveCategoryRemarks] = useState("");
  const [specialLeaveType, setSpecialLeaveType] = useState("");
  const [generalLeaveType, setGeneralLeaveType] = useState("");
  const [leaveSubCategoryRemarks, setLeaveSubCategoryRemarks] = useState("");
  const [specialLeaveList, setSpecialLeaveList] = useState([]);
  const [generalLeaveList, setGeneralLeaveList] = useState([]);
  const [selectedSpecialLeaveType, setSelectedSpecialLeaveType] = useState("");
  const [selectedGeneralLeaveType, setSelectedGeneralLeaveType] = useState("");
  const [leaveStatusData, setLeaveStatusData] = useState([]);
  const [lopCycleData, setLopCycleData] = useState([]);
  const [roleForLeaveLimit, setRoleForLeaveLimit] = useState("");
  const [leaveLimitEditButtonClicked, setLeaveLimitEditButtonClicked] =
    useState(false);
  const [leaveLimitCreateButtonClicked, setLeaveLimitCreateButtonClicked] =
    useState(false);
  const [selectedRoleForLimit, setSelectedRoleForLimit] = useState("");
  const [errorFields, setErrorFields] = useState({});
  const [error, setError] = useState(false);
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
                setLeaveCategoryEditButtonClicked(true);
                setLeaveCategoryRemarks(params.data.remarks);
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
                setLeaveSubCategoryRemarks(params.data.remarks);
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
                setLeaveLimitEditButtonClicked(true);
                setNewAllocation(params.data.limitAllowed);
                setRoleForLimit(e, params.data.role);
                setLeaveTypeForLimit(e, params.data.leaveType);
                setLeaveLimitId(params.data.id);
                // setLeaveLimitEditData(params.data);
                // setLeaveLimitModal(true);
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
                setNegativeLimitEditButtonClicked(true);
                setLeaveTypeForNeLimit(e, params.data.leaveType);
                setNegetiveLimit(params.data.negativeAllowed);
                setRoleForNeLimit(e, params.data.role);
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

  const lopCycleColumnDefs = [
    {
      headerName: "Cycel Name",
      field: "cycleName",
    },
    {
      headerName: "Description",
      field: "description",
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
                setLopCycleDeleteData(params.data);
                setLopCycleConfirmationModal(true);
              }}
            ></i>
            <i
              class="fa fa-edit"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                setLopCycleEditButtonClicked(true);
                setCycleId(params.data.id);
                setCycleName(params.data.cycleName);
                setCycleDesc(params.data.description);
                setCycleRemarks(params.data.remarks);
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

  useEffect(() => {
    const getLopCycleData = async () => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-lop-cycle`)
        .then((response) => {
          setLopCycleData(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getLopCycleData();
  }, [isLopCycle]);
  //row data

  //add and edit api
  const handleAddLeaveCategory = async () => {
    if (validateLeaveCategoryForm()) {
      if (leaveCategoryCreateButtonClicked) {
        const data = {
          leaveCategory: leaveCategory,
          leaveDescription: leaveCategoryDescription,
          remarks: leaveCategoryRemarks,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/add-leave-category/${localStorage.getItem("empCode")}`,
            data
          )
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
          remarks: leaveCategoryRemarks,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/edit-leave-category/${localStorage.getItem("empCode")}`,
            data
          )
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
          remarks: leaveSubCategoryRemarks,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/add-leave-sub-category/${localStorage.getItem("empCode")}`,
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
              setIsLeaveTypeLoad(!isLeaveTypeLoad);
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
          remarks: leaveSubCategoryRemarks,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/edit-leave-sub-category/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            if (
              response.data.message ===
              "Leave sub category updated successfully"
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
    if (validateNegetiveLeaveLimitForm()) {
      if (negativeLimitCreateButtonClicked) {
        const data = {
          leaveId: selectedGeneralLeaveType.key,
          roleId: selectedRole.key,
          negativeAllowed: negetiveLimit,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/create-negetive-leave-config/${localStorage.getItem(
              "empCode"
            )}`,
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
          leaveId: selectedGeneralLeaveType.key,
          roleId: selectedRole.key,
          negativeAllowed: negetiveLimit,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/edit-negetive-leave-config/${localStorage.getItem(
              "empCode"
            )}`,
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
        setNegativeLimitEditButtonClicked(false);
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
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/create-status/${localStorage.getItem("empCode")}`,
            data
          )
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
          .post(
            `${END_POINT.ltsLeaveURL}/leave/edit-satus/${localStorage.getItem(
              "empCode"
            )}`,
            data
          )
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
        setStatusEditButtonClicked(false);
      }
    }
  };

  const handleLopCycle = async () => {
    if (validateLopCycleForm()) {
      if (lopCycleCreateButtonClicked) {
        const data = {
          cycleName: cycleName,
          description: cycleDesc,
          remarks: cycleRemarks,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/add-lop-cycle/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            if (response.data.message === "LOP cycle created successfully") {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetCycleForm();
              setIsLopCycle(!isLopCycle);
            } else if (response.data.message === "LOP Cycle already exists") {
              NotifyUser(appLables.generic.labels.warn, response.data.message);
            } else {
              NotifyUser(appLables.generic.labels.error, response.data.message);
            }
          })
          .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
          });
        setLopCycleCreateButtonClicked(false);
      }
      if (lopCycleEditButtonClicked) {
        const data = {
          id: cycleId,
          cycleName: cycleName,
          description: cycleDesc,
          remarks: cycleRemarks,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/edit-lop-cycle/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            if (response.data.message === "LOP cycle updated successfully") {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetCycleForm();
              setIsLopCycle(!isLopCycle);
            } else if (
              response.data.message ===
              "LOP cycle with the same name already exists"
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
        setLopCycleEditButtonClicked(false);
      }
    }
  };

  const handleLeaveLimit = async () => {
    if (validateLeaveLimitForm()) {
      if (leaveLimitCreateButtonClicked) {
        const data = {
          leaveId: selectedSpecialLeaveType.key,
          roleId: selectedRoleForLimit.key,
          limitAllowed: newAllocation,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/create-leave-limit/${localStorage.getItem("empCode")}`,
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
              resetLeaveLimitForm();
              setIsLeaveLimitLoad(!isLeaveLimitLoad);
            } else if (
              response.data.message ===
              "Leave limit already allocated for this role"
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
        setLeaveLimitCreateButtonClicked(false);
      }
      if (leaveLimitEditButtonClicked) {
        const data = {
          id: leaveLimitId,
          leaveId: selectedSpecialLeaveType.key,
          roleId: selectedRoleForLimit.key,
          limitAllowed: newAllocation,
        };
        await axios
          .post(
            `${
              END_POINT.ltsLeaveURL
            }/leave/update-leave-limit/${localStorage.getItem("empCode")}`,
            data
          )
          .then((response) => {
            if (response.data.message === "Leave limit updated successfully") {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetLeaveLimitForm();
              setIsLeaveLimitLoad(!isLeaveLimitLoad);
            } else if (
              response.data.message ===
              "Leave limit already allocated for this role"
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
        setLeaveLimitEditButtonClicked(false);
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
      .post(
        `${
          END_POINT.ltsLeaveURL
        }/leave/update-leave-limit/${localStorage.getItem("empCode")}`,
        data
      )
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

  const handleLeaveCategory = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, leaveCategory: false });
      setLeaveCategory(e.target.value);
      const element = document.getElementById("leaveCategory");
      element.classList.remove("error-border");
    } else {
      setLeaveCategory("");
    }
  };

  const handleLeaveCategoryRemarks = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, leaveCategoryRemarks: false });
      setLeaveCategoryRemarks(e.target.value);
      const element = document.getElementById("leaveCategoryRemarks");
      element.classList.remove("error-border");
    } else {
      setLeaveCategoryRemarks("");
    }
  };

  const handleLeaveCategoryDescription = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, leaveCategoryDescription: false });
      setLeaveCategoryDescription(e.target.value);
      const element = document.getElementById("leaveCategoryDescription");
      element.classList.remove("error-border");
    } else {
      setLeaveCategoryDescription("");
    }
  };

  const handleStatusName = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, statusName: false });
      setStatusName(e.target.value);
      const element = document.getElementById("statusName");
      element.classList.remove("error-border");
    } else {
      setStatusName("");
    }
  };

  const handleLopCycleName = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, cycleName: false });
      setCycleName(e.target.value);
      const element = document.getElementById("cycleName");
      element.classList.remove("error-border");
    } else {
      setCycleName("");
    }
  };

  const handleStatusDescription = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, statusDesc: false });
      setStatusDesc(e.target.value);
      const element = document.getElementById("statusDesc");
      element.classList.remove("error-border");
    } else {
      setStatusDesc("");
    }
  };

  const handleLopCycleDescription = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, cycleDesc: false });
      setCycleDesc(e.target.value);
      const element = document.getElementById("cycleDesc");
      element.classList.remove("error-border");
    } else {
      setCycleDesc("");
    }
  };

  const handleStatusRemarks = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, statusRemarks: false });
      setStatusRemarks(e.target.value);
      const element = document.getElementById("statusRemarks");
      element.classList.remove("error-border");
    } else {
      setStatusRemarks("");
    }
  };

  const handleLopCycleRemarks = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, cycleRemarks: false });
      setCycleRemarks(e.target.value);
      const element = document.getElementById("cycleRemarks");
      element.classList.remove("error-border");
    } else {
      setCycleRemarks("");
    }
  };

  //validate form
  const validateLeaveCategoryForm = () => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};

    if (
      leaveCategory === "" ||
      leaveCategoryDescription === "" ||
      leaveCategoryRemarks === ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (leaveCategory === "") {
        errorFields.leaveCategory = true;
      }
      if (leaveCategoryRemarks === "") {
        errorFields.leaveCategoryRemarks = true;
      }
      if (leaveCategoryDescription === "") {
        errorFields.leaveCategoryDescription = true;
      }
      isValid = false;
    }

    setError(hasError);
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

  const validateLeaveTypeForm = () => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};
    if (
      leaveCategoryForLeaveType === "" ||
      leaveType === "" ||
      leaveTypeDescription === "" ||
      leaveSubCategoryRemarks === ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (leaveCategoryForLeaveType === "") {
        errorFields.leaveCategoryForLeaveType = true;
      }
      if (leaveType === "") {
        errorFields.leaveType = true;
      }
      if (leaveTypeDescription === "") {
        errorFields.leaveTypeDescription = true;
      }
      if (leaveSubCategoryRemarks === "") {
        errorFields.leaveSubCategoryRemarks = true;
      }
      isValid = false;
    }
    setError(hasError);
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

  const validateNegetiveLeaveLimitForm = () => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};
    if (
      roleForNegetiveLimit === "" ||
      negetiveLimit === "" ||
      generalLeaveType === ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (roleForNegetiveLimit === "") {
        errorFields.negativeLeaveRole = true;
      }
      if (negetiveLimit === "") {
        errorFields.negetiveLimit = true;
      }
      if (generalLeaveType === "") {
        errorFields.negativeLeaveType = true;
      }
      isValid = false;
    }
    setError(hasError);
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

  const validateLopCycleForm = () => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};

    if (cycleName === "" || cycleDesc === "" || cycleRemarks === "") {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (cycleName === "") {
        errorFields.cycleName = true;
      }
      if (cycleDesc === "") {
        errorFields.cycleDesc = true;
      }
      if (cycleRemarks === "") {
        errorFields.cycleRemarks = true;
      }

      isValid = false;
    }
    setError(hasError);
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

  const validateStatusForm = () => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};

    if (statusName === "" || statusDesc === "" || statusRemarks === "") {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (statusName === "") {
        errorFields.statusName = true;
      }
      if (statusDesc === "") {
        errorFields.statusDesc = true;
      }
      if (statusRemarks === "") {
        errorFields.statusRemarks = true;
      }

      isValid = false;
    }
    setError(hasError);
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

  const validateLeaveLimitForm = () => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};

    if (
      specialLeaveType === "" ||
      roleForLeaveLimit == "" ||
      newAllocation == ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (specialLeaveType === "") {
        errorFields.limitLeaveType = true;
      }
      if (roleForLeaveLimit === "") {
        errorFields.limitRole = true;
      }
      if (newAllocation === "") {
        errorFields.limitAllowed = true;
      }
      isValid = false;
    }
    setError(hasError);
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
  //validate form

  //reset form
  const resetLeaveCategoryForm = (e) => {
    setLeaveCategoryEditButtonClicked(false);
    setLeaveCategory("");
    setLeaveCategoryDescription("");
    setLeaveCategoryRemarks("");
    resetLeaveCategoryFormErrors();
  };

  const resetLeaveCategoryFormErrors = (e) => {
    setErrorFields({
      leaveCategory: false,
      leaveCategoryRemarks: false,
      leaveCategoryDescription: false,
    });
    const fields = [
      "leaveCategory",
      "leaveCategoryRemarks",
      "leaveCategoryDescription",
    ];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const resetLeaveTypeForm = (e) => {
    setLeaveTypeEditButtonClicked(false);
    setLeaveCategoryForLeaveType("");
    setLeaveType("");
    setLeaveTypeDescription("");
    setLeaveSubCategoryRemarks("");
    resetLeaveSubCategoryFormErrors();
  };

  const resetLeaveSubCategoryFormErrors = (e) => {
    setErrorFields({
      leaveCategoryForLeaveType: false,
      leaveType: false,
      leaveTypeDescription: false,
      leaveSubCategoryRemarks: false,
    });
    const fields = [
      "leaveCategoryForLeaveType",
      "leaveType",
      "leaveTypeDescription",
      "leaveSubCategoryRemarks",
    ];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const resetNegetiveLeaveLimitForm = (e) => {
    setNegativeLimitEditButtonClicked(false);
    setRoleForNegetiveLimit("");
    setNegetiveLimit("");
    setGeneralLeaveType("");
    resetNegavtiveLeaveLimitFormErrors();
  };

  const resetNegavtiveLeaveLimitFormErrors = (e) => {
    setErrorFields({
      negativeLeaveType: false,
      negativeLeaveRole: false,
      negetiveLimit: false,
    });
    const fields = ["negativeLeaveType", "negativeLeaveRole", "negetiveLimit"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const resetStatusForm = (e) => {
    setStatusEditButtonClicked(false);
    setStatusName("");
    setStatusDesc("");
    setStatusRemarks("");
    resetStatusFormErrors();
  };

  const resetCycleForm = (e) => {
    setLopCycleCreateButtonClicked(false);
    setLopCycleEditButtonClicked(false);
    setCycleName("");
    setCycleDesc("");
    setCycleRemarks("");
    resetCycleFormErrors();
  };

  const resetStatusFormErrors = (e) => {
    setErrorFields({
      statusName: false,
      statusDesc: false,
      statusRemarks: false,
    });
    const fields = ["statusName", "statusDesc", "statusRemarks"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const resetCycleFormErrors = (e) => {
    setErrorFields({
      cycleName: false,
      cycleDesc: false,
      cycleRemarks: false,
    });
    const fields = ["cycleName", "cycleDesc", "cycleRemarks"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const resetLeaveLimitForm = (e) => {
    setSpecialLeaveType("");
    setRoleForLeaveLimit("");
    setNewAllocation("");
    setLeaveLimitEditButtonClicked(false);
    resetLeaveLimitFormErrors();
  };

  const resetLeaveLimitFormErrors = (e) => {
    setErrorFields({
      limitLeaveType: false,
      limitRole: false,
      limitAllowed: false,
    });
    const fields = ["limitLeaveType", "limitRole", "limitAllowed"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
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
  }, [isLeaveTypeLoad]);

  useEffect(() => {
    const getAllRole = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-role`)
        .then((response) => {
          setRoleListForNegetiveLimit(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllRole();
  }, []);

  useEffect(() => {
    const getAllSpecialLeave = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/leave/get-all-special-leave`)
        .then((response) => {
          setSpecialLeaveList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllSpecialLeave();
  }, [isLeaveTypeLoad]);

  useEffect(() => {
    const getAllGeneralLeave = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/leave/get-all-general-leave`)
        .then((response) => {
          const filteredGeneralLeaveList = response.data.data.filter(
            (item) => item.id !== 4
          );
          setGeneralLeaveList(filteredGeneralLeaveList);
        })
        .catch((error) => console.log(error));
    };
    getAllGeneralLeave();
  }, [isLeaveTypeLoad]);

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

  const getSpecialLeaveOptionList = () => {
    let optionsSource = [];
    specialLeaveList.map((leave) =>
      optionsSource.push({
        key: leave.id,
        value: leave.leaveSubCategory,
        text: leave.leaveSubCategory,
      })
    );
    return optionsSource;
  };

  const getGeneralLeaveOptionList = () => {
    let optionsSource = [];
    generalLeaveList.map((leave) =>
      optionsSource.push({
        key: leave.id,
        value: leave.leaveSubCategory,
        text: leave.leaveSubCategory,
      })
    );
    return optionsSource;
  };
  //searchable dropdown option data

  //searchable dropdown handler
  const leaveCategoryHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, leaveCategoryForLeaveType: false });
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

  const handleLeaveType = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, leaveType: false });
      setLeaveType(e.target.value);
      const element = document.getElementById("leaveType");
      element.classList.remove("error-border");
    } else {
      setLeaveType("");
    }
  };

  const handleLeaveTypeDescription = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, leaveTypeDescription: false });
      setLeaveTypeDescription(e.target.value);
      const element = document.getElementById("leaveTypeDescription");
      element.classList.remove("error-border");
    } else {
      setLeaveTypeDescription("");
    }
  };

  const handleLeaveTypeRemarks = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, leaveSubCategoryRemarks: false });
      setLeaveSubCategoryRemarks(e.target.value);
      const element = document.getElementById("leaveSubCategoryRemarks");
      element.classList.remove("error-border");
    } else {
      setLeaveSubCategoryRemarks("");
    }
  };

  const leaveTypeLimitHandler = (e, data) => {
    if (data.value) {
      setLeaveTypeForNegetiveLimit(data.value);
    }
  };

  const roleHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, negativeLeaveRole: false });
      setRoleForNegetiveLimit(data.value);
      const element = document.getElementById("negativeLeaveRole");
      element.classList.remove("error-border");
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedRole(item);
        }
      });
    } else {
      setRoleForNegetiveLimit("");
    }
  };

  const negativeLeaveLimitHandler = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, negetiveLimit: false });
      setNegetiveLimit(e.target.value);
      const element = document.getElementById("negetiveLimit");
      element.classList.remove("error-border");
    } else {
      setNegetiveLimit(e.target.value);
    }
  };

  const roleLimitHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, limitRole: false });
      setRoleForLeaveLimit(data.value);
      const element = document.getElementById("limitRole");
      element.classList.remove("error-border");
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedRoleForLimit(item);
        }
      });
    } else {
      setRoleForLeaveLimit("");
    }
  };

  const handleLimitAllowed = (e) => {
    if (e.target.value) {
      setErrorFields({ ...errorFields, limitAllowed: false });
      setNewAllocation(e.target.value);
      const element = document.getElementById("limitAllowed");
      element.classList.remove("error-border");
    } else {
      setNewAllocation("");
    }
  };

  const leaveLimitHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, limitLeaveType: false });
      setSpecialLeaveType(data.value);
      const element = document.getElementById("limitLeaveType");
      element.classList.remove("error-border");
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedSpecialLeaveType(item);
        }
      });
    } else {
      setSpecialLeaveType("");
    }
  };

  const negetiveLeaveLimitHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, negativeLeaveType: false });
      setGeneralLeaveType(data.value);
      const element = document.getElementById("negativeLeaveType");
      element.classList.remove("error-border");
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedGeneralLeaveType(item);
        }
      });
    } else {
      setGeneralLeaveType("");
    }
  };
  //searchable dropdown handler

  //searchable dropdown edit data
  const setRoleForNeLimit = (e, result) => {
    const data = {
      value: result,
      options: getRoleOptionList(),
    };
    roleHandler(e, data);
    return data;
  };

  const setRoleForLimit = (e, result) => {
    const data = {
      value: result,
      options: getRoleOptionList(),
    };
    roleLimitHandler(e, data);
    return data;
  };

  const setLeaveTypeForLimit = (e, result) => {
    const data = {
      value: result,
      options: getSpecialLeaveOptionList(),
    };
    leaveLimitHandler(e, data);
    return data;
  };

  const setLeaveTypeForNeLimit = (e, result) => {
    const data = {
      value: result,
      options: getGeneralLeaveOptionList(),
    };
    negetiveLeaveLimitHandler(e, data);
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
      .post(
        `${
          END_POINT.ltsLeaveURL
        }/leave/delete-leave-category/${localStorage.getItem("empCode")}`,
        data
      )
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
        NotifyUser(appLables.generic.labels.error, error);
      });
    setIsLeaveCategoryLoad(!isLeaveCategoryLoad);
    setIsLeaveTypeLoad(!isLeaveTypeLoad);
  };

  const handleLopCycleDelete = async () => {
    const data = {
      id: lopCycleDeleteData.id,
      cycleName: lopCycleDeleteData.cycleName,
      description: lopCycleDeleteData.description,
    };
    await axios
      .post(
        `${END_POINT.ltsLeaveURL}/leave/delete-lop-cycle/${localStorage.getItem(
          "empCode"
        )}`,
        data
      )
      .then((response) => {
        if (response.data.data.message === "LOP cycle deleted successfully") {
          NotifyUser(
            appLables.generic.labels.success,
            response.data.data.message
          );
        } else {
          NotifyUser(appLables.generic.labels.error, response.data.message);
        }
      })
      .catch((error) => {
        NotifyUser(appLables.generic.labels.error, error);
      });
    setIsLopCycle(!isLopCycle);
  };

  const handleLeaveTypeDelete = async () => {
    const data = {
      id: leaveTypeDeleteData.id,
      leaveSubCategory: leaveTypeDeleteData.leaveCategory,
      leaveDescription: leaveTypeDeleteData.leaveCategoryDescription,
    };
    await axios
      .post(
        `${
          END_POINT.ltsLeaveURL
        }/leave/delete-leave-sub-category/${localStorage.getItem("empCode")}`,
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
        NotifyUser(appLables.generic.labels.error, error);
      });
    setIsLeaveTypeLoad(!isLeaveTypeLoad);
  };
  //Delete function

  return (
    <div>
      <Tabs
        defaultActiveKey="leaveCategory"
        id="fill-tab-example"
        className="mb-3 tabs"
        fill
      >
        <Tab eventKey="leaveCategory" title="Leave Category">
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
                          onChange={handleLeaveCategory}
                        />
                      </Col>
                    </Row>
                  </Col>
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
                          id="leaveCategoryRemarks"
                          name="leaveCategoryRemarks"
                          placeholder="Enter remarks"
                          value={leaveCategoryRemarks}
                          onChange={handleLeaveCategoryRemarks}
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
                          id="leaveCategoryDescription"
                          name="leaveCategoryDescription"
                          value={leaveCategoryDescription}
                          onChange={handleLeaveCategoryDescription}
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
        <Tab eventKey="leaveSubCategory" title="Leave Sub Category">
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
                          id="leaveCategoryForLeaveType"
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
                          id="leaveType"
                          placeholder="Enter leave sub category"
                          type="text"
                          name="leaveType"
                          value={leaveType}
                          onChange={handleLeaveType}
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
                          id="leaveTypeDescription"
                          name="leaveTypeDescription"
                          value={leaveTypeDescription}
                          onChange={handleLeaveTypeDescription}
                        ></textarea>
                      </Col>
                    </Row>
                  </Col>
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
                          id="leaveSubCategoryRemarks"
                          name="leaveSubCategoryRemarks"
                          placeholder="Enter remarks"
                          value={leaveSubCategoryRemarks}
                          onChange={handleLeaveTypeRemarks}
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
        <Tab eventKey="leaveLimit" title="Leave Limit">
          <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
            <Card.Header className=" cardHeader">
              <div className="cardHeading">
                {" "}
                {leaveLimitEditButtonClicked
                  ? "Edit Leave Limit"
                  : "Add Leave Limit"}
              </div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleLeaveLimit)}>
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
                          id="limitLeaveType"
                          name="specialLeaveType"
                          value={specialLeaveType}
                          options={getSpecialLeaveOptionList()}
                          onChange={leaveLimitHandler}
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
                          id="limitRole"
                          name="role"
                          value={roleForLeaveLimit}
                          options={getRoleOptionList()}
                          onChange={roleLimitHandler}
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
                          Limit Allowed:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="number"
                          id="limitAllowed"
                          placeholder="Enter leave limit"
                          name="limitAllowed"
                          value={newAllocation}
                          onChange={handleLimitAllowed}
                        ></input>
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {leaveLimitEditButtonClicked ? (
                      <>
                        <button
                          class="compoffApplyButton"
                          onClick={() => {
                            setLeaveLimitEditButtonClicked(true);
                          }}
                        >
                          Update
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetLeaveLimitForm();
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
                            setLeaveLimitCreateButtonClicked(true);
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
          <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
            <Card.Header className=" cardHeader">
              <div className="cardHeading">Leave Limit</div>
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
        <Tab eventKey="negativeLeave" title="Negative Leave">
          <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
            <Card.Header className=" cardHeader">
              <div className="cardHeading">
                {" "}
                {negativeLimitEditButtonClicked
                  ? "Edit Negative Leave Limit"
                  : "Add Negative Leave Limit"}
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
                          id="negativeLeaveType"
                          name="generalLeaveType"
                          value={generalLeaveType}
                          options={getGeneralLeaveOptionList()}
                          onChange={negetiveLeaveLimitHandler}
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
                          id="negativeLeaveRole"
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
                          Negative leave limit:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="number"
                          id="negetiveLimit"
                          placeholder="Enter negetive limit"
                          name="negetiveLimit"
                          value={negetiveLimit}
                          onChange={negativeLeaveLimitHandler}
                        ></input>
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {negativeLimitEditButtonClicked ? (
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
                            resetNegetiveLeaveLimitForm();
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
              <div className="cardHeading">Negative leave limit</div>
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
        <Tab eventKey="leaveStatus" title="Leave Status">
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
                          onChange={handleStatusName}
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
                          onChange={handleStatusDescription}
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
                          onChange={handleStatusRemarks}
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
        <Tab eventKey="lopCycle" title="LOP Cycle">
          <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
            <Card.Header className=" cardHeader">
              <div className="cardHeading">
                {" "}
                {lopCycleEditButtonClicked ? "Edit LOP Cycle" : "Add LOP Cycle"}
              </div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleLopCycle)}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Cycle name:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="cycleName"
                          name="cycleName"
                          placeholder="Enter cycle name"
                          value={cycleName}
                          onChange={handleLopCycleName}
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
                          id="cycleDesc"
                          name="cycleDesc"
                          placeholder="Enter cycle description"
                          value={cycleDesc}
                          onChange={handleLopCycleDescription}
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
                          id="cycleRemarks"
                          name="cycleRemarks"
                          placeholder="Enter remarks"
                          value={cycleRemarks}
                          onChange={handleLopCycleRemarks}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {lopCycleEditButtonClicked ? (
                      <>
                        <button
                          class="compoffApplyButton"
                          onClick={() => {
                            setLopCycleEditButtonClicked(true);
                          }}
                        >
                          Update
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetCycleForm();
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
                            setLopCycleCreateButtonClicked(true);
                          }}
                        >
                          Add
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetCycleForm();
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
              <div className="cardHeading">LOP Cycle</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 350}
                rows={lopCycleData}
                columns={lopCycleColumnDefs}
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
        show={lopCycleConfirmationModal}
        onHide={() => setLopCycleConfirmationModal(false)}
        centered
      >
        <ModalHeader>Delete LOP Cycle</ModalHeader>
        <ModalBody className="p-3">
          <text>Are you sure you want to delete this lop cycle?</text>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              handleLopCycleDelete();
              setLopCycleConfirmationModal(false);
            }}
          >
            Yes
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setLopCycleConfirmationModal(false)}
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
