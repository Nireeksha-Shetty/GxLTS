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
import { useForm } from "react-hook-form";
import NotifyUser from "../Notifications/NotifyUser";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import Spinner from "../Spinner/Spinner";

function ResourceLeaveBalance() {
  const [rowData, setRowData] = useState([]);
  const [employeeName, setEmployeeName] = useState("");
  const [errorFields, setErrorFields] = useState({});
  const [employeeCode, setEmployeeCode] = useState("");
  const [employeeNamesOptions, setEmployeeNamesOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [load, setLoad] = useState(false);
  const gridRef = useRef(null);
  // const getEmployeesOptionList = () => {
  // };
  const getEmployeesCodeList = () => {
};
  // const employeeNameHanlder = (e, data) => {
  // };
  const employeeCodeHanlder = (e, data) => {
};
const resetForm = (e) => {

  };
  const handleExportToExcel = () => {

  };
  const handleLeaveBalanceDetails = () => {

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

  const getEmployeesOptionList = () => {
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
  // const getEmployeesOptionList = () => {
  //   return employeeNamesOptions.map((employeeName) => ({
  //     key: employeeName,
  //     value: employeeName,
  //     text: employeeName,
  //   }));
  // };
  

  const employeeNameHanlder = (e, data) => {
    if (data.value) {
      setEmployeeName(data.value);
    } else {
      setEmployeeName("");
    }
  };

  const columnDefs = [
    {
        headerName: appLables.generic.labels.leaveType,
        field: "leaveType",tooltipField:"leaveType",
      },
      {
        headerName: appLables.generic.labels.allocatedLeave,
        field: "allocatedLeave",tooltipField:"allocatedLeave",
      },
      {
        headerName: appLables.generic.labels.leaveTaken,
        field: "leaveTaken",tooltipField:"leaveTaken",
      },
      {
        headerName: appLables.generic.labels.pendingLeave,
        field: "pendingLeave",tooltipField:"pendingLeave",
      },
      {
        headerName: appLables.generic.labels.availableLeave,
        field: "availableLeave",tooltipField:"availableLeave",
      },
      {
        headerName: appLables.generic.labels.leaveDeductions,
        field: "leaveDeductions",tooltipField:"leaveDeductions",
      },
      {
        headerName: appLables.generic.labels.rewardLeave,
        field: "rewardLeave",tooltipField:"rewardLeave",
      },
  ];


  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.employeeLeaveBalance.headings.employeeLeaveBalance}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            >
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
                    <Col md={4}>
                    <div
                        className="search-container"
                        style={{ paddingLeft: "40px" }}
                      >
                      <Row>
                        <Col md={5}>
                        <label>
                            {appLables.generic.labels.empCode}:
                            <span className="classification_star">*</span>
                          </label>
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
                      <button
                        class="getDetailsButton"
                        type="button"
                        onClick={handleLeaveBalanceDetails}
                      >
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
                      {appLables.employeeLeaveBalance.headings.employeeLeaveBalance}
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
                      rows={ rowData }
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
      {/* <Spinner loading={isLoading} /> */}
    </div>
  );
}
export default ResourceLeaveBalance;
