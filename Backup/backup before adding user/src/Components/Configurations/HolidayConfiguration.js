import React, { useEffect, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import {
    Button,
    Card,
    Col,
    Form,
    Modal,
    ModalBody,
    ModalFooter,
    ModalHeader,
    Row,
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notifications/NotifyUser";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import Spinner from "../Spinner/Spinner";
import ReactDatePicker from "react-datepicker";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import { apiGet } from "../Util/Api";

function HolidayConfiguration() {
    const [selectedDate, setSelectedDate] = useState('');
    const [day, setDay] = useState('');
    const [holidayName, setHolidayName] = useState("");
    const [locationList, setLocationList] = useState([])
    const [selectedLocations, setSelectedLocations] = useState([]);
    const [load, setLoad] = useState(false);
    const [rowData, setRowData] = useState([]);
    const [loader, setLoader] = useState(false);
    const [errorFields, setErrorFields] = useState({});
    const [locationerror, setLocationerror] = useState(false)

    const { handleSubmit } = useForm({});
    const columnDefs = [
        { headerName: appLables.holiday.tableHeader.holidayName, field: "Holiday Name" },
        { headerName: appLables.holiday.tableHeader.date, field: "Date" },
        { headerName: appLables.holiday.tableHeader.day, field: "Day" },
        { headerName: appLables.holiday.tableHeader.action, field: "Action" },
    ];

    useEffect(() => {
        const fetchAllLocations = async () => {
            await
                axios.get(`${END_POINT.ltsUserURL}/api/user/get-all-Office-Location`)
                    .then((response) => {

                        // setLocationList(response.data.data)
                        if (response.data.data.length > 0) {
                            var locdata = response.data?.data.map((item) => ({
                                label: item.location,
                                value: item.id,
                            }))
                            setLocationList(locdata)
                            setSelectedLocations(locdata)
                        }

                    })
                    .catch((error) => {
                        console.log(error)
                    })
        }
        fetchAllLocations();

    }, [])

    const handleHolidaySubmit = () => {
        console.log("function called")
        console.log("holidayName", holidayName)
        console.log("date", selectedDate)
        console.log(selectedLocations, "selected locations");
    }
    const handleHolidayName = (event) => {
        setHolidayName(event.target.value)
    }
    const handleDateChange = (date) => {
        setSelectedDate(date);
        date == null ? setDay('') : setDay(date);
    };
    const handleSelectionChange = (selectedOptions) => {
        setSelectedLocations(selectedOptions);
        setLocationerror(false)
    };

    return (
        <div>
            <Card className="me-2 mb-2">
                <Card.Header className=" cardHeader">
                    <div className="cardHeading">
                        {appLables.holiday.headings.holidayConfiguration}
                    </div>
                </Card.Header>
                <Card.Body>
                    <Card.Text className="px-2">
                        <Form onSubmit={handleSubmit(handleHolidaySubmit)}>
                            <Row className="mb-3">
                                <Col md={5}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                {appLables.holiday.labels.holidayName}:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={6}>
                                            <input
                                                type="text"
                                                className="form-control form-control-sm"
                                                id="holidayName"
                                                placeholder="Holiday Name"
                                                onChange={handleHolidayName}
                                                pattern="[A-Za-z]+"
                                                title="Please enter alphabetic characters only"
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                                <Col md={5}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                {appLables.holiday.labels.location}:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={6}>
                                            <MultiSelectDropDown
                                                className={
                                                    locationerror ? "error-border-multi-select" : ""
                                                }
                                                options={locationList}
                                                updateSelection={handleSelectionChange}
                                                selectedValues={selectedLocations}
                                                hasSelectAll={true}
                                                disableSearch={true}
                                            />
                                        </Col>
                                    </Row>
                                </Col>

                            </Row>
                            <Row className="mb-3">
                                <Col md={5}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                {appLables.holiday.labels.date}:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={6}>
                                            <ReactDatePicker
                                                id="holidayDate"
                                                selected={day}
                                                onChange={handleDateChange}
                                                // filterDate={(date) => {
                                                //   const isWeekend =
                                                //     date.getDay() === 0 || date.getDay() === 6;
                                                //   const formattedDate = date
                                                //     .toISOString()
                                                //     .split("T")[0];
                                                //   const isHoliday =
                                                //     datesOneDayBefore.includes(formattedDate);
                                                //   return !isWeekend && !isHoliday;
                                                // }}
                                                className="custom-datepicker"
                                                placeholderText={" dd/mm/yyyy"}
                                                isClearable
                                                autoComplete="off"
                                            // minDate={}
                                            />
                                        </Col>
                                    </Row>
                                </Col>

                                <Col md={5}>
                                    <Row>
                                        <Col md={6}>
                                        </Col>

                                    </Row>
                                </Col>
                            </Row>
                            <Row className="mb-3">
                                <Col md={5}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                {appLables.holiday.labels.day}:
                                            </label>
                                        </Col>
                                        <Col md={6}>
                                            <input
                                                type="text"
                                                className="form-control form-control-sm"
                                                id="Day"
                                                value={day}
                                                disabled={true}
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                                <Col md={5}>
                                </Col>
                            </Row>
                            <Row className="mb-1" style={{ textAlign: "right" }}>
                                <div>
                                    <button class="compoffApplyButton">
                                        {appLables.generic.buttons.add}
                                    </button>
                                    &emsp;
                                    <button
                                        class="compoffResetButton "
                                        type="button"
                                    // onClick={() => {
                                    //   resetForm();
                                    // }}
                                    >
                                        {appLables.generic.buttons.reset}
                                    </button>
                                    &emsp;
                                </div>
                            </Row>
                            <hr />
                            <div className="applyLeaveTable">
                                <Card className="mt-3 me-2 mb-2">
                                    <Card.Header className="cardHeader">
                                        <div className="cardHeading">
                                            {appLables.holiday.headings.holidayList}
                                        </div>
                                    </Card.Header>
                                    <Card.Body>
                                        <AgGrid
                                            height={window.innerHeight - 385}
                                            rows={rowData}
                                            columns={columnDefs}
                                            rowHeight={35}
                                            headerHeight={40}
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
    )
}

export default HolidayConfiguration