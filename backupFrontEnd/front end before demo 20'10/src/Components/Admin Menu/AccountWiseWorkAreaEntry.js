import React, { useEffect, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Card, Col, Form, Row } from "react-bootstrap";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";

function AccountWiseWorkAreaEntry() {
  const [location, setLocation] = useState("");
  const [workArea, setWorkArea] = useState("");
  const [account, setAccount] = useState("");
  const [totalResources, setTotalResources] = useState("");
  const [allocatedSeats, setAllocatedSeats] = useState("");
  const [allowedSeats, setAllowedSeats] = useState("");
  const [worklocationOptions, setWorkLocationOptions] = useState([]);
  const [workAreaOptions, setWorkAreaOptions] = useState([]);
  const [accountOptions, setAccountOptions] = useState([]);
  const [existingWorkAreaList, setExistingWorkAreaList] = useState([]);

  const columnDefs = [
    {
      headerName: appLables.accountWiseWorkAreaEntry.tableHeader.location,
      field: "location",
    },
    {
      headerName: appLables.accountWiseWorkAreaEntry.tableHeader.workArea,
      field: "workArea",
    },
    {
      headerName: appLables.accountWiseWorkAreaEntry.tableHeader.account,
      field: "account",
    },
    {
      headerName: appLables.accountWiseWorkAreaEntry.tableHeader.allocatedSeats,
      field: "allocatedSeats",
    },
    {
      headerName: appLables.accountWiseWorkAreaEntry.tableHeader.allowedSeats,
      field: "allowedSeats",
    },
    {
      headerName: appLables.accountWiseWorkAreaEntry.tableHeader.action,
      field: "icon",
      cellRenderer: () => {
        return (
          <div>
            <i class="fa fa-pencil" aria-hidden="true"></i>
            &emsp;
            <i class="fa fa-trash" aria-hidden="true"></i>
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    // Simulated data for demonstration purposes
    const workAreaDetails = [
      {
        location: "Hyderabad",
        workArea: "Eagle Lab Area",
        account: "Eagle",
        allocatedSeats: 100,
        allowedSeats: 80,
      },
      {
        location: "Bangalore",
        workArea: "General Access Area",
        account: "Coach",
        allocatedSeats: 120,
        allowedSeats: 87,
      },
      {
        location: "Bangalore",
        workArea: "General Access Area",
        account: "Condor",
        allocatedSeats: 13,
        allowedSeats: 8,
      },
    ];
    setExistingWorkAreaList(workAreaDetails);
  }, []);

  useEffect(() => {
    //get all previously added work location details (as of now static data is given)
    // const getAllWorkAreaDetails = async () => {
    //   await axios
    //     .get(`${END_POINT.ltsURL}/admin/getAllWorkAreaDetails`)
    //     .then((respose) => {
    //       setExistingWorkAreaList(respose.data);
    //     })
    //     .catch((error) => console.log(error));
    // };

    //get all the work location options
    const getAllWorkLocations = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/admin/getAllWorkLocations`)
        .then((response) => {
          console.log(response.data);
          setWorkLocationOptions(response.data);
        })
        .catch((error) => console.log(error));
    };

    //get all the work area options
    const getAllWorkAreas = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/admin/getAllWorkAreas`)
        .then((response) => {
          console.log(response.data);
          setWorkAreaOptions(response.data);
        })
        .catch((error) => console.log(error));
    };

    //get all the work account options
    const getAllAccounts = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/admin/getAllAccounts`)
        .then((response) => {
          console.log(response.data);
          setAccountOptions(response.data);
        })
        .catch((error) => console.log(error));
    };
    // getAllWorkAreaDetails();
    getAllWorkLocations();
    getAllWorkAreas();
    getAllAccounts();
  }, []);

  const getWorkLocationOptions = () => {
    let optionsSource = [];
    worklocationOptions.map((locations) =>
      optionsSource.push({
        key: locations.id,
        value: locations.id,
        text: locations.location,
      })
    );
    return optionsSource;
  };

  const getWorkAreaOptions = () => {
    let optionsSource = [];
    workAreaOptions.map((workAreas) =>
      optionsSource.push({
        key: workAreas.id,
        value: workAreas.id,
        text: workAreas.workArea,
      })
    );
    return optionsSource;
  };

  const getAccountOptions = () => {
    let optionsSource = [];
    accountOptions.map((accounts) =>
      optionsSource.push({
        key: accounts.id,
        value: accounts.id,
        text: accounts.account,
      })
    );
    return optionsSource;
  };

  const workLocationHandler = (e, data) => {
    setLocation(data.value);
  };

  const workAreaHandler = (e, data) => {
    setWorkArea(data.value);
  };

  const accountHandler = (e, data) => {
    setAccount(data.value);
  };

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {
              appLables.accountWiseWorkAreaEntry.headings
                .accountWiseWorkAreaEntry
            }
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.accountWiseWorkAreaEntry.labels.location}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="location"
                        value={location}
                        options={getWorkLocationOptions()}
                        onChange={workLocationHandler}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.accountWiseWorkAreaEntry.labels.workArea}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="workArea"
                        value={workArea}
                        options={getWorkAreaOptions()}
                        onChange={workAreaHandler}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.accountWiseWorkAreaEntry.labels.account}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="account"
                        value={account}
                        options={getAccountOptions()}
                        onChange={accountHandler}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {
                            appLables.accountWiseWorkAreaEntry.labels
                              .totalResources
                          }
                          :<span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="totalResources"
                        class="form-control form-control-sm"
                        name="totalResources"
                        value={totalResources}
                        onChange={(e) => {
                          setTotalResources(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>

              <Row className="mb-4">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {
                            appLables.accountWiseWorkAreaEntry.labels
                              .allocatedSeatingCapacity
                          }
                          :<span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="allocatedSeats"
                        class="form-control form-control-sm"
                        name="allocatedSeats"
                        value={allocatedSeats}
                        onChange={(e) => {
                          setAllocatedSeats(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {
                            appLables.accountWiseWorkAreaEntry.labels
                              .allowedSeatingCapacity
                          }
                          :<span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="allowedSeats"
                        class="form-control form-control-sm"
                        name="allowedSeats"
                        value={allowedSeats}
                        onChange={(e) => {
                          setAllowedSeats(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-1" style={{ textAlign: "right" }}>
                <div>
                  <button
                    class="compoffApplyButton"
                    onClick={() => {
                      // applyForm();
                    }}
                  >
                    {appLables.accountWiseWorkAreaEntry.buttons.save}
                  </button>
                  &emsp;
                  <button
                    class="compoffResetButton "
                    type="button"
                    onClick={() => {
                      // resetValues();
                    }}
                  >
                    {appLables.generic.buttons.reset}
                  </button>
                  &emsp;
                </div>
              </Row>
              <hr />
              <div className="compOffRegisteredTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header className=" cardHeader">
                    <div className="cardHeading">
                      {
                        appLables.accountWiseWorkAreaEntry.headings
                          .accountWorkAreaList
                      }
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 400}
                      rows={existingWorkAreaList}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      pagination={true}
                      pageSize={5}
                      // showPageSize={true}
                      // showSearch={true}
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
                <Row className="mb-2" style={{ textAlign: "right" }}>
                  <div className="registerCompOffButton">
                    <button class="compoffApplyButton" onClick={() => {}}>
                      {appLables.generic.buttons.exportToExcel}
                    </button>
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

export default AccountWiseWorkAreaEntry;
