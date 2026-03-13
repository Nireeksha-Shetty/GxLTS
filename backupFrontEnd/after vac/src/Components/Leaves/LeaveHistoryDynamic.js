import React, { useEffect, useState } from "react";
import END_POINT from "../../END_POINT";
import {
  Card,
  Modal,
  ModalBody,
  ModalHeader,
  Table,
} from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import NotifyUser from "../Notifications/NotifyUser";
import { useForm } from "react-hook-form";
import CommonDynamicComp from "../CommonComponents/CommonDynamicComp";

function LeaveHistoryDynamic() {
  const [rowData, setRowData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [leaveTypeList, setLeaveTypeList] = useState([]);
  const [leaveSubCategory, setLeaveSubCategory] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [errorFields, setErrorFields] = useState({});
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [descriptionDetailsModal, setDescriptionDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [descriptionDetails, setDescriptionDetails] = useState("");
  const [heading, setHeading] = useState("");
  const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
    useState(true);
  const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);
  const [isLoad, setIsLoad] = useState(false);

  const [header, setHeader] = useState(
    appLables.leavesHistory.headings.leavesHistory
  );
  const [formData, setFormData] = useState({});
  const [dataObject, setDataObject] = useState([]);
  const [dataConfig, setDataConfig] = useState([]);
  const [reload, setReload] = useState(true);


  const columnDefs = [
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveSubCategory",
      tooltipField: "leaveType.leaveSubCategory",
    },
    {
      headerName: appLables.applyLeaves.labels.appliedDate,
      field: "appliedDate",
      tooltipField: "appliedDate",
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      tooltipField: "fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
      tooltipField: "toDate",
    },
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",
      tooltipField: "noOfDays",
    },

    {
      headerName: appLables.generic.labels.empComment,
      cellRenderer: (params) => {
        const empComment =
          params.data.leaveStatusFlux && params.data.leaveStatusFlux.length > 0
            ? params.data.leaveStatusFlux[0].userComment
            : null;

        const displayEmpComment =
          empComment && empComment.length > 10
            ? `${empComment.substring(0, 10)}...`
            : empComment;

        const empCommentDetailsModal = () => {
          if (empComment && empComment.length > 10) {
            setDescriptionDetails(empComment);
            setHeading("Employee Comment");
            setDescriptionDetailsModal(true);
          }
        };

        const handleEmpCommentClick = () => {
          empCommentDetailsModal();
        };

        return (
          <div>
            <div onClick={handleEmpCommentClick} style={{ cursor: "pointer" }}>
              {displayEmpComment}
            </div>
          </div>
        );
      },
    },
    {
      headerName: appLables.generic.labels.leaveDesc,
      cellRenderer: (params) => {
        const leaveDesc = params.data.leaveDesc;
        const displayDescription =
          leaveDesc && leaveDesc.length > 10
            ? `${leaveDesc.substring(0, 10)}...`
            : leaveDesc;

        const descriptionDetailsModal = () => {
          if (leaveDesc && leaveDesc.length > 10) {
            setDescriptionDetails(leaveDesc);
            setDescriptionDetailsModal(true);
            setHeading("Description");
          }
        };

        const handleClick = () => {
          descriptionDetailsModal();
        };

        return (
          <div>
            <div onClick={handleClick} style={{ cursor: "pointer" }}>
              {displayDescription}
            </div>
          </div>
        );
      },
    },
    {
      headerName: appLables.generic.labels.status,
      field: "leaveStatus",
      tooltipField: "leaveStatus",
    },
    {
      headerName: "View Approvers",
      cellRenderer: (params) => {
        return (
          <div 
          >
            <i
              class="fa fa-info-circle"
              style={{ cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                getLeaveStatus(params.data.id)
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-all-leave-of-user-with-approver-details/${localStorage.getItem(
            "empCode"
          )}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((response) => {
          setRowData(response.data.data);
          setIsLoading(false);
        })
        .catch((error) => console.log(error));
    };
    setIsLoading(false);
    getAllLeaveOfEmployee();
  }, [isLoad]);

  useEffect(() => {
    const getLeaveTypeOptionList = async (categoryId) => {
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-sub-category`)
        .then((response) => {
          setLeaveTypeList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getLeaveTypeOptionList();
  }, []);

  const getLeaveStatus = async (id) => {
    setIsLoading(true);
    await axios
      .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-status-by-leave-id/${id}`)
      .then((response) => {
        setStatusDetails(response.data.data);
        setIsLoading(false);
      })
      .catch((error) => console.log(error));
      setIsLoading(false);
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

  const leaveTypeHandler = (e, data) => {
    if (data.value || data.value === "") {
      dataObject.forEach((item) => {
        setErrorFields({ ...errorFields, [item.compDesc]: false });
        const element = document.getElementById(item.compDesc);
        if (element) {
          element.classList.remove("error-border");
        }
      });
      setLeaveSubCategory(data.value);
      setFormData((prevFormData) => ({
        ...prevFormData,
        leaveSubCategory: data.value,
      }));
    } else {
      setLeaveSubCategory("");
    }
  };

  const handleFromDateChange = (date) => {
    if (date || date === "") {
      dataObject.forEach((item) => {
        setErrorFields({ ...errorFields, [item.compDesc]: false });
        const element = document.getElementById(item.compDesc);
        if (element) {
          element.classList.remove("error-border");
        }
      });
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0"); // Adding 1 because months are zero-indexed
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setFormData((prevFormData) => ({
        ...prevFormData,
        fromDateDisplay: date,
      }));
      setFromDateDisplay(date);
      setFromDate(formattedDate);
      setShowCalendarIconFromDate(false);
    } else {
      setFromDate("");
      setFormData((prevFormData) => ({
        ...prevFormData,
        fromDateDisplay: "",
      }));
    }
    setShowCalendarIconFromDate(true);
  };

  const handleToDateChange = (date) => {
    if (date || date === "") {
      dataObject.forEach((item) => {
        setErrorFields({ ...errorFields, [item.compDesc]: false });
        const element = document.getElementById(item.compDesc);
        if (element) {
          element.classList.remove("error-border");
        }
      });
      const inputDate = new Date(date);
      const year = inputDate.getFullYear();
      const month = String(inputDate.getMonth() + 1).padStart(2, "0"); // Adding 1 because months are zero-indexed
      const day = String(inputDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;
      setFormData((prevFormData) => ({
        ...prevFormData,
        toDateDisplay: date,
      }));
      setToDateDisplay(date);
      setToDate(formattedDate);
      setShowCalendarIconToDate(false);
    } else {
      setToDate("");
      setFormData((prevFormData) => ({
        ...prevFormData,
        toDateDisplay: "",
      }));
    }
    setShowCalendarIconToDate(true);
  };

  const validateSubmitFormDynamic = () => {
    let isValid = true;
    let errorFields = {};
    let removeError = false;

    dataObject.forEach((field) => {
      const fieldValue = field.compDesc;

      if (formData[fieldValue] === "" || formData[fieldValue] === undefined) {
        isValid = false;
        setErrorFields({ ...errorFields, [fieldValue]: true });
        const element = document.getElementById(fieldValue);
        if (element) {
          element.classList.add("error-border");
        }
      }
    });

    if (
      dataObject.some(
        (field) =>
          formData[field.compDesc] !== "" &&
          formData[field.compDesc] !== undefined
      )
    ) {
      const fieldWithValues = dataObject.filter(
        (field) =>
          formData[field.compDesc] !== "" &&
          formData[field.compDesc] !== undefined
      );

      fieldWithValues.forEach((field) => {
        if (
          formData[field.compDesc] !== undefined &&
          formData[field.compDesc] !== ""
        ) {
          isValid = true;
          removeError = true;
        } else isValid = false;
      });
    }

    if (removeError) {
      dataObject.map((field) => {
        setErrorFields({ ...errorFields, [field.compDesc]: true });
        const element = document.getElementById(field.compDesc);
        if (element) {
          element.classList.remove("error-border");
        }
      });
    }

    if (!isValid) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill at least one field"
      );
    }

    if (isValid && fromDate && toDate) {
      if (fromDateDisplay > toDateDisplay) {
        setErrorFields({ ...errorFields, toDateDisplay: false });
        const element = document.getElementById("toDateDisplay");
        if (element) {
          element.classList.add("error-border");
        }
        NotifyUser(
          appLables.generic.labels.error,
          "ToDate should be greater than or equal to FromDate"
        );
        isValid = false;
      }
    }
    return isValid;
  };

  const resetForm = (e) => {
    setIsLoad(!isLoad);
    setLeaveSubCategory("");
    setFromDateDisplay("");
    setToDateDisplay("");
    setFromDate("");
    setToDate("");
    resetFormDynamic();
    getDefaultFormData();
  };

  const resetFormDynamic = () => {
    dataObject.map((item) => {
      if (item.enabled) {
        setErrorFields({ ...errorFields, [item.compDesc]: false });
        const element = document.getElementById(item.compDesc);
        if (element) {
          element.classList.remove("error-border");
        }
      }
    });
  };

  const getFilteredLeaveHistoryDetails = async () => {
    if (validateSubmitFormDynamic()) {
      setIsLoading(true);
      const data = {
        leaveId: leaveSubCategory,
        fromDate: fromDate,
        toDate: toDate,
      };
      try {
        const response = await axios.post(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-filtered-leave-of-user/${localStorage.getItem(
            "empCode"
          )}`,
          data
        );
        if (response.data.data && response.data.data.length > 0) {
          setRowData(response.data.data);
          setIsLoading(false);
        } else {
          NotifyUser(appLables.generic.labels.warn, "No matching leaves");
          setRowData([]);
        }
      } catch (error) {
        console.log(error);
      }
    }
    setIsLoading(false);
  };

  useEffect(() => {
    if (fromDateDisplay === "") {
      setShowCalendarIconFromDate(true);
    }
    if (toDateDisplay === "") {
      setShowCalendarIconToDate(true);
    }
  }, [fromDateDisplay, toDateDisplay]);

  useEffect(() => {
    const dataConfiguration = {
      leaveSubCategory: {
        options: getLeaveTypeOptionList(),
        onChangeHandler: leaveTypeHandler,
      },
      fromDateDisplay: {
        onChangeHandler: handleFromDateChange,
        selected: fromDateDisplay,
        showCalendarIcon: showCalendarIconFromDate,
      },
      toDateDisplay: {
        onChangeHandler: handleToDateChange,
        selected: toDateDisplay,
        showCalendarIcon: showCalendarIconToDate,
      },
    };
    setDataConfig(dataConfiguration);
  }, [leaveTypeList, fromDateDisplay, toDateDisplay]);

  useEffect(() => {
    const getScreenComponentDetails = async () => {
      const data = {
        id: null,
        fkScreenId: 5,
        compLabel: null,
        compType: null,
        compDesc: null,
        orderNo: null,
        isEnabled: null,
      };

      await axios
        .post(
          `${END_POINT.ltsConfigURL}/screen-component-config/get-screen-componentsByName`,
          data
        )
        .then((response) => {
          const Data = [];
          response.data[0].data?.map((item) => {
            Data.push(item);
          });
          let filteredData = Data.filter((item) => item.enabled === true);
          setDataObject(filteredData);
        })
        .catch((error) => console.log(error));
    };
    getScreenComponentDetails();
  }, []);

  const getDefaultFormData = () => {
    let data = {};
    dataObject.map((item) => {
      data = {
        ...data,
        [item.compDesc]: item.compType !== "MultiSelectDropDown" ? "" : [],
      };
    });
    setFormData(data);
  };

  return (
    <div>
      <CommonDynamicComp
        screenType={"historyScreen"}
        header={header}
        dataObject={dataObject}
        dataConfig={dataConfig}
        formData={formData}
        setFormData={setFormData}
        submitHandler={getFilteredLeaveHistoryDetails}
        resetForm={resetForm}
        reload={reload}
      ></CommonDynamicComp>
      <hr className="horizontalLine" />
      <div className="applyLeaveTable">
        <Card className="mt-3 me-2 mb-2">
          <Card.Header className="cardHeader">
            <div className="cardHeading">
              {appLables.leavesHistory.headings.leavesHistory}
            </div>
          </Card.Header>
          <Card.Body>
            <AgGrid
              height={window.innerHeight - 350}
              rows={rowData}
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
            />
          </Card.Body>
        </Card>
      </div>
      <Modal
        className="approverDetailsModal"
        show={statusDetailsModal}
        onHide={() => {
          setStatusDetailsModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Approver Details</ModalHeader>
        <ModalBody className="p-3">
          {statusDetails.length !== 0 ? (
            <Table className="mt-2" striped bordered>
              <tbody>
                <tr>
                  <th>Approver Name</th>
                  <th>Status</th>
                  <th>Approver Level</th>
                  <th>Approved Date</th>
                  <th>Approver Comment</th>
                </tr>
                {statusDetails.map((item) => (
                  <tr>
                    <td>{item.approverName}</td>
                    <td>{item.status}</td>
                    <td>Level {item.approverLevel}</td>
                    <td>{item.modifiedDate}</td>
                    <td>
                      {" "}
                      <p
                        style={{
                          maxHeight: "6rem",
                          overflowY: "auto",
                          whiteSpace: "pre-wrap",
                          wordWrap: "break-word",
                        }}
                      >
                        {item.approverComment}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <text>No approver assigned!</text>
          )}
        </ModalBody>
      </Modal>
      <Modal
        show={descriptionDetailsModal}
        onHide={() => {
          setDescriptionDetailsModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>{heading}</ModalHeader>
        <ModalBody
          style={{ height: "100px", overflowY: "auto", marginBottom: "18px" }}
        >
          <span>{descriptionDetails}</span>
        </ModalBody>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default LeaveHistoryDynamic;
