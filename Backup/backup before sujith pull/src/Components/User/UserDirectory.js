import React, { useEffect, useState, useRef } from "react";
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
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import NotifyUser from "../Notifications/NotifyUser";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import { useForm } from "react-hook-form";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import * as XLSX from "xlsx";

function UserDirectory() {
  const [rowDef, setRowDef] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [errorBorder, setErrorBorder] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [load, setLoad] = useState(false);
  const { handleSubmit } = useForm({});
  const gridRef = useRef(null);
  const [filterEmployeeName, setFilterEmployeeName] = useState();
  const [filterManagerName, setFilterManagerName] = useState();
  const [employeeNamesOptions, setEmployeeNamesOptions] = useState([]);
  const [managerNamesOptions, setManagerNamesOptions] = useState([]);
  const [multiselectRole, setMultiSelectRole] = useState([]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [filterFlag, setFilterFlag] = useState(false);
  const [filteredRowData, setFilteredRowData] = useState([]);
  const [filterGetDetails, setFilterGetDetails] = useState(false);
  const [isFilterGetDetails, setIsFilterGetDetails] = useState(false);
  const [employeeNameError, setEmployeeNameError] = useState(false);
  const [managerNameError, setManagerNameError] = useState(false);

  const columnDef = [
    {
      headerName: "Employee Code",
      field: "empCode",
      colId: "empCode",
    },
    {
      headerName: "Employee Name",
      field: "employeeName",
      colId: "employeeName",
    },
    {
      headerName: "Email ID",
      field: "email",
      colId: "email",
    },
    {
      headerName: "Contact Number",
      field: "contactNo",
      colId: "contactNo",
    },
    {
      headerName: "Manager Name",
      field: "approverName",
      colId: "approverName",
    },
    {
      headerName: "Office Location",
      field: "employeeCity",
      colId: "employeeCity",
    },
  ];

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(
          `${END_POINT.ltsUserURL}/api/user/get-all-users`
        );
        const data = response.data;
        console.log(data, "response");

        const formattedData = data.data.map((user) => {
          console.log("Processing user:", user);
          return {
            employeeName: user.employeeName,
            email: user.email,
            employeeCity: user.employeeCity,
            contactNo: user.contactNo,
            approverName: user.approverName,
            empCode: user.empCode,
          };
        });
        console.log(formattedData, "formattedData");
        setRowDef(formattedData);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const validateForm = () => {
    let isValid = true;
    const errorFields = {};
    if (filterEmployeeName === "" && filterManagerName === "") {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill either Employee Name or Manager Name"
      );
      isValid = false;
      errorFields.employeeName=true;
      errorFields.approverName=true;
    } else {
      errorFields.employeeName=false;
      errorFields.approverName=false;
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
      // Check if the mandatory field is filled
      if (!filterEmployeeName && !filterManagerName) {
        // Display error message and apply style to indicate the error
        NotifyUser(
          appLables.generic.labels.error,
          "Please fill either Employee Name or Manager Name"
        );
        setErrorFields(true);
        // You can also apply a style to indicate the error, for example:
        const employeeNameDropdown = document.getElementById("employeeName");
        const managerNameDropdown = document.getElementById("approverName");
        if (employeeNameDropdown) {
          employeeNameDropdown.classList.add("error-border");
        }
        if (managerNameDropdown) {
          managerNameDropdown.classList.add("error-border");
        }
        return;
      }

      let roleIdList = multiselectRole.map((item) => item.label);
      const data = {
        employeeName: filterEmployeeName,
        approverName: filterManagerName,
        userRoles: roleIdList.map((roleName) => ({ roleName })),
      };
      console.log(data, "hello");
      try {
        setIsLoading(true);
        const response = await axios.post(
          `${END_POINT.ltsUserURL}/api/user/filter-by-name`,
          data
        );
        if (response.data.statusCode === 200) {
          console.log(response.data.data);
          setFilterFlag(true);
          let filteredData = response.data.data.map((item) => ({
            firstName: item.firstName,
            lastName: item.lastName,
            employeeName: item.firstName + " " + item.lastName,
            empCode: item.empCode,
            email: item.email,
            contactNo: item.contactNo,
            approverName: item.approverName,
            employeeCity: item.employeeCity,
          }));
          console.log(filteredData, "filteredData");
          if (filteredData.length === 0) {
            NotifyUser(appLables.generic.labels.warn, "No matching records");
          }
          setFilteredRowData(filteredData);
          setIsLoading(false);
        } else {
          NotifyUser(
            appLables.generic.labels.warn,
            response.data.message || "No matching data"
          );
          resetForm();
        }
      } catch (error) {
        console.log("Error:", error);
      } finally {
        setIsLoading(false);
        // Reset the error state and update other states as needed
        setErrorMessage("");
        setErrorFields(false);
        setFilterGetDetails(false);
        setIsFilterGetDetails(!isFilterGetDetails);
      }
    }
  };

  const resetForm = (e) => {
    setFilterEmployeeName("");
    setFilterManagerName("");
    setFilterFlag(false);
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
    setErrorFields({
      employeeName: false,
      approverName: false,
    });
    const fields = ["employeeName", "approverName"];
    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const handleExportToExcel = () => {
    const columnKeys = [
      "empCode",
      "employeeName",
      "email",
      "contactNo",
      "approverName",
      "employeeCity",
    ];
    if (gridRef.current.gridApi) {
      const rowData = [];
      gridRef.current.gridApi.forEachNode((node) => {
        const row = {};
        columnKeys.forEach((colId) => {
          const colDef = gridRef.current.gridApi.getColumnDef(colId);
          const headerName = colDef.headerName;
          row[headerName] = node.data[colDef.colId];
        });
        rowData.push(row);
      });
      const ws = XLSX.utils.json_to_sheet(rowData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      XLSX.writeFile(wb, "employee-details.xlsx");
    }
  };

  useEffect(() => {
    const getAllManagerNames = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-approver-names`)
        .then((response) => {
          setManagerNamesOptions(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllManagerNames();
  }, [load]);

  const getManagerNamesOptions = () => {
    let optionSource = [];
    managerNamesOptions.map((approverName) => {
      optionSource.push({
        key: approverName,
        value: approverName,
        text: approverName,
      });
    });
    return optionSource;
  };

  const handleFilterManagerNameChange = (e, data) => {
    if (data.value) {
      setFilterManagerName(data.value);
      setErrorFields({ ...errorFields, approverName: false, employeeName: false });
      const fields = ["approverName", "employeeName"];
      fields.forEach((fieldName) => {
        const element = document.getElementById(fieldName);
        if (element) {
          element.classList.remove("error-border");
        }
      });
    } else {
      setFilterManagerName("");
    }
  };

  useEffect(() => {
    const getAllEmployeeNames = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-employee-names`)
        .then((response) => {
          setEmployeeNamesOptions(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllEmployeeNames();
  }, [load]);

  const getEmployeeNamesOptions = () => {
    let optionSource = [];
    employeeNamesOptions.map((employeeName) => {
      optionSource.push({
        key: employeeName,
        value: employeeName,
        text: employeeName,
      });
    });
    return optionSource;
  };

  const handleFilterEmployeeNameChange = (e, data) => {
    if (data.value) {
      setFilterEmployeeName(data.value);
      setErrorFields({ ...errorFields, employeeName: false, approverName: false });
      const fields = ["approverName", "employeeName"];
      fields.forEach((fieldName) => {
        const element = document.getElementById(fieldName);
        if (element) {
          element.classList.remove("error-border");
        }
      });
    } else {
      setFilterEmployeeName("");
    }
  };

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">Employee Details</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(handleFilterDetails)} noValidate>
              <div className="registerCompOffFormContainer employee-details">
                <div className="registerCompOffFormContent">
                  <Row className="mb-3">
                    <Col md={4}>
                      <div
                        className="search-container"
                        style={{ paddingRight: "40px" }}
                      >
                        <Row>
                          <Col md={5}>
                            <label>
                              {appLables.generic.labels.managerName}:
                            </label>
                          </Col>
                          <Col md={6}>
                            <SearchableDropDown
                              name="approverName"
                              id="approverName"
                              className="search-input"
                              value={filterManagerName}
                              options={getManagerNamesOptions()}
                              onChange={handleFilterManagerNameChange}
                            />
                          </Col>
                        </Row>
                      </div>
                    </Col>
                    <Col md={4}>
                      <div className="search-container">
                        <Row style={{ paddingLeft: "40px" }}>
                          <Col md={5}>
                            <label>
                              {appLables.generic.labels.empName}:
                            </label>
                          </Col>
                          <Col md={6}>
                            <SearchableDropDown
                              name="employeeName"
                              id="employeeName"
                              className="search-input"
                              value={filterEmployeeName}
                              options={getEmployeeNamesOptions()}
                              onChange={handleFilterEmployeeNameChange}
                            />
                          </Col>
                        </Row>
                      </div>
                    </Col>
                  </Row>
                  <Row className="mb-2" style={{ textAlign: "right" }}>
                    <Col>
                      <div className="registerCompOffButton">
                        <button class="compoffApplyButton" type="submit">
                          {appLables.generic.labels.search}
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
              <div>
                <Card className="me-2 mb-3">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">
                      Employee Details
                      <button
                        class="compoffApplyButton"
                        style={{ float: "right", marginTop: "2px" }}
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
                      // height={272}
                      rows={!filterFlag ? rowDef : filteredRowData}
                      columns={columnDef}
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

export default UserDirectory;
