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
import { format, parseISO } from "date-fns";

function AdminHolidayConfiguration() {
    const [selectedDate, setSelectedDate] = useState("");
    const [day, setDay] = useState("");
    const [holidayName, setHolidayName] = useState("");
    const [locationList, setLocationList] = useState([])
    const [selectedLocations, setSelectedLocations] = useState([]);
    const [load, setLoad] = useState(false);
    const [rowData, setRowData] = useState([]);
    const [loader, setLoader] = useState(false);
    const [error, setError] = useState(false);
    const [errorFields, setErrorFields] = useState({});
    const [locationerror, setLocationError] = useState(false)
    const [formattedDate, setFormattedDate] = useState("")
    const { handleSubmit } = useForm({});
    const [editButtonClicked, setEditButtonClicked] = useState(false)
    const [createButtonClicked, setCreateButtonClicked] = useState(false)
    const [deleteHolidayModal, setDeleteHolidayModal] = useState(false)
    const [deleteHoliday, setDeleteHoliday] = useState([])
    const [isHolidayActionLoad, setIsHolidayActionLoad] = useState(false)
    const [holidayId, setHolidayId] = useState(false)
    const [holidaydates,setHolidayDates] = useState("")

    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    const columnDefs = [
        { headerName: appLables.holiday.tableHeader.holidayName, field: "holidayName" },
        { headerName: appLables.holiday.tableHeader.date, field: "holidayDate" },
        { headerName: appLables.holiday.tableHeader.day, field: "holidayDay" },
        
        {
            headerName: appLables.holiday.tableHeader.action, field: "Action",
            filter: false,
            sortable: false,
            cellRenderer: (params) => {
                return (
                    <div>

                        <i
                            class="fa fa-edit"
                            style={{ marginRight: "20px", cursor: "pointer" }}
                            aria-hidden="true"
                            onClick={(e) => {
                                resetForm()
                                setHolidayId(params.data.id)
                                setHolidayName(params.data.holidayName)
                                handleEditDate(params.data.holidayDate)
                                console.log(params.data)
                                handleSelectedLocations(params.data.holidayLocation)
                                setEditButtonClicked(true);
                                console.log("edit button clicked", params.data)
                            }}
                        ></i>
                        <i
                            class="fa fa-trash"
                            style={{ marginRight: "20px", cursor: "pointer" }}
                            aria-hidden="true"
                            onClick={(e) => {
                                setDeleteHoliday(params.data);
                                setDeleteHolidayModal(true)
                                console.log("delete button clicked", params.data)
                            }}
                        ></i>
                    </div>
                );
            },
        }
    ];

    const handleSelectedLocations = (userRoles) => {
        console.log(userRoles)
        let userdata = [];
        userRoles.map((item) => {
          userdata.push({
            label: item.location,
            value: item.id,
          });
        });
        handleSelectionChange(userdata);
      };

    const handleEditDate = (date) => {
        setSelectedDate(new Date(date))
        setDay(formatDate(new Date(date)))
    }

    useEffect(() => {
        const fetchAllLocations = async () => {
            await
                axios.get(`${END_POINT.ltsUserURL}/api/user/get-all-Office-Location`)
                    .then((response) => {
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

    useEffect(() => {
        const getAllHolidays = async () => {
            await axios
                .get(`${END_POINT.holidayURL}/holiday/get-all-holiday`)
                .then((response) => {
                    console.log("lll")
                    console.log(response.data.data)
                    if (response.data.data.length > 0) {
                        setHolidayDates(response.data?.data.map((item)=>({
                            Date: item.holidayDate
                        })))
                    }
                    setRowData(response.data.data)
                })
                .catch((error) => {
                    console.log(error)
                })
        }
        getAllHolidays()
    }, [isHolidayActionLoad])

    const handleDeleteHoliday = async () => {
        let data = {
            id: deleteHoliday.id,
            holidayName: "",
            holidayDate: "",
            holidayDay: ""

        }
        await axios
            .post(`${END_POINT.holidayURL}/holiday/delete-holiday/123`, data)
            .then((response) => {
                NotifyUser(
                    appLables.generic.labels.success, response.data.message
                )
                setIsHolidayActionLoad(!isHolidayActionLoad)
                console.log(response)
            })
            .catch((error) => {
                NotifyUser(
                    appLables.generic.labels.error, error.message
                )
                console.log(error)
            })
    }

    const handleHolidaySubmit = async () => {

        if (validateForm()) {
            if(createButtonClicked){
                let locations = selectedLocations.map((locations) => ({
                    id: locations.value
                }))
                let data = {
                    holidayDate: dateFormatChange(selectedDate),
                    holidayDay: day,
                    holidayName: holidayName,
                    holidayLocation: locations
                }
                console.log(data)
                await
                    axios.post(`${END_POINT.holidayURL}/holiday/add-holiday/${localStorage.getItem("LoggedInUser")}`, data)
                        .then((response) => {
                            if(response.data.message == "Holiday created successfully"){
                                NotifyUser(appLables.generic.labels.success, response.data.message)
                                setIsHolidayActionLoad(!isHolidayActionLoad)
                                resetForm()
                            }
                            else if(response.data.message == "Holiday already exists"){
                                NotifyUser(appLables.generic.labels.warn, response.data.message)
                            }
                            else{
                                NotifyUser(appLables.generic.labels.error, response.data.message)
                            }
                         
                        }).catch((error) => {
                            console.log(error)
                        })
                        setCreateButtonClicked(false);
            
            }
        
        if(editButtonClicked){
            let locations = selectedLocations.map((locations) => ({
                id: locations.value
            }))
            let data = {
                id: holidayId,
                holidayDate: dateFormatChange(selectedDate),
                holidayDay: day,
                holidayName: holidayName,
                holidayLocation: locations
            }
            console.log(data)
            await
                axios.post(`${END_POINT.holidayURL}/holiday/update-holiday/${localStorage.getItem("LoggedInUser")}`, data)
                    .then((response) => {
                        if(response.data.message == "Holiday updated successfully"){
                            NotifyUser(appLables.generic.labels.success, response.data.message)
                            setIsHolidayActionLoad(!isHolidayActionLoad)
                            resetForm()
                        }
                        else if(response.data.message == "Holiday with the same date already exists"){
                            NotifyUser(appLables.generic.labels.warn, response.data.message)
                        }
                        else{
                            NotifyUser(appLables.generic.labels.error, response.data.message)
                        }
                     
                    }).catch((error) => {
                        console.log(error)
                    })
                    setEditButtonClicked(false);
        }
    }

    }

    const handleHolidayName = (event) => {
        setHolidayName(event.target.value)
        setErrorFields({
            ...errorFields,
            holidayName: false,
        });
        const element = document.getElementById("holidayName");
        element.classList.remove("error-border");
    }

    const formatDate = (date) => {
        return date ? format(typeof date === 'string' ? parseISO(date) : date, 'EEEE') : '';
    }
    const dateFormatChange = (date) => {
        if (date) {
            setErrorFields({ ...errorFields, selectedDate: false });
        }
        const inputDate = new Date(date);
        const year = inputDate.getFullYear();
        const month = String(inputDate.getMonth() + 1).padStart(2, "0");
        const day = String(inputDate.getDate()).padStart(2, "0");
        const formattedDate = `${year}-${month}-${day}`;
        console.log(formattedDate);
        return formattedDate;
    };

    const isDateEnabled = (date) => {
        console.log("date....",date)
        const isWeekend =
            date.getDay() === 0 || date.getDay() === 6;
        const formattedDate = date
            .toISOString()
            .split("T")[0];
        
        const isHoliday = Object.values(holidaydates)
        return (!isWeekend || !isHoliday);
    };

    const handleDateChange = (date) => {
        setSelectedDate(date);
        setDay(formatDate(date));
    }

    const handleSelectionChange = (selectedOptions) => {
        setSelectedLocations(selectedOptions);
        setLocationError(false)
    }

    // const resetForm = () => {
    //     setSelectedDate("");
    //     setHolidayName("")
    //     setDay("")
    //     setSelectedLocations([])
    //     setErrorFields({
    //         holidayName: false,
    //         selectedDate: false,
    //     });
    //     setEditButtonClicked(false)
    // }

    const resetForm = (e) => {
        setSelectedDate("");
        setHolidayName("")
        setDay("")
        setSelectedLocations([])
        setCreateButtonClicked(false)
        setEditButtonClicked(false)
        resetFormErrors();
      };
    
      const resetFormErrors = (e) => {
        setErrorFields({
            holidayName: false,
            selectedDate: false,
        });
        setLocationError(false)
        const fields = [
          "holidayName",
          "selectedDate",
        ];
    
        fields.forEach((fieldName) => {
          const element = document.getElementById(fieldName);
          if (element) {
            element.classList.remove("error-border");
          }
        });
      };

    const validateForm = () => {
        let isValid = true;
        let locationValidation = locationListValidation()

        if (
            holidayName === "" ||
            selectedDate === null || selectedDate === "" ||
            day === "" ||
            locationValidation === false
        ) {
            NotifyUser(
                appLables.generic.labels.error,
                "Please fill mandatory fields"
            );
            if (holidayName === "") {
                errorFields.holidayName = true;
            }
            if (selectedDate === null || selectedDate === "") {
                errorFields.selectedDate = true;
            }
            if (locationValidation === false) {
                locationErrorHandler()
            }
            isValid = false;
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
    }

    const locationListValidation = () => {
        let isValid = true;
        if (selectedLocations.length === 0) {
            return (isValid = false);
        }
        return isValid;
    }
    const locationErrorHandler = () => {
        if (selectedLocations.length === 0) {
            setLocationError(true)
        }
    }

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
                                                value={holidayName}
                                                onChange={handleHolidayName}
                                                pattern="[A-Za-z ]+"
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
                                                id="selectedDate"
                                                name="selectedDate"
                                                showIcon={true}
                                                selected={selectedDate}
                                                filterDate={isDateEnabled}
                                                onChange={(date) => {
                                                    handleDateChange(date)
                                                    setErrorFields({
                                                        ...errorFields,
                                                        selectedDate: false,
                                                    });
                                                    const element = document.getElementById("selectedDate");
                                                    element.classList.remove("error-border");
                                                }
                                                }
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
                                    { editButtonClicked ?<button class="compoffApplyButton"
                                      onClick={() => {
                                        setEditButtonClicked(true);
                                      }}>
                                        {appLables.generic.buttons.update}
                                    </button>
                                    :
                                    <button class="compoffApplyButton"    onClick={() => {
                                        setCreateButtonClicked(true);
                                      }}>
                                        {appLables.generic.buttons.add}
                                    </button>
                                    }
                                    &emsp;
                                    <button
                                        class="compoffResetButton "
                                        type="button"
                                        onClick={() => {
                                            resetForm();
                                        }}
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
                                            rowHeight={50}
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
            <Modal
                id="delete"
                show={deleteHolidayModal}
                onHide={() => setDeleteHolidayModal(false)}
                centered
            >
                <ModalHeader>Delete Holiday</ModalHeader>
                <ModalBody className="p-3">
                    <text>Are you sure you want to delete this leave?</text>
                </ModalBody>
                <ModalFooter>
                    <Button
                        variant="primary"
                        className="mr-1 btn-xs"
                        onClick={(e) => {
                            handleDeleteHoliday()
                            setDeleteHolidayModal(false)
                        }}
                    >
                        Yes
                    </Button>
                    <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => setDeleteHolidayModal(false)}
                    >
                        No
                    </Button>
                </ModalFooter>
            </Modal>
            {/* <Spinner loading={isLoading} /> */}

        </div>
    )
}

export default AdminHolidayConfiguration