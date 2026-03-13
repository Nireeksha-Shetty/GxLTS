import React, { useEffect, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Card, Col, Form, Row } from "react-bootstrap";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";

function WorkAreasEntry() {
  const [location, setLocation] = useState("");
  const [workArea, setWorkArea] = useState("");
  const [numofSeats, setNumOfSeats] = useState("");
  const [isAcountSpecific, setIsAcountSpecific] = useState(false);
  const [allowedOccupancy, setAllowedOccupancy] = useState("");
  const [applicableOccupancy, setApplicableOccupancy] = useState("");
  const [worklocationList, setWorkLocationList] = useState([]);
  const [existingWorkAreaList, setExistingWorkAreaList] = useState([]);
  const columnDefs = [
    { headerName: "Location", field: "location" },
    { headerName: "Work Area", field: "workArea" },
    { headerName: "No of Seats", field: "noOfSeats" },
    { headerName: "Allowed Occupancy", field: "allowedOccupancy" },
    { headerName: "Application Occupancy", field: "applicableOccupancy" },
    { headerName: "Is Account Specific", field: "isAccountSpecific" },
    {
      headerName: "Action",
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
        noOfSeats: "45",
        allowedOccupancy: "25",
        applicableOccupancy: "50",
        isAccountSpecific: "Yes",
      },
      {
        location: "Noida",
        workArea: "Eagle Lab Area",
        noOfSeats: "26",
        allowedOccupancy: "25",
        applicableOccupancy: "50",
        isAccountSpecific: "Yes",
      },
      {
        location: "Bangalore",
        workArea: "General Access Area",
        noOfSeats: "170",
        allowedOccupancy: "100",
        applicableOccupancy: "100",
        isAccountSpecific: "No",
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
          setWorkLocationList(response.data);
        })
        .catch((error) => console.log(error));
    };
    // getAllWorkAreaDetails();
    getAllWorkLocations();
  }, []);

  const getWorkLocationOptions = () => {
    let optionsSource = [];
    worklocationList.map((locations) =>
      optionsSource.push({
        key: locations.id,
        value: locations.id,
        text: locations.location,
      })
    );
    return optionsSource;
  };

  const workLocationHandler = (e, data) => {
    setLocation(data.value);
  };

  const checkboxHandler = (e) => {
    if (e.target.checked === true) {
      setIsAcountSpecific(true);
    } else {
      setIsAcountSpecific(false);
    }
  };

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">Work Area Entry</div>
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
                          Location:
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
                          Work Area
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="workArea"
                        class="form-control form-control-sm"
                        name="workArea"
                        value={workArea}
                        onChange={(e) => {
                          setWorkArea(e.target.value);
                        }}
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
                          No of Seats:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="numofSeats"
                        class="form-control form-control-sm"
                        name="numofSeats"
                        value={numofSeats}
                        onChange={(e) => {
                          setNumOfSeats(e.target.value);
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
                          Is Account Specific:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          onChange={checkboxHandler}
                        />
                      </div>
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
                          Allowed Occupancy(%):
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="allowedOccupancy"
                        class="form-control form-control-sm"
                        name="allowedOccupancy"
                        value={allowedOccupancy}
                        onChange={(e) => {
                          setAllowedOccupancy(e.target.value);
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
                          Applicable Occupancy(%):
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="applicableOccupancy"
                        class="form-control form-control-sm"
                        name="applicableOccupancy"
                        value={applicableOccupancy}
                        onChange={(e) => {
                          setApplicableOccupancy(e.target.value);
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
                    Save
                  </button>
                  &emsp;
                  <button
                    class="compoffResetButton "
                    type="button"
                    onClick={() => {
                      // resetValues();
                    }}
                  >
                    Reset
                  </button>
                  &emsp;
                </div>
              </Row>
              <hr />
              <div className="compOffRegisteredTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header className=" cardHeader">
                    <div className="cardHeading"> Work Areas List </div>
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
                      Export to excel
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

export default WorkAreasEntry;
