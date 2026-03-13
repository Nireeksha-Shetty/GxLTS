import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  Col,
  Form,
  Row,
  Modal,
  ModalBody,
  ModalHeader,
  Table,
} from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { appLables } from "../../LabelConfig";
import END_POINT from "../../END_POINT";
import * as XLSX from "xlsx";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notifications/NotifyUser";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import Spinner from "../Spinner/Spinner";

function ResourceLeaveHistoryDetails() {
  const [rowData, setRowData] = useState([]);
  const { handleSubmit } = useForm({});
  const [employeeName, setEmployeeName] = useState("");
  const [employeeNamesOptions, setEmployeeNamesOptions] = useState([]);
  const [errorFields, setErrorFields] = useState({});
  const [load, setLoad] = useState(false);
  const [isLoad, setIsLoad] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const gridRef = useRef(null);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.resourceName,
      field: "employeeName",
      colId: "resourceName",
    },
    {
      headerName: appLables.resourceLeaveHistoryDetails.tableHeader.empId,
      field: "empCode",
      colId: "empId",
    },
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveSubCategory",
      colId: "leaveSubCategory",
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      colId: "fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
      colId: "toDate",
    },
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",
      colId: "noOfDays",
    },
    {
      headerName: appLables.generic.labels.leaveStatus,
      field: "leaveStatus",
      colId: "leaveStatus",
    },
    {
      headerName: appLables.resourceLeaveHistoryDetails.tableHeader.createdDate,
      field: "appliedDate",
      colId: "createdDate",
    },
    {
      headerName: appLables.generic.labels.managerName,
      field: "approverName",
      colId: "managerName",
    },
    {
      headerName: appLables.generic.labels.leaveDesc,
      field: "leaveDesc",
      colId: "leaveDesc",
    },
    {
      headerName: appLables.resourceLeaveHistoryDetails.tableHeader.comments,
      field: "approverComment",
      colId: "comments",
    },
  ];

  useEffect(() => {
    const getAllEmployeeNames = async () => {
      await axios
        .get(
          `${END_POINT.ltsUserURL}/api/user/get-all-employee-names-with-empCodes`
        )
        .then((response) => {
          setEmployeeNamesOptions(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllEmployeeNames();
  }, [load]);

  const getEmployeesOptionList = () => {
    let optionSource = [];
    employeeNamesOptions.map((employeeName) => {
      optionSource.push({
        key: employeeName.empCode,
        // key:index,
        value: employeeName.empCode,
        text: `${employeeName.empCode}-${employeeName.employeeName}`,
      });
    });
    return optionSource;
  };

  const employeeNameHanlder = (e, data) => {
    if (data.value) {
      setEmployeeName(data.value);
    } else {
      setEmployeeName("");
    }
  };

  const resetForm = (e) => {
    setEmployeeName("");
    resetFormErrors();
  };
  const resetFormErrors = (e) => {
    setErrorFields({
      employeeName: false,
    });
    const fields = ["employeeName"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };
  const handleExportToExcel = () => {
    const columnKeys = [
      "employeeName",
      "empCode",
      "leaveSubCategory",
      "fromDate",
      "toDate",
      "noOfDays",
      "leaveStatus",
      "appliedDate",
      "approverName",
      "leaveDesc",
      "approverComment",
    ];
  
    if (gridRef.current.gridApi) {
      const rowData = [];
      gridRef.current.gridApi.forEachNode((node) => {
        const row = {};
        columnKeys.forEach((colKey) => {
          row[colKey] = node.data[colKey];
        });
        rowData.push(row);
      });
  
      const ws = XLSX.utils.json_to_sheet(rowData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      XLSX.writeFile(wb, "resource-leave-history-details.xlsx");
    }
  };
  
  
  const validateForm = () => {
    let isValid = true;
    const errorFields = {};
    if (employeeName === "") {
      NotifyUser(appLables.generic.labels.error, "Please select Employee Name");
      isValid = false;
      errorFields.employeeName = true;
    } else {
      errorFields.employeeName = false;
    }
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

  const handleFilterDetails = async () => {
    if (validateForm()) {
      if (!employeeName) {
        NotifyUser(
          appLables.generic.labels.error,
          "Please select Employee Name"
        );
        setErrorFields(true);
        const employeeNameDropdown = document.getElementById("employeeName");
        if (employeeNameDropdown) {
          employeeNameDropdown.classList.add("error-border");
        }
        return;
      }
      try {
        setIsLoading(true);
        const employeeResponse = await axios.get(
          `${END_POINT.ltsUserURL}/api/user/get-all-employee-names-with-empCodes`
        );
        const leaveResponse = await axios.get(
          `${END_POINT.ltsLeaveURL}/leave/get-all-leave-of-user/${employeeName}`
        );

        const employeeData = employeeResponse.data.data;
        const leaveData = leaveResponse.data.data;
        const employeeMap = new Map(
          employeeData.map((emp) => [emp.empCode, emp])
        );
        const selectedEmployeeDetails = employeeMap.get(employeeName);
        const leaveDataWithEmployeeDetails = leaveData.map((leave) => {
          return {
            ...leave,
            employeeName: selectedEmployeeDetails
              ? selectedEmployeeDetails.employeeName
              : "",
            empCode: selectedEmployeeDetails
              ? selectedEmployeeDetails.empCode
              : "",
          };
        });
        if (leaveDataWithEmployeeDetails.length > 0) {
          setRowData(leaveDataWithEmployeeDetails);
          setIsLoading(false);
          setIsLoad(true);
        } else {
          setRowData([]);
          setIsLoad(true);
          NotifyUser(appLables.generic.labels.warn, "No leave records found");
        }
      } catch (error) {
        console.error("Error:", error);
        NotifyUser(
          appLables.generic.labels.error,
          "An error occurred while fetching data. Please check the console for more details."
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {
              appLables.resourceLeaveHistoryDetails.headings
                .resourceLeaveHistoryDetails
            }
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(handleFilterDetails)} noValidate>
              <div className="registerCompOffFormContainer">
                <div className="registerCompOffFormContent">
                  <Row className="mb-3" style={{ marginLeft: "10px" }}>
                    <Col md={5}>
                      <div
                        className="search-container"
                        style={{ paddingRight: "40px" }}
                      >
                        <Row>
                          <Col md={5}>
                            <label>
                              {appLables.generic.labels.empName}:
                              <span className="classification_star">*</span>
                            </label>
                          </Col>
                          <Col md={7}>
                            <SearchableDropDown
                              name="employeeName"
                              id="employeeName"
                              value={employeeName}
                              options={getEmployeesOptionList()}
                              onChange={employeeNameHanlder}
                            />
                          </Col>
                        </Row>
                      </div>
                    </Col>
                    <Col>
                      <div
                        className="registerCompOffButton"
                        style={{ textAlign: "right" }}
                      >
                        <button className="getDetailsButton" type="submit">
                          {appLables.generic.buttons.getDetails}
                        </button>
                        &emsp;
                        <button
                          className="compoffResetButton "
                          type="reset"
                          onClick={() => {
                            resetForm();
                          }}
                        >
                          {appLables.generic.buttons.reset}
                        </button>
                        &emsp;
                      </div>
                    </Col>
                  </Row>
                </div>
              </div>
              <hr className="horizontalLine" />
              {isLoad && (
                <div className="compOffRegisteredTable">
                  <Card className="mb-2">
                    <Card.Header className="cardHeader">
                      <div className="cardHeading">
                        {
                          appLables.resourceLeaveHistoryDetails.headings
                            .resourceLeaveHistoryDetails
                        }
                        <button
                          className="exportToExcelButton"
                          style={{
                            float: "right",
                            marginTop: "0px",
                          }}
                          type="button"
                          onClick={handleExportToExcel}
                        >
                          {appLables.generic.buttons.exportToExcel}
                        </button>
                      </div>
                    </Card.Header>
                    <Card.Body>
                      <AgGrid
                        ref={gridRef}
                        height={247}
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
                  <Spinner loading={isLoading} />
                </div>
              )}
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
    </div>
  );
}
export default ResourceLeaveHistoryDetails;
