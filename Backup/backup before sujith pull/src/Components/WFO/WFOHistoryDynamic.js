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
import { apiGet } from "../Util/Api";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import NotifyUser from "../Notifications/NotifyUser";
import { useForm } from "react-hook-form";
import CommonDynamicComp from "../CommonComponents/CommonDynamicComp";

function WFOHistoryDynamic() {
  const [rowData, setRowData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fromDate, setFromDate] = useState();
  const [toDate, setToDate] = useState();
  const [fromDateDisplay, setFromDateDisplay] = useState("");
  const [toDateDisplay, setToDateDisplay] = useState("");
  const [errorFields, setErrorFields] = useState({});
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
    useState(true);
  const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);
  const [isLoad, setIsLoad] = useState(false);

  const [header, setHeader] = useState(
    appLables.wfoHistory.headings.wfoHistory
  );
  const [formData, setFormData] = useState({});
  const [dataObject, setDataObject] = useState([]);
  const [dataConfig, setDataConfig] = useState([]);
  const [reload, setReload] = useState(true);

  const columnDefs = [
    { headerName: appLables.applyWfo.tableHeader.fromDate, field: "fromDate" },
    { headerName: appLables.applyWfo.tableHeader.toDate, field: "toDate" },
    {
      headerName: appLables.applyWfo.tableHeader.location,
      field: "officeCityName",
    },
    {
      headerName: appLables.applyWfo.tableHeader.office,
      field: "officeBuildingName",
    },
    {
      headerName: appLables.generic.labels.status,
      field: "wfoStatus",
    },
    {
      headerName: "View Approvers",
      cellRenderer: (params) => {
        return (
          <div
            style={{ display: "grid", placeItems: "center", height: "100%" }}
          >
            <i
              class="fa fa-info-circle"
              style={{ cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                getWFOStatus(params.data.id);
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const getWFOStatus = async (id) => {
    setIsLoading(true);
    await apiGet(
      `${END_POINT.ltsWFOURL}/api/work-from-office/get-work-from-office-status-with-approver/${id}`
    )
      .then((response) => {
        setStatusDetails(response.data);
        setIsLoading(false);
      })
      .catch((error) => console.log(error));
    setIsLoading(false);
  };

  useEffect(() => {
    setIsLoading(true);
    const getAllWFORequests = async () => {
      try {
        const response = await apiGet(
          `${
            END_POINT.ltsWFOURL
          }/api/work-from-office/get-work-from-office-history/${localStorage.getItem(
            "empCode"
          )}`
        );
        if (response.data != null) {
          setRowData(response.data);
        }
      } catch (error) {
        console.error(error);
      }
      setIsLoading(false);
    };
    getAllWFORequests();
  }, [isLoad]);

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

  const getFilteredWFOHistoryDetails = async () => {
    if (validateSubmitFormDynamic()) {
      const data = {
        fromDate: fromDate,
        toDate: toDate,
      };
      try {
        const response = await axios.post(
          `${
            END_POINT.ltsWFOURL
          }/api/work-from-office/get-filtered-work-from-office/${localStorage.getItem(
            "empCode"
          )}`,
          data
        );
        if (response.data.data && response.data.data.length > 0) {
          setRowData(response.data.data);
          setIsLoading(false);
        } else {
          NotifyUser(appLables.generic.labels.warn, "No matching records");
          setRowData([]);
        }
      } catch (error) {
        console.log(error);
      }

      setIsLoading(false);
    }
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

    if (isValid && fromDateDisplay) {
      if (toDateDisplay && fromDateDisplay > toDateDisplay) {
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
    setFromDate("");
    setToDate("");
    setFromDateDisplay("");
    setToDateDisplay("");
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

  useEffect(() => {
    const dataConfiguration = {
      fromDateDisplay: {
        required: true,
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
  }, [fromDateDisplay, toDateDisplay]);

  useEffect(() => {
    const getScreenComponentDetails = async () => {
      const data = {
        id: null,
        fkScreenId: 7,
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

  useEffect(() => {
    getDefaultFormData();
  }, []);

  return (
    <div>
      <CommonDynamicComp
        screenType={"historyScreen"}
        header={header}
        dataObject={dataObject}
        dataConfig={dataConfig}
        formData={formData}
        setFormData={setFormData}
        submitHandler={getFilteredWFOHistoryDetails}
        resetForm={resetForm}
        reload={reload}
      ></CommonDynamicComp>
      <hr className="horizontalLine" />
      <div className="applyLeaveTable">
        <Card className="mt-3 me-2 mb-2">
          <Card.Header className="cardHeader">
            <div className="cardHeading">
              {appLables.wfoHistory.headings.wfoHistory}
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
      <Spinner loading={isLoading} />
    </div>
  );
}

export default WFOHistoryDynamic;
