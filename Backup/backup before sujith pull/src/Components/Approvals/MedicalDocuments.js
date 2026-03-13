import React, { useEffect, useState } from "react";
import { Card, Tabs, Tab, Form, Row, Col } from "react-bootstrap";
import { appLables } from "../../LabelConfig";
import { useForm } from "react-hook-form";
import AgGrid from "../AgGrid/AgGrid";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import axios from "axios";
import END_POINT from "../../END_POINT";
import Spinner from "../Spinner/Spinner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleXmark,
} from "@fortawesome/free-regular-svg-icons";
import { faImage } from "@fortawesome/free-solid-svg-icons";

function MedicalDocuments() {
  const [empName, setEmpName] = useState("");
  const { handleSubmit } = useForm({});
  const [errorFields, setErrorFields] = useState({});
  const [employeeListForApprover, setEmployeeListForApprover] = useState([]);
  const [rowDataForPendingDocument, setRowDataForPendingDocument] = useState(
    []
  );
  const [rowDataForApprovedDocument, setRowDataForApprovedDocument] = useState(
    []
  );
  const [isLoading, setIsLoading] = useState(false);

  const getPendingDocument = async (id) => {
    try {
      setIsLoading(true);

      const response = await axios.get(
        `${
          END_POINT.ltsLeaveURL
        }/leave/get-all-pending-medical-document/${empName}/${localStorage.getItem(
          "empCode"
        )}`
      );

      setRowDataForPendingDocument(response.data.data);
      setIsLoading(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  const getApprovedDocument = async (id) => {
    try {
      setIsLoading(true);

      const response = await axios.get(
        `${
          END_POINT.ltsLeaveURL
        }/leave/get-all-approved-medical-document/${empName}/${localStorage.getItem(
          "empCode"
        )}`
      );

      setRowDataForApprovedDocument(response.data.data);
      setIsLoading(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  const columnDefsForPendingDoc = [
    {
      headerName: appLables.medicalDocuments.tableHeader.empName,
      field: "username",
      // tooltipField: "leaveType.leaveSubCategory",
    },
    {
      headerName: appLables.medicalDocuments.tableHeader.fromDate,
      field: "fromDate",
      // tooltipField: "appliedDate",
    },
    {
      headerName: appLables.medicalDocuments.tableHeader.toDate,
      field: "toDate",
      // tooltipField: "fromDate",
    },
    {
      headerName: appLables.medicalDocuments.tableHeader.document,
      field: "document",
    },
  ];

  const columnDefsForApprovedDoc = [
    {
      headerName: appLables.medicalDocuments.tableHeader.empName,
      field: "username",
      // tooltipField: "leaveType.leaveSubCategory",
    },
    {
      headerName: appLables.medicalDocuments.tableHeader.fromDate,
      field: "fromDate",
      // tooltipField: "appliedDate",
    },
    {
      headerName: appLables.medicalDocuments.tableHeader.toDate,
      field: "toDate",
      // tooltipField: "fromDate",
    },
    {
        headerName: "View Image",
        cellRenderer: (params) => {
          const imageIcon = () => {
            return (
              <FontAwesomeIcon
                icon={faImage}
                style={{ cursor: "pointer" }}
                onClick={() => downloadDocument(params.data.document, 'document', 'application/octet-stream')}
              />
            );
          };
      
          return (
            <div style={{ display: "grid", placeItems: "center", height: "100%" }}>
              {imageIcon()}
            </div>
          );
        },
      },   
  ];

  const downloadDocument = (documentData, fileName, mimeType) => {
    const blob = new Blob([documentData], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
  
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };
  
  
  

  useEffect(() => {
    const getEmployeeForApprover = async () => {
      console.log(localStorage.getItem("loggedInRole"));
      if (localStorage.getItem("loggedInRole") === "Project Manager") {
        await axios
          .get(
            `${
              END_POINT.ltsUserURL
            }/api/user-approver/get-all-employee-for-approver/${localStorage.getItem(
              "empCode"
            )}`
          )
          .then((response) => {
            console.log(response.data.data);
            if (response.data.data != null) {
              setEmployeeListForApprover(response.data.data);
            }
          })
          .catch((error) => console.log(error));
      } else if (localStorage.getItem("loggedInRole") === "Department Head") {
        await axios
          .get(
            `${
              END_POINT.ltsUserURL
            }/api/user-approver/get-all-employee-for-department-head/${localStorage.getItem(
              "empCode"
            )}`
          )
          .then((response) => {
            if (response.data.data != null) {
              setEmployeeListForApprover(response.data.data);
            }
          })
          .catch((error) => console.log(error));
      }
    };
    getEmployeeForApprover();
  }, []);

  const getEmployeesOptionList = () => {
    let optionsSource = [];
    employeeListForApprover.map((employee) =>
      optionsSource.push({
        key: employee.id,
        value: employee.empCode,
        text: employee.firstName + " " + employee.lastName,
        empCode: employee.empCode,
      })
    );
    return optionsSource;
  };

  const resetForm = (e) => {
    setEmpName("");
    resetFormErrors();
    setRowDataForApprovedDocument([]);
    setRowDataForPendingDocument([]);
  };

  const resetFormErrors = (e) => {
    let fields = [];
    setErrorFields({
      empName: false,
    });
    fields = ["empName"];
    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const empNameHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, employeeName: false });
      setEmpName(data.value);
    } else {
      setEmpName("");
    }
  };

  const getMedicalDocuments = () => {
    getApprovedDocument();
    getPendingDocument();
  };

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.medicalDocuments.headings.medicalDocuments}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(getMedicalDocuments)}>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.medicalDocuments.labels.empName}:
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="empName"
                        id="empName"
                        value={empName}
                        options={getEmployeesOptionList()}
                        onChange={empNameHandler}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <div
                    className="registerCompOffButton"
                    style={{ textAlign: "right" }}
                  >
                    <button class="compoffApplyButton" type="submit">
                      {appLables.generic.labels.search}
                    </button>
                    &emsp;
                    <button
                      class="compoffResetButton"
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

              <hr className="horizontalLine" />
              <Card className="mb-2">
                <Card.Header className="cardHeader">
                  <div className="cardHeading">
                    {
                      appLables.medicalDocuments.headings
                        .approvalPendingMedicalDocuments
                    }
                  </div>
                </Card.Header>
                <Card.Body>
                  <AgGrid
                    height={247}
                    rows={rowDataForPendingDocument}
                    columns={columnDefsForPendingDoc}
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
                      // wrapText: true,
                    }}
                  />
                </Card.Body>
              </Card>

              <Card className="mt-2">
                <Card.Header className="cardHeader">
                  <div className="cardHeading">
                    {
                      appLables.medicalDocuments.headings
                        .approvedMedicalDocuments
                    }
                  </div>
                </Card.Header>
                <Card.Body>
                  <AgGrid
                    height={247}
                    rows={rowDataForApprovedDocument}
                    columns={columnDefsForApprovedDoc}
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
                      // wrapText: true,
                    }}
                  />
                </Card.Body>
              </Card>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default MedicalDocuments;
