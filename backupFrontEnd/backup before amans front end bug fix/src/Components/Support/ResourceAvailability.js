import React, { useState, useEffect } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import axios from "axios";
import END_POINT from "../../END_POINT";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import AgGrid from "../AgGrid/AgGrid";
import { apiGet } from "../Util/Api";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import * as XLSX from "xlsx";
function ResourceAvailability() {
  const [allesourcesList, setAllResourcesList] = useState([]);
  const [managersList, setManagersList] = useState([]);
  const [resourceList, setResourceList] = useState([]);
  const [managerName, setManagerName] = useState("");
  const [resourceName, setResourceName] = useState("");
  const [searchByText, setSearchByText] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);

  useEffect(() => {
    const getAllManagersList = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsURL}/user/get-all-managers`
        );
        setManagersList(response.data);
      } catch (error) {
        NotifyUser(appLables.generic.labels.error, "Failed to get Manager");
        console.error(error);
      }
    };

    const getAllResourceList = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsURL}/user/get-all-users`
        );
        setResourceList(response.data);
        setAllResourcesList(response.data);
      } catch (error) {
        NotifyUser(appLables.generic.labels.error, "Failed to get User");
        console.error(error);
      }
    };
    getAllManagersList();
    getAllResourceList();
    // getAllAvailableResources();
  }, []);

  const getAllManagers = () => {
    let optionsSource = [];
    managersList.map((resource) => {
      optionsSource.push({
        key: resource.id,
        value: resource.firstName + " " + resource.lastName,
        text: resource.firstName + " " + resource.lastName,
      });
    });
    return optionsSource;
  };

  const getResources = () => {
    let optionsSource = [];
    resourceList.map((resource) => {
      optionsSource.push({
        key: resource.id,
        value: resource.firstName + " " + resource.lastName,
        text: resource.firstName + " " + resource.lastName,
      });
    });
    return optionsSource;
  };

  const managerSelectionHanlder = (e, data) => {
    setManagerName(data.value);
    console.log(data.value);
  };

  const resourceselectionHandler = (e, data) => {
    setResourceName(data.value);
    console.log(data.value);
  };

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    { headerName: appLables.resourceAvailability.tableHeader.department, field: "department" },
    {
      headerName: appLables.generic.labels.resourceName,
      valueGetter: function (params) {
        return params.data.firstName + " " + params.data.lastName;
      },
    },
    { headerName: appLables.resourceAvailability.tableHeader.shiftTime, valueGetter: function (params) {
      return params.data.shiftTimeVo.startTime + " to " + params.data.shiftTimeVo.endTime + " - " +params.data.shiftTimeVo.shiftName;
    }, },
    { headerName: appLables.resourceAvailability.tableHeader.email, field: "username" },
    { headerName: appLables.resourceAvailability.tableHeader.contactNumber, field: "contactNumber" },
  ];

  // useEffect(() => {
  //   // Simulated data for demonstration purposes
  //   const resourceDetails = [
  //     {
  //       department: "GalaxE Applications",
  //       resourceName: "Sriraksha",
  //       shiftTime: "10:30AM to 7:30PM Morning Shift",
  //       email: "sr@galaxe.com",
  //       contactNumber: "9999999999",
  //     },
  //     {
  //       department: "GalaxE Applications",
  //       resourceName: "Raksha",
  //       shiftTime: "10:30AM to 7:30PM Morning Shift",
  //       email: "raksha@galaxe.com",
  //       contactNumber: "9999999999",
  //     },
  //     {
  //       department: "GalaxE Applications",
  //       resourceName: "Sri",
  //       shiftTime: "10:30AM to 7:30PM Morning Shift",
  //       email: "sri@galaxe.com",
  //       contactNumber: "9999999999",
  //     }
  //   ];
  //   setAllResourcesList(resourceDetails);
  // }, []);

  const applyForm = async () => {
    const data = {
      managerName: managerName,
      resourceName: resourceName,
      searchByText: searchByText,
    };
    await axios
      .get(`${END_POINT.ltsURL}/support/getAvailableResources`, data)
      .then((respose) => {
        //   setTravelRequestList(respose.data);
        setAllResourcesList(respose.data);
      })
      .catch((error) => console.log(error));
  };
  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

const handleExport = () => {
  const selectedData = selectedRows.map((row, index) => {
    return {
      "Sl No.": index + 1,
      "Department": row.department,
      "Resource Name": row.firstName + " " + row.lastName,
      "Shift Time": row.shiftTimeVo.startTime + " to " + row.shiftTimeVo.endTime + " - " +row.shiftTimeVo.shiftName,
      "Email": row.username,
      "Contact Number": row.contactNumber,
    };
  });

  // Create a worksheet from the selectedFields data
  var ws = XLSX.utils.json_to_sheet(selectedData);
  var wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,"EmployeeDetails");
  XLSX.writeFile(wb,"Resource_Availability.xlsx");

}

  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">{appLables.resourceAvailability.headings.resourcesAvailability}</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            // onSubmit={handleSubmit(handleSBU)}
            >
              <div className="registerCompOffFormContainer">
                <div className="registerCompOffFormContent">
                  <Row className="mb-3">
                    <Col md={3}>
                      <label>
                        <b>{appLables.resourceAvailability.labels.manager}</b>
                      </label>
                    </Col>
                    <Col md={3}>
                      <label>
                        <b>{appLables.resourceAvailability.labels.employee}</b>
                      </label>
                    </Col>
                    <Col xs={3}>
                      <label>
                        <b>{appLables.resourceAvailability.labels.searchByText}</b>
                      </label>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={3}>
                      <SearchableDropDown
                        name="managerName"
                        value={managerName}
                        options={getAllManagers()}
                        onChange={managerSelectionHanlder}
                      />
                    </Col>
                    <Col md={3}>
                      <SearchableDropDown
                        name="resourceName"
                        value={resourceName}
                        options={getResources()}
                        onChange={resourceselectionHandler}
                      />
                    </Col>
                    <Col md={3}>
                      <input
                        type="text"
                        id="searchByText"
                        class="form-control form-control-sm"
                        name="searchByText"
                        value={searchByText}
                        onChange={(e) => {
                          setSearchByText(e.target.value);
                        }}
                      />
                    </Col>
                    <Col md={3}>
                      <div className="registerCompOffButton">
                        <button
                          class="compoffApplyButton"
                          onClick={() => {
                            applyForm();
                            // passSign(false);
                            // window.setTimeout(function () {
                            //   window.location.reload();
                            // }, 2000);
                          }}
                        >
                          {appLables.generic.labels.search}
                        </button>
                      </div>
                    </Col>
                  </Row>
                </div>
              </div>

              <hr className="horizontalLine" />

              <div className="compOffRegisteredTable">
                <Card className="mb-2">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">{appLables.resourceAvailability.headings.resourcesAvailability}</div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 405}
                      rows={allesourcesList}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      pagination={true}
                      pageSize={5}
                      // showPageSize={true}
                      // showSearch={false}
                      defaultColDef={{
                        //   filter: true,
                        // sortable: true,
                        cellStyle: { wordBreak: "break-word" },
                        resizable: true,
                        flex: 1,
                        minWidth: 100,
                        // wrapText: true,
                      }}
                      rowSelection="multiple"
                      getSelectedRows={handleSelectedRows}
                    />
                  </Card.Body>
                </Card>
                <Row className="mb-2" style={{ textAlign: "right" }}>
                  <div className="registerCompOffButton">
                    <button
                      class="compoffApplyButton"
                      onClick={() => {
                        //   applyForm();
                        // passSign(false);
                        // window.setTimeout(function () {
                        //   window.location.reload();
                        // }, 2000);
                      }}
                    >
                      {appLables.generic.buttons.cancel}
                    </button>
                    &emsp;
                    <button class="compoffResetButton " type="button" onClick={()=>{
                      handleExport();
                    }}>
                      {appLables.generic.buttons.exportToExcel}
                    </button>
                    &emsp;
                  </div>
                </Row>
              </div>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
    </div>
  );
}

export default ResourceAvailability;
