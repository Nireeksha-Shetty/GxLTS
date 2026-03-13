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
import { apiGet } from "../Util/Api";
import * as XLSX from "xlsx";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notifications/NotifyUser";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import Spinner from "../Spinner/Spinner";

function ResourceLeaveStatus() {
  const [rowData, setRowData] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const { handleSubmit } = useForm({});
  const [employeeName, setEmployeeName] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [employeeNamesOptions, setEmployeeNamesOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorFields, setErrorFields] = useState({});
  const [load, setLoad] = useState(false);
  const [filterGetDetails, setFilterGetDetails] = useState(false);
  const [isFilterGetDetails, setIsFilterGetDetails] = useState(false);
  const gridRef = useRef(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [filterFlag, setFilterFlag] = useState(false);

  useEffect(() => {
    const getAllEmployeeNames = async () => {
      try {
        const response = await axios.get(
          `${END_POINT.ltsUserURL}/api/user/get-all-employee-names-with-empCodes`
        );
        console.log('Response from API:', response.data.data);
        setEmployeeNamesOptions(response.data.data);
      } catch (error) {
        console.log(error);
      }
    };
    getAllEmployeeNames();
  }, [load]);

  const getEmployeesCodeList = () => {
    let optionSource = [];
    employeeNamesOptions.map((employeeName, index) => {
      optionSource.push({
        // key: employeeName.empCode,
        key:index,
        value: employeeName.empCode,
        text: employeeName.empCode,
      });
    });
    return optionSource;
  };

  const getEmployeesOptionList = () => {
    let optionSource = [];
    employeeNamesOptions.map((employeeName, index) => {
      optionSource.push({
        //key: employeeName.employeeName,
        key: index,
        value: employeeName.employeeName,
        text: employeeName.employeeName,
      });
    });
    return optionSource;
  };

  const employeeCodeHanlder = (e, data) => {
    if (data.value) {
      setEmployeeCode(data.value);
    } else {
      setEmployeeCode("");
    }
  };

  const employeeNameHanlder = (e, data) => {
    if (data.value) {
      setEmployeeName(data.value);
    } else {
      setEmployeeName("");
    }
  };

  const validateForm = () => {
    let isValid = true;
    const errorFields = {};
    if (employeeName === "" && employeeCode === "") {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill either Employee Name or Employee Code"
      );
      isValid = false;
      errorFields.employeeName = true;
      errorFields.employeeCode = true;
    } else {
      errorFields.employeeName = false;
      errorFields.employeeCode = false;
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

  const findBalanceByType = (leaveBalances, leaveType) => {
    const balance = leaveBalances.find(
      (balance) => balance.leaveType === leaveType
    );
    return balance ? balance.balanceLeave : 0;
  };

  useEffect(() => {
    const getAllLeaveStatusOfEmployee = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(
          `${END_POINT.ltsLeaveURL}/leave/get-all-leave-balances`
        );
        const formattedData = response.data.data.map((item) => ({
          empCode: item.user.empCode,
          resourceName: `${item.user.firstName} ${item.user.lastName}`,
          dateOfJoining: item.user.joiningDate,
          earnedLeave: findBalanceByType(item.leaveBalances, "Earned Leave"),
          medicalLeave: findBalanceByType(item.leaveBalances, "Medical Leave"),
          casualLeave: findBalanceByType(item.leaveBalances, "Casual Leave"),
          compOff: findBalanceByType(item.leaveBalances, "Comp-Off"),
        }));
        console.log("Fetched Data:", formattedData);
        setRowData(formattedData);
      } catch (error) {
        console.error("API Error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    getAllLeaveStatusOfEmployee();
  }, [isLoad]);

  const CustomCellRenderer = ({ value }) => {
    const numericValue = Number(value);
    const formattedValue = isNaN(numericValue)
      ? value
      : numericValue >= 0
      ? `&nbsp;&nbsp;${numericValue}`
      : `${numericValue}`;

    return (
      <div
        style={{ textAlign: "center", marginRight: "35px" }}
        dangerouslySetInnerHTML={{ __html: formattedValue }}
      />
    );
  };

  const handleFilterDetails = async () => {
    if (validateForm()) {
      if (!employeeName && !employeeCode) {
        NotifyUser(
          appLables.generic.labels.error,
          "Please fill either Employee Name or Employee Code"
        );
        setErrorFields(true);
        const employeeNameDropdown = document.getElementById("employeeName");
        const EmployeeCodeDropdown = document.getElementById("employeeCode");
        if (employeeNameDropdown) {
          employeeNameDropdown.classList.add("error-border");
        }
        if (EmployeeCodeDropdown) {
          EmployeeCodeDropdown.classList.add("error-border");
        }
        return;
      }
      try {
        setIsLoading(true);
        const response = await axios.get(
          `${END_POINT.ltsLeaveURL}/leave/get-all-leave-balances`
        );    
        // if (response.data.data && response.data.data.length > 0) {
          console.log(response.data);
          setFilterFlag(true);
          const filteredData = response.data.data.filter((item) => {
            const matchEmployeeName = !employeeName || `${item.user.firstName} ${item.user.lastName}`.toLowerCase().includes(employeeName.toLowerCase());
            const matchEmployeeCode = !employeeCode || item.user.empCode.toString().includes(employeeCode.toString());         
            return matchEmployeeName && matchEmployeeCode;
          }); 
          const formattedData = filteredData.map((item) => ({
            empCode: item.user.empCode,
            resourceName: `${item.user.firstName} ${item.user.lastName}`,
            dateOfJoining: item.user.joiningDate,
            earnedLeave: findBalanceByType(item.leaveBalances, "Earned Leave"),
            medicalLeave: findBalanceByType(item.leaveBalances, "Medical Leave"),
            casualLeave: findBalanceByType(item.leaveBalances, "Casual Leave"),
            compOff: findBalanceByType(item.leaveBalances, "Comp-Off"),
          }));
          setRowData(formattedData);
        // } 
        if(formattedData.length <1){
          setRowData([]);
          NotifyUser(appLables.generic.labels.warn, "No matching records");
        }
      } catch (error) {
        console.log("Error:", error);
        NotifyUser(
          appLables.generic.labels.error,
          "An error occurred while fetching data"
        );
      } finally {
        setIsLoading(false);
        setErrorMessage("");
        setErrorFields(false);
        setFilterGetDetails(false);
        setIsFilterGetDetails(!isFilterGetDetails);
      }
    }
  };

  const resetForm = (e) => {
    setEmployeeCode("");
    setEmployeeName("");
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
    setErrorFields({
      employeeCode: false,
      employeeName: false,
    });
    const fields = ["employeeName", "employeeCode"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  //  const handleExportToExcel = () => {
  //     const columnKeys = ["empCode", "resourceName", "dateOfJoining", "earnedLeave", "casualLeave","medicalLeave","compOff"];
  //     if (gridRef.current.gridApi) {
  //       const rowData = [];
  //       gridRef.current.gridApi.forEachNode(node => {
  //         const row = {};
  //         columnKeys.forEach(colId => {
  //           const colDef = gridRef.current.gridApi.getColumnDef(colId);
  //           const headerName = colDef.headerName;
  //           row[headerName] = node.data[colDef.colId];
  //         });
  //         rowData.push(row);
  //       });
  //       const ws = XLSX.utils.json_to_sheet(rowData);
  //       const wb = XLSX.utils.book_new();
  //       XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  //       XLSX.writeFile(wb, 'resource-leave-status.xlsx');
  //     }
  //   };

  const handleExportToExcel = () => {
    const columnDefs = [
      { headerName: "Employee Code", field: "empCode" },
      { headerName: "Resource Name", field: "resourceName" },
      { headerName: "Date of Joining", field: "dateOfJoining" },
      { headerName: "Earned Leave", field: "earnedLeave" },
      { headerName: "Casual Leave", field: "casualLeave" },
      { headerName: "Medical Leave", field: "medicalLeave" },
      { headerName: "Comp-Off", field: "compOff" },
    ];

    if (gridRef.current.gridApi) {
      const rowData = [];
      gridRef.current.gridApi.forEachNode((node) => {
        const row = {};
        columnDefs.forEach((colDef) => {
          const headerName = colDef.headerName;
          row[headerName] = node.data[colDef.field];
        });
        rowData.push(row);
      });

      const ws = XLSX.utils.json_to_sheet(rowData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      XLSX.writeFile(wb, "resource-leave-status.xlsx");
    }
  };

  const columnDefs = [
    {
      headerName: appLables.generic.labels.empCode,
      field: "empCode",
      colId: "empCode",
    },
    {
      headerName: appLables.generic.labels.resourceName,
      field: "resourceName",
      colId: "resourceName",
    },
    {
      headerName: appLables.generic.labels.dateOfJoining,
      field: "dateOfJoining",
      colId: "dateOfJoining",
    },
    {
      headerName: appLables.generic.labels.earnedLeave,
      field: "earnedLeave",
      colId: "earnedLeave",
      cellRenderer: CustomCellRenderer,
    },
    {
      headerName: appLables.generic.labels.casualLeave,
      field: "casualLeave",
      colId: "casualLeave",
      cellRenderer: CustomCellRenderer,
    },
    {
      headerName: appLables.generic.labels.medicalLeave,
      field: "medicalLeave",
      colId: "medicalLeave",
      cellRenderer: CustomCellRenderer,
    },
    {
      headerName: appLables.generic.labels.compOff,
      field: "compOff",
      colId: "compOff",
      cellRenderer: CustomCellRenderer,
    },
  ];


  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.employeeLeaveStatus.headings.employeeLeaveStatus}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(handleFilterDetails)} noValidate>
              <div className="registerCompOffFormContainer">
                <div className="registerCompOffFormContent">
                  <Row className="mb-3">
                    <Col md={4}>
                      <div
                        className="search-container"
                        style={{ paddingRight: "40px" }}
                      >
                        <Row>
                          <Col md={5}>
                            <label>{appLables.generic.labels.empName}:</label>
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
                    <Col md={4}>
                      <div
                        className="search-container"
                        style={{ paddingLeft: "40px" }}
                      >
                        <Row>
                          <Col md={5}>
                            <label>{appLables.generic.labels.empCode}:</label>
                          </Col>
                          <Col md={7}>
                            <SearchableDropDown
                              name="employeeCode"
                              id="employeeCode"
                              value={employeeCode}
                              options={getEmployeesCodeList()}
                              onChange={employeeCodeHanlder}
                            />
                          </Col>
                        </Row>
                      </div>
                    </Col>
                  </Row>
                  <Row className="mb-2" style={{ textAlign: "right" }}>
                    <Col>
                      <div className="registerCompOffButton">
                        <button class="getDetailsButton" type="submit">
                          {appLables.generic.buttons.getDetails}
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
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
              <div className="compOffRegisteredTable">
                <Card className="mb-2">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">
                      {
                        appLables.employeeLeaveStatus.headings
                          .employeeLeaveStatus
                      }
                      <button
                        class="exportToExcelButton"
                        style={{ float: "right", marginTop: "0px" }}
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
              </div>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
      <Spinner loading={isLoading} />
    </div>
  );
}
export default ResourceLeaveStatus;
