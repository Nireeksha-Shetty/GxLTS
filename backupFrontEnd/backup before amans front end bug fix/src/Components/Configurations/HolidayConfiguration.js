import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Form,
  Modal,
} from "react-bootstrap";
import axios from "axios";
import END_POINT from "../../END_POINT";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import AgGrid from "../AgGrid/AgGrid";
import { apiGet, apiPost, apiPut } from "../Util/Api";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import { useForm } from "react-hook-form";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";

function HolidayConfiguration() {
  const [locationList, setLocationList] = useState([]);
  const [holidayList, setHolidayList] = useState([]);
  const [locationName, setLocationName] = useState("");
  const [addLocationName, setAddLocationName] = useState([]);
  const [selectedLocationName, setSelectedLocationName] = useState([]);
  const [showAddDetails, setShowAddDetails] = useState(false);
  const [showEditDetails, setShowEditDetails] = useState(false);
  const [holidayName, setHolidayName] = useState("");
  const [holidayDate, setHolidayDate] = useState("");
  const [selectedRowData, setSelectedRowData] = useState(null);

  const applyAddHoliday = async (e) => {
    try {
      const response = await apiPost(
        `${END_POINT.ltsURL}/holiday/add-holiday`,
        {
          holidayReason: holidayName,
          holidayDate: holidayDate,
          location: getAllSelectedLocations(),
        }
      );
      if (response.message === "Holiday created successfully") {
        NotifyUser(
          appLables.generic.labels.success,
          "Holiday Added Successfully"
        );
      };
      if (response.message === "Failed to create Holiday") {
        NotifyUser(
          appLables.generic.labels.error,
          "Failed to Create Holiday"
        );
      };
      const newHoliday = {
        id: response.data.id,
        month: formatDateToString(holidayDate, 'month'),
        holidayDate: formatDateToString(holidayDate, 'full'),
        holidayReason: holidayName,
      };
      setHolidayList([...holidayList, newHoliday]);
      resetForm();

    } catch (error) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      console.error(error);
    }
  };

  const updateHoliday = async() =>{
    try {
      const response = await apiPut(
        `${END_POINT.ltsURL}/holiday/update-holiday`,
        {
          id:selectedRowData.id,
          holidayReason:holidayName,
          holidayDate: holidayDate,
        }
      );
      if (response.message === "Holiday Updated Successfully") {
        NotifyUser(
          appLables.generic.labels.success,
          "Holiday Updated Successfully"
        );
      }
      const updatedList = holidayList.map((holiday) => {
        if (holiday.id === selectedRowData.id) {
          // Replace the old data with the updated data
          return {
            ...holiday,
            holidayReason: holidayName,
            holidayDate: formatDateToString(holidayDate,'full'),
            month: formatDateToString(holidayDate,'month')
          };
        }
        return holiday;
      });
      resetForm();
      setHolidayList(updatedList);
    } catch (error) {
      NotifyUser(
        appLables.generic.labels.error,
        "Failed to Update Holiday"
      );
      console.error(error);
    }
  }
  const deleteHoliday = async(rowData) =>{
    try {
      const response = await apiPut(
        `${END_POINT.ltsURL}/holiday/delete-holiday`,
        {
          id:rowData.data.id
        }
      );
      if (response.message === "Holiday Deleted Successfully") {
        NotifyUser(
          appLables.generic.labels.success,
          "Holiday Deleted Successfully"
        );
      }
      const updatedList = holidayList.filter(
        (holiday) => holiday.id !== rowData.data.id
      );
      setHolidayList(updatedList);
    } catch (error) {
      NotifyUser(
        appLables.generic.labels.error,
        "Failed to Delete Holiday"
      );
      console.error(error);
    }
  }
  useEffect(() => {
    const getAllHolidays = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsURL}/holiday/get-all-locations`
        );
        setLocationList(response.data);
        setAddLocationName(
          response.data.map((item) => ({
            label: item.location,
            value: item.id,
          }))
        );
      } catch (error) {
        NotifyUser(appLables.generic.labels.error, "Failed to get Locations");
        console.error(error);
      }
    };
    getAllHolidays();
  }, []);

  const getAllLocations = () => {
    let optionsSource = [];
    locationList.map((location) => {
      optionsSource.push({
        key: location.id,
        value: location.location,
        text: location.location,
      });
    });
    return optionsSource;
  };

  const applyForm = async () => {
    try {
      const response = await axios.get(
        `${END_POINT.ltsURL}/holiday/get-holidays-by-location/${locationName}`
      );
      const formattedHolidayList = response.data.data
      .filter((holiday) => holiday.enabled)
      .map((holiday) => ({
        ...holiday,
        month: new Date(holiday.holidayDate).toLocaleString("default", {
          month: "long",
        }),
        holidayDate: new Date(holiday.holidayDate).toLocaleString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      }));
      setHolidayList(formattedHolidayList);
    } catch (error) {
      NotifyUser(appLables.generic.labels.error, "Failed to get Holidays");
      console.error(error);
    }
  };
  const resetForm = () => {
    setHolidayDate("");
    setHolidayName("");
    setSelectedLocationName([]);
  };
  const getAllSelectedLocations = () => {
    let optionsSource = [];
    selectedLocationName.map((location) => {
      optionsSource.push(location.label);
    });
    return optionsSource;
  };

  const locationSelectionHanlder = (e, data) => {
    setLocationName(data.value);
  };

  const addLocationSelectionHanlder = (data) => {
    setSelectedLocationName(data);
  };
  const columnDefs = [
    {
      headerName: "#",
      field: "rowNumber",
      valueGetter: "node.rowIndex + 1",
      maxWidth: 70,
    },
    {
      headerName: "Month",
      field: "month",
    },
    {
      headerName: "Date & Day",
      field: "holidayDate",
    },
    {
      headerName: "Holiday",
      field: "holidayReason",
    },
    {
      headerName: "Action",
      maxWidth: 100,
      cellRenderer: (rowData) => {
        return (
          <div>
            <i
              class="fa fa-trash"
              style={{ marginRight: "20px", cursor: "pointer"  }}
              aria-hidden="true"
              onClick={(e) => {
                e.preventDefault();
                deleteHoliday(rowData);
              }}
            ></i>
            <i
              class="fa fa-edit"
              aria-hidden="true"
              style={{ cursor: "pointer" }}

              onClick={(e) => {
                e.preventDefault();
                handleShowEditDetails(rowData);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const handleShowAddDetails = () => {
    setShowAddDetails(true);
  };

  const handleCloseAddDetails = () => {
    setShowAddDetails(false);
  };
  const handleShowEditDetails = (rowData) => {
    setSelectedRowData(rowData.data);
    setHolidayName(rowData.data.holidayReason);
    setHolidayDate(formatDate(rowData.data.holidayDate));
    console.log(rowData.data);
    setShowEditDetails(true);

  };

  const handleCloseEditDetails = () => {
    setShowEditDetails(false);
    setSelectedRowData(null);

  };
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const formatDateToString = (dateString, formatType) => {
    const date = new Date(dateString);
    if (formatType === 'month') {
      return date.toLocaleString("default", { month: "long" });
    } else if (formatType === 'full') {
      return date.toLocaleString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } else {
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  };
  return (
    <div className="registerCompOffContainer">
      <Card className="me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">Holiday Configuration</div>
        </Card.Header>

        <Card.Body>
          <Card.Text className="px-2">
            <Form
            // onSubmit={handleSubmit(handleSBU)}
            >
              <div className="registerCompOffFormContainer">
                <div className="registerCompOffFormContent">
                  <Row>
                    <Col md={3}>
                      <label>Select Location: </label>
                    </Col>
                    <Col md={3}>
                      <SearchableDropDown
                        name="locationName"
                        value={locationName}
                        options={getAllLocations()}
                        onChange={locationSelectionHanlder}
                      />
                    </Col>
                    <Col md={3}>
                      <div className="registerCompOffButton">
                        <button
                          class="compoffApplyButton"
                          onClick={(e) => {
                            e.preventDefault();
                            applyForm();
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
                  <Card.Header
                    className="cardHeader"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div className="cardHeading">Holiday List</div>
                    <div
                    //   className="d-flex justify-content-end"
                    //   style={{ marginRight: "5%" ,backgroundColor:"green"}}
                    >
                      <button
                        className="compoffApplyButton"
                        // style={{ display: "inline", marginLeft: "84%" }}
                        onClick={(e) => {
                          e.preventDefault();
                          handleShowAddDetails();
                        }}
                      >
                        Add Holiday
                      </button>
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 298}
                      rows={holidayList.sort((a, b) => new Date(a.holidayDate) - new Date(b.holidayDate))}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      pagination={true}
                      pageSize={10}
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
      <Modal show={showAddDetails} onHide={handleCloseAddDetails} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Holiday</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form
          //   onSubmit={handleSubmit(handleAddHoliday)}
          >
            <Form.Group controlId="holidayName">
              <Form.Label>Holiday</Form.Label>
              <Form.Control
                name="holidayName"
                type="text"
                value={holidayName}
                onChange={(e) => setHolidayName(e.target.value)}
              />
            </Form.Group>
            <Form.Group controlId="fromDate" className="mt-2">
              <Form.Label>Date</Form.Label>
              <Form.Control
                type="date"
                value={holidayDate}
                onChange={(e) => setHolidayDate(e.target.value)}
              />
            </Form.Group>
            <Form.Group controlId="fromDate" className="mt-2">
              <Form.Label>Select Location(s)</Form.Label>
              <MultiSelectDropDown
                //   name="addLocationName"
                selectedValues={selectedLocationName}
                options={addLocationName}
                updateSelection={addLocationSelectionHanlder}
                hasSelectAll={true}
                disableSearch={true}
              />
            </Form.Group>
            {/* <Col md={3}>
                        <SearchableDropDown
                          name="locationName"
                          value={locationName}
                          options={getAllLocations()}
                          onChange={locationSelectionHanlder}
                        />
                      </Col> */}
            <Row className="mt-4" style={{ textAlign: "right" }}>
              <div>
                <button
                  type="submit"
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    applyAddHoliday();
                    handleCloseAddDetails();
                  }}
                >
                  Save
                </button>
                &emsp;
                <button
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    handleCloseAddDetails();
                  }}
                >
                  Cancel
                </button>
              </div>
            </Row>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={showEditDetails} onHide={handleCloseEditDetails} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update Holiday</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form
          //   onSubmit={handleSubmit(handleAddHoliday)}
          >
            <Form.Group controlId="holidayName">
              <Form.Label>Holiday</Form.Label>
              <Form.Control
                name="holidayName"
                type="text"
                value={holidayName}
                onChange={(e) => setHolidayName(e.target.value)}
              />
            </Form.Group>
            <Form.Group controlId="fromDate" className="mt-2">
              <Form.Label>Date</Form.Label>
              <Form.Control
                type="date"
                value={holidayDate}
                onChange={(e) => setHolidayDate(e.target.value)}
              />
            </Form.Group>
            {/* <Form.Group controlId="fromDate" className="mt-2">
              <Form.Label>Select Location(s)</Form.Label>
              <MultiSelectDropDown
                //   name="addLocationName"
                selectedValues={selectedLocationName}
                options={addLocationName}
                updateSelection={addLocationSelectionHanlder}
                hasSelectAll={true}
                disableSearch={true}
              />
            </Form.Group> */}
            {/* <Col md={3}>
                        <SearchableDropDown
                          name="locationName"
                          value={locationName}
                          options={getAllLocations()}
                          onChange={locationSelectionHanlder}
                        />
                      </Col> */}
            <Row className="mt-4" style={{ textAlign: "right" }}>
              <div>
                <button
                  type="submit"
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    updateHoliday();
                    handleCloseEditDetails();
                    resetForm();
                  }}
                >
                  Update
                </button>
                &emsp;
                <button
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    handleCloseEditDetails();
                    resetForm();
                  }}
                >
                  Cancel
                </button>
              </div>
            </Row>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
}
export default HolidayConfiguration;
