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
function HolidayList() {
  const [locationList, setLocationList] = useState([]);
  const [holidayList, setHolidayList] = useState([]);
  const [locationName, setLocationName] = useState("");


  useEffect(() => {
    const getAllHolidays = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsURL}/holiday/get-all-locations`
        );
        setLocationList(response.data);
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

  const locationSelectionHanlder = (e, data) => {
    setLocationName(data.value);
    console.log(data.value);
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
  ];

  const applyForm = async () => {
    try {
        const response = await axios.get(`${END_POINT.ltsURL}/holiday/get-holidays-by-location/${locationName}`);
        const formattedHolidayList = response.data.data.map((holiday) => ({
            ...holiday,
            month: new Date(holiday.holidayDate).toLocaleString('default', { month: 'long' }),
            holidayDate: new Date(holiday.holidayDate).toLocaleString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            }),
        }));
        setHolidayList(formattedHolidayList);
      } catch (error) {
        NotifyUser(appLables.generic.labels.error, "Failed to get Holidays");
        console.error(error);
      }
  };


  const handleExport = () => {
    const selectedData = holidayList.map((row, index) => {
      return {
        "Sl No.": index + 1,
        Month: row.month,
        "Date & Day": row.firstName + " " + row.lastName,
        Holiday: row.holidayReason,
      };
    });
    const fileName = `HOLIDAY_LIST_${locationName}.xlsx`
    // Create a worksheet from the selectedFields data
    var ws = XLSX.utils.json_to_sheet(selectedData);
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "HolidayList");
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="registerCompOffContainer">
      <Card className="me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">Holiday</div>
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
                      <label>Select Location:</label>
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
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">
                      Holiday List
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 275}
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
                <Row className="mb-2" style={{ textAlign: "right" }}>
                  <div className="registerCompOffButton">
                    <button
                      class="compoffResetButton "
                      type="button"
                      onClick={() => {
                        handleExport();
                      }}
                    >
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

export default HolidayList;
