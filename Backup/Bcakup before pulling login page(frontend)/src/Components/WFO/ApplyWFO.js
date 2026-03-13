import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import { Card, Col, Form, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import NotifyUser from "../Notification/NotifyUser";
import END_POINT from "../../END_POINT";
import { apiGet } from "../Util/Api";
import Spinner from "../Spinner/Spinner";
import ReactDatePicker from "react-datepicker";
import { addDays, startOfDay, isSaturday, isSunday,subDays } from 'date-fns';

function ApplyWorkFromOffice() {
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [selectedFromDate, setSelectedFromDate] = useState("");
    const [selectedToDate, setSelectedToDate] = useState("");
    const [location, setLocation] = useState("");
    const [office, setOffice] = useState("");
    const [comments, setComments] = useState("");
    const [capacity, setCapacity] = useState("");
    const [locationList, setLocationList] = useState([]);
    const [officeList, setOfficeList] = useState([]);
    const [approvingAuthorityListLevel1, setApprovingAuthorityListLevel1] =
        useState([]);
    const [approvingAuthorityListLevel2, setApprovingAuthorityListLevel2] =
        useState([]);
    const [approvingAuthorityListLevel3, setApprovingAuthorityListLevel3] =
        useState([]);
    const [approvingAuthorityListLevel4, setApprovingAuthorityListLevel4] =
        useState([]);
    const [selectedScopesForLevel1, setSelectedScopesForLevel1] = useState([]);
    const [selectedScopesForLevel2, setSelectedScopesForLevel2] = useState([]);
    const [selectedScopesForLevel3, setSelectedScopesForLevel3] = useState([]);
    const [selectedScopesForLevel4, setSelectedScopesForLevel4] = useState([]);
    const [level1AuthError, setLevel1AuthError] = useState(false);
    const [level2AuthError, setLevel2AuthError] = useState(false);
    const [level3AuthError, setLevel3AuthError] = useState(false);
    const [level4AuthError, setLevel4AuthError] = useState(false);
    const [holidayDates, setHolidayDates] = useState([]);
    const [rowData, setRowData] = useState([]);
    const [errorFields, setErrorFields] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [load, setLoad] = useState(false);
    const [authorityConstantValue, setAuthorityConstantValue] = useState();
    const [wfoEnableDayConstantValue, setWfoEnableDayConstantValue] = useState(5);
    const [wfoApplyInDayConstantValue, setWfoApplyInDayConstantValue] = useState(5);

    const { handleSubmit } = useForm({});

    const maxLength = 5000;

    const resetApplyWfoForm = () => {
        setFromDate("");
        setToDate("");
        setLocation("");
        setOffice("");
        setCapacity("");
        setComments("");
        setSelectedScopesForLevel1("");
        setSelectedScopesForLevel2("");
        setSelectedScopesForLevel3("");
        setSelectedScopesForLevel4("");
        validateSubmitForm("reset");
        setSelectedFromDate("");
        setSelectedToDate("");
    };

    const handleWorkFromOfficeSubmit = async () => {
        if (validateSubmitForm()) {
            let level1 = selectedScopesForLevel1.map((item) => item.value);
            let level2 = selectedScopesForLevel2.map((item) => item.value);
            let level3 = selectedScopesForLevel3.map((item) => item.value);
            let level4 = selectedScopesForLevel4.map((item) => item.value);
            const data = {
                fromDate: fromDate,
                toDate: toDate,
                officeBuildingId: office,
                userComment: comments,
                managerId: level1,
                accountHeadId: level2,
                indiaHeadId: level3,
                hrHeadId: level4,
            };
            await axios
                .post(`${END_POINT.ltsWFOURL}/api/work-from-office/apply-work-from-office/123`, data)
                .then((response) => {
                    {
                        NotifyUser(
                            appLables.generic.labels.success,
                            response.data.message
                        );
                    }
                    setLoad(!load);
                })
                .catch((error) => console.log(error));
        }
    };

    const validateSubmitForm = (status) => {
        let isValid = true;
        let authorityValidation = approvingAuthorityValidation();
        if (status === "reset") {
            setErrorFields({
                selectedFromDate: false,
                selectedToDate: false,
                location: false,
                office: false,
                comments: false
            });
            setLevel1AuthError(false);
            setLevel2AuthError(false);
            setLevel3AuthError(false);
            setLevel4AuthError(false);
            Object.keys(errorFields).forEach((fieldName) => {
                const element = document.getElementById(fieldName);
                if (element) {
                    element.classList.remove("error-border");
                }
            });
            return isValid;
        }
        if (
            selectedFromDate === "" ||
            selectedToDate === "" ||
            location === "" ||
            office === "" ||
            comments === "" ||
            authorityValidation === false
        ) {
            NotifyUser(
                appLables.generic.labels.error,
                "Please fill mandatory fields"
            );
            isValid = false;
            if (selectedFromDate === "") {
                errorFields.selectedFromDate = true;
                console.log("fromDate is empty");
            }
            if (selectedToDate === "") {
                errorFields.selectedToDate = true;
                console.log("toDate is empty");
            }
            if (location === "") {
                errorFields.location = true;
                console.log("location is empty");
            }
            if (office === "") {
                errorFields.office = true;
                console.log("office is empty");
            }
            if (comments === "") {
                errorFields.comments = true;
                console.log("Comments is empty");
            }
            if (authorityValidation === false) {
                approvingAuthorityErrorHandler();
            }
            isValid = false;

        } else if (validateComments(comments)) {
            NotifyUser(
                appLables.generic.labels.error,
                "Leave description must have maximum 5000 characters"
            );
            isValid = false;
        }
        Object.keys(errorFields).forEach((fieldName) => {
            const element = document.getElementById(fieldName);
            if (element != null && element) {
                if (errorFields[fieldName]) {
                    element.classList.add("error-border");
                } else {
                    element.classList.remove("error-border");
                }
            }
        });
        return isValid;
    };

    const validateComments = (text) => {
        if (text.trim() !== "") {
            setErrorFields({ ...errorFields, comments: false });
            const element = document.getElementById("comments");
            if (element) {
                element.classList.remove("error-border");
            }
        }
        let flag = false;
        if (text.length > maxLength) {
            flag = true;
        }
        setComments(text);
        return flag;
    };

    useEffect(() => {
        const getAllWorkLocations = async () => {
            await axios
                .get(`${END_POINT.ltsUserURL}/api/user/get-all-Office-Location`)
                .then((response) => {
                    setLocationList(response.data.data);
                })
                .catch((error) => console.log(error));
        };
        getAllWorkLocations();
    }, []);
    const getlocationList = () => {
        let optionsSource = [];
        locationList.map((locations) =>
            optionsSource.push({
                key: locations.id,
                value: locations.id,
                text: locations.location,
            })
        );
        return optionsSource;
    };
    const handlelocation = (e, data) => {
        if (data.value) {
            setErrorFields({ ...errorFields, location: false });
            const element = document.getElementById("location");
            element.classList.remove("error-border");
            setLocation(data.value);
        }
    };

    useEffect(() => {
        if (location) {
            const getoffices = async () => {
                try {
                    const response = await apiGet(
                        `${END_POINT.ltsUserURL}/api/user/get-all-building-by-location/${location}`
                    );
                    if (response != null) {
                        setOfficeList(response.data);
                    }
                } catch (error) {
                    console.error(error);
                }
            };
            getoffices();
        }
    }, [location]);

    const getofficesList = () => {
        let optionsSource = [];
        officeList.map((office) =>
            optionsSource.push({
                key: office.id,
                value: office.id,
                text: office.buildingName,
            })
        );
        return optionsSource;
    };
    const handleOffice = (e, data) => {
        if (data.value) {
            setErrorFields({ ...errorFields, office: false });
            const element = document.getElementById("office");
            element.classList.remove("error-border");
            setOffice(data.value);
        }
    };

    useEffect(() => {
        const fetchCapacity = async () => {
            const data = {
                fromDate: fromDate,
                toDate: toDate,
                buildingId: office
            }
            await axios
                .post(`${END_POINT.ltsWFOURL}/api/work-from-office/get-work-from-office-building-capacity`, data)
                .then((response) => {
                    let selectedDates = [];
                    response.data.data.map((item) => {
                        if (item.remainingCapacity <= 0) {
                            selectedDates.push(item.date);
                        }
                    })
                    if (selectedDates.length == 0) {
                        NotifyUser(
                            appLables.generic.labels.success,
                            "Seats are available"
                        );
                    }
                    else {
                        NotifyUser(
                            appLables.generic.labels.success,
                            `seat's are not available for the dates : ${selectedDates}, plz select different office or if you want to apply you will be in the waiting list`
                        );
                    }
                })
                .catch((error) => console.log(error));
        };
        fetchCapacity();
    }, [office, fromDate, toDate])

    useEffect(() => {
        const getHolidayByLocation = async () => {
            //   try {
            //     const response = await axios.get(
            //       `${END_POINT.ltsURL}/holiday/get-holidays-by-location/BANGALORE`
            //     );
            //     const holidays = response.data.data;
            //     const holidayDatesArray = holidays.map(
            //       (holiday) => holiday.holidayDate
            //     );
            //     setHolidayDates(holidayDatesArray);
            //   } catch (error) {
            //     console.error(error);
            //   }
        };
        // getHolidayByLocation();
    }, []);

    useEffect(() => {
        const getAllApprovingAuthorities = async () => {
            await axios
                .get(
                    `${END_POINT.ltsUserURL}/api/user-approver/get-all-user-approver/123`
                )
                .then((response) => {
                    if (response.data.data.approverLevel1 != null) {
                        const userdata = response.data?.data?.approverLevel1.map((item) => ({
                            label: item.firstName,
                            value: item.id,
                        }));
                        setApprovingAuthorityListLevel1(userdata);
                    }
                    if (response.data.data.approverLevel2 != null) {
                        const userdata = response.data?.data?.approverLevel2.map((item) => ({
                            label: item.firstName,
                            value: item.id,
                        }));
                        setApprovingAuthorityListLevel2(userdata);
                    }
                    if (response.data.data.approverLevel3 != null) {
                        const userdata = response.data?.data?.approverLevel3.map((item) => ({
                            label: item.firstName,
                            value: item.id,
                        }));
                        setApprovingAuthorityListLevel3(userdata);
                    }
                    if (response.data.data.approverLevel4 != null) {
                        const userdata = response.data?.data?.approverLevel4.map((item) => ({
                            label: item.firstName,
                            value: item.id,
                        }));
                        setApprovingAuthorityListLevel4(userdata);
                    }
                })
                .catch((error) => console.log(error));
        };
        getAllApprovingAuthorities();
    }, []);

    useEffect(() => {
        const getWfoAuthorityConstantValue = async () => {
            await axios
                .get(
                    `${END_POINT.ltsWFHURL}/work-from-home/get-system-config-by-moduleName-constantName/WFO/WFO_APPROVAL_LEVEL`
                )
                .then((response) => {
                    if (response.data.data != null) {
                        setAuthorityConstantValue(response.data.data.constantValue);
                    }
                })
                .catch((error) => console.log(error));
        };
        getWfoAuthorityConstantValue();
    }, []);

    useEffect(() => {
        const getWfoEnableDayConstantValue = async () => {
            await axios
                .get(
                    `${END_POINT.ltsWFHURL}/work-from-home/get-system-config-by-moduleName-constantName/WFO/WFO_APPLY_ENABLE_DAYS`
                )
                .then((response) => {
                    if (response.data.data != null) {
                        // setWfoEnableDayConstantValue(response.data.data.constantValue);
                    }
                })
                .catch((error) => console.log(error));
        };
        getWfoEnableDayConstantValue();
    }, []);

    useEffect(() => {
        const getWfoEnableInDayConstantValue = async () => {
            await axios
                .get(
                    `${END_POINT.ltsWFHURL}/work-from-home/get-system-config-by-moduleName-constantName/WFO/WFO_APPLY_IN_DAY`
                )
                .then((response) => {
                    if (response.data.data != null) {
                        console.log("response.data.data.constantValue", response.data.data.constantValue)
                        // setWfoApplyInDayConstantValue(response.data.data.constantValue);
                    }
                })
                .catch((error) => console.log(error));
        };
        getWfoEnableInDayConstantValue();
    }, []);

    const handleScopeSelectForLevel1 = (selectedOptions) => {
        setSelectedScopesForLevel1(selectedOptions);
        setLevel1AuthError(false);
    };

    const handleScopeSelectForLevel2 = (selectedOptions) => {
        setSelectedScopesForLevel2(selectedOptions);
        setLevel2AuthError(false);
    };

    const handleScopeSelectForLevel3 = (selectedOptions) => {
        setSelectedScopesForLevel3(selectedOptions);
        setLevel3AuthError(false);
    };

    const handleScopeSelectForLevel4 = (selectedOptions) => {
        setSelectedScopesForLevel4(selectedOptions);
        setLevel4AuthError(false);
    };

    const approvingAuthorityValidation = () => {
        let isValid = true;
        if (authorityConstantValue === 1 && selectedScopesForLevel1.length === 0) {
            return (isValid = false);
        } else if (
            authorityConstantValue === 2 &&
            (selectedScopesForLevel1.length === 0 ||
                selectedScopesForLevel2.length === 0)
        ) {
            return (isValid = false);
        } else if (
            authorityConstantValue === 3 &&
            (selectedScopesForLevel1.length === 0 ||
                selectedScopesForLevel2.length === 0 ||
                selectedScopesForLevel3.length === 0)
        ) {
            return (isValid = false);
        } else if (
            authorityConstantValue === 4 &&
            (selectedScopesForLevel1.length === 0 ||
                selectedScopesForLevel2.length === 0 ||
                selectedScopesForLevel3.length === 0 ||
                selectedScopesForLevel4.length === 0)
        ) {
            return (isValid = false);
        } else {
            return isValid;
        }
    };

    const approvingAuthorityErrorHandler = () => {
        if (authorityConstantValue === 1) {
            if (selectedScopesForLevel1.length === 0) {
                setLevel1AuthError(true);
            }
        } else if (authorityConstantValue === 2) {
            if (selectedScopesForLevel1.length === 0) {
                setLevel1AuthError(true);
            }
            if (selectedScopesForLevel2.length === 0) {
                setLevel2AuthError(true);
            }
        } else if (authorityConstantValue === 3) {
            if (selectedScopesForLevel1.length === 0) {
                setLevel1AuthError(true);
            }
            if (selectedScopesForLevel2.length === 0) {
                setLevel2AuthError(true);
            }
            if (selectedScopesForLevel3.length === 0) {
                setLevel3AuthError(true);
            }
        } else {
            if (selectedScopesForLevel1.length === 0) {
                setLevel1AuthError(true);
            }
            if (selectedScopesForLevel2.length === 0) {
                setLevel2AuthError(true);
            }
            if (selectedScopesForLevel3.length === 0) {
                setLevel3AuthError(true);
            }
            if (selectedScopesForLevel4.length === 0) {
                setLevel4AuthError(true);
            }
        }
    };

    const handleComments = (data) => {
        if (data) {
            setErrorFields({ ...errorFields, comments: false });
            const element = document.getElementById("comments");
            element.classList.remove("error-border");
            setComments(data.target.value);
        }
    };

    const handleFromDateChange = (date) => {
        if (date) {
            setErrorFields({ ...errorFields, selectedFromDate: false });
        }
        const inputDate = new Date(date);
        const year = inputDate.getFullYear();
        const month = String(inputDate.getMonth() + 1).padStart(2, "0");
        const day = String(inputDate.getDate()).padStart(2, "0");
        const formattedDate = `${year}-${month}-${day}`;
        setSelectedToDate("");
        setSelectedFromDate(date);
        setFromDate(formattedDate);
    };

    const handleToDateChange = (date) => {
        if (date) {
            setErrorFields({ ...errorFields, selectedToDate: false });
        }
        const inputDate = new Date(date);
        const year = inputDate.getFullYear();
        const month = String(inputDate.getMonth() + 1).padStart(2, "0");
        const day = String(inputDate.getDate()).padStart(2, "0");
        const formattedDate = `${year}-${month}-${day}`;
        setSelectedToDate(date);
        setToDate(formattedDate);
    };

    const datesOneDayBefore = [];
    for (const holiday of holidayDates) {
        const date = new Date(holiday);
        date.setDate(date.getDate() - 1);
        datesOneDayBefore.push(date.toISOString().split("T")[0]);
    };

    const calculateFromEnabledDates = (wfoEnableDayConstantValue) => {
        const currentDate = startOfDay(new Date());
        let enabledDates = [];
        let date = currentDate;

        while (enabledDates.length < wfoEnableDayConstantValue) {
            if (!isSaturday(date) && !isSunday(date)) {
                enabledDates.push(addDays(date, 0));
            }

            date = addDays(date, 1);
            if (date.getFullYear() < currentDate.getFullYear() - 1) {
                break;
            }
        }
        return enabledDates.reverse();
    };

    const calculateToEnabledDates = (wfoApplyInDayConstantValue) => {
        const dateSelected = startOfDay(selectedFromDate);
        let enabledDates = [];
        let date = dateSelected;

        const currentDate = new Date();

        while (currentDate <= dateSelected) {
            if (!isSaturday(date) && !isSunday(date) && enabledDates.length < wfoApplyInDayConstantValue) {
                enabledDates.push(addDays(date, 0));
            }
            date = addDays(date, 1);

            if (date.getFullYear() < dateSelected.getFullYear() - 1) {
                break;
            }
        }

        return enabledDates.reverse();
    };

    /*  const calculateFromEnabledDates = (wfoEnableDayConstantValue) => {
         const currentDate = startOfDay(new Date());
         let enabledDates = [];
         let date = currentDate;
 
         while (enabledDates.length < wfoEnableDayConstantValue) {
             if (!isSaturday(date) && !isSunday(date)) {
                 enabledDates.push(addDays(date, 0));
             }
 
             date = addDays(date, 1);
             if (date.getFullYear() < currentDate.getFullYear() - 1) {
                 break;
             }
         }
         return enabledDates.reverse();
     };
 
     const calculateToEnabledDates = (wfoApplyInDayConstantValue) => {
         let constDate = startOfDay(new Date());
         let currentDate = startOfDay(selectedFromDate);
         let enabledDates = [];
         let date = currentDate;
 
         while (constDate < currentDate) {
             if (!isSaturday(constDate) && !isSunday(constDate)) {
                 constDate = addDays(constDate, 1);
                 wfoApplyInDayConstantValue = wfoApplyInDayConstantValue - 1;
             } else {
                 constDate = addDays(constDate, 1);
                 currentDate = addDays(constDate, 1);
             }
         }
         while (wfoApplyInDayConstantValue > 0) {
             if (!isSaturday(date) && !isSunday(date)) {
                 enabledDates.push(addDays(date, 0));
                 wfoApplyInDayConstantValue = wfoApplyInDayConstantValue - 1;
 
             }
         
             date = addDays(date, 1);
         
             if (date.getFullYear() < currentDate.getFullYear() - 1) {
                 break;
             }
         
         }
         console.log("currentDate---",currentDate)
         let enabledDates1 = enabledDates.length == 0 ? enabledDates.push(addDays(currentDate, 0)):enabledDates;
         console.log("enabledDates---",enabledDates1)
         return enabledDates1.reverse();
     }; */

    const enabledFromDatesList = calculateFromEnabledDates(wfoEnableDayConstantValue);
    const enabledToDatesList = calculateToEnabledDates(wfoApplyInDayConstantValue);

    const isFromDateEnabled = (date) => enabledFromDatesList.some((enabledDate) => date.getTime() === enabledDate.getTime());

    const isToDateEnabled = (date) => enabledToDatesList.some((enabledDate) => date.getTime() === enabledDate.getTime());


    /*  const isFromDateEnabled = (date) => {
         let endDate = addDays(new Date(), wfoEnableDayConstantValue - 1)
         const isWeekend = date.getDay() === 0 || date.getDay() === 6;
         const formattedDate = date.toISOString().split("T")[0];
         const isHoliday = datesOneDayBefore.includes(formattedDate);
         return (!isWeekend && !isHoliday) && (isSameDay(date, new Date()) || (!isBefore(date, new Date()) && !isAfter(date, endDate)));
     };
 
     const isToDateEnabled = (date) => {
         console.log("wfoApplyInDayConstantValue", wfoApplyInDayConstantValue)
         const endDate = addDays(selectedFromDate, wfoApplyInDayConstantValue - 1)
         const isWeekend =
             date.getDay() === 0 || date.getDay() === 6;
         const formattedDate = date
             .toISOString()
             .split("T")[0];
         const isHoliday =
             datesOneDayBefore.includes(formattedDate);
         return (!isWeekend && !isHoliday) && ((!isBefore(date, selectedFromDate) && (!isAfter(date, endDate))));
     }; */

    useEffect(() => {
        setIsLoading(true);
        const getAllWFORequests = async () => {
            try {
                const response = await apiGet(
                    `${END_POINT.ltsWFOURL}/api/work-from-office/get-work-from-office-history/123`
                );
                if (response.data != null) {
                    setRowData(response.data);
                }
            } catch (error) {
                console.error(error);
            }
            setIsLoading(false);
        };
        getAllWFORequests();
    }, [load]);

    const columnDefs = [
        { headerName: appLables.applyWfo.tableHeader.fromDate, field: "fromDate" },
        { headerName: appLables.applyWfo.tableHeader.toDate, field: "toDate" },
        { headerName: appLables.applyWfo.tableHeader.location, field: "officeCityName" },
        { headerName: appLables.applyWfo.tableHeader.office, field: "officeBuildingName" },
        { headerName: appLables.applyWfo.tableHeader.status, field: "wfoStatus" },
        { headerName: appLables.applyWfo.tableHeader.approverName, field: "approverName" }
    ];

    return (
        <div>
            <Card className="mt-2 me-2">
                <Card.Header className="cardHeader">
                    <div className="cardHeading">{appLables.applyWfo.headings.applyWFO}</div>
                </Card.Header>
                <Card.Body>
                    <Card.Text className="px-2">
                        <Form onSubmit={handleSubmit(handleWorkFromOfficeSubmit)}>
                            <Row className="mb-3">
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label><b>{appLables.applyWfo.labels.fromDate}</b>:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={6}>
                                            {console.log(selectedFromDate)}
                                            <ReactDatePicker
                                                id="selectedFromDate"
                                                selected={selectedFromDate}
                                                onChange={handleFromDateChange}
                                                filterDate={isFromDateEnabled}
                                                className="custom-datepicker"
                                                autoComplete="off"
                                                placeholderText="mm/dd/yyyy"
                                                isClearable
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label><b>{appLables.applyWfo.labels.toDate}</b>:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={6}>
                                            <ReactDatePicker
                                                id="selectedToDate"
                                                selected={selectedToDate}
                                                onChange={handleToDateChange}
                                                filterDate={isToDateEnabled}
                                                autoComplete="off"
                                                placeholderText="mm/dd/yyyy"
                                                isClearable
                                                disabled={!selectedFromDate}
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                            </Row>
                            <Row className="mb-3">
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label><b>{appLables.applyWfo.labels.location}</b>:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={6}>
                                            <SearchableDropDown
                                                name="location"
                                                id="location"
                                                value={location}
                                                options={getlocationList()}
                                                onChange={handlelocation}
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label><b>{appLables.applyWfo.labels.office}</b>:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={6}>
                                            <SearchableDropDown
                                                name="office"
                                                value={office}
                                                id="office"
                                                options={getofficesList()}
                                                onChange={handleOffice}
                                                disabled={!location}
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                            </Row>
                            <Row className="mb-3">
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label><b>{appLables.applyWfo.labels.comments}</b>:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={6}>
                                            <textarea
                                                className="h-100 description rows={4}"
                                                id="comments"
                                                name="comments"
                                                value={comments}
                                                onChange={handleComments}
                                            ></textarea>
                                        </Col>
                                    </Row>
                                </Col>
                                {authorityConstantValue === 1 && (
                                    <Col md={6}>
                                        <Row>
                                            <Col md={5}>
                                                <label>
                                                    <b>Reporting Manager:</b>
                                                    <span className="classification_star">*</span>
                                                </label>
                                            </Col>
                                            <Col md={6}>
                                                <MultiSelectDropDown
                                                    className={
                                                        level1AuthError ? "error-border-multi-select" : ""
                                                    }
                                                    value={selectedScopesForLevel1}
                                                    options={approvingAuthorityListLevel1}
                                                    updateSelection={handleScopeSelectForLevel1}
                                                    selectedValues={selectedScopesForLevel1}
                                                    hasSelectAll={true}
                                                    disableSearch={true}
                                                />
                                            </Col>
                                        </Row>
                                    </Col>
                                )}
                                {authorityConstantValue === 2 && (
                                    <>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={5}>
                                                    <label>
                                                        <b>Reporting Manager:</b>
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={6}>
                                                    <MultiSelectDropDown
                                                        className={
                                                            level1AuthError ? "error-border-multi-select" : ""
                                                        }
                                                        value={selectedScopesForLevel1}
                                                        options={approvingAuthorityListLevel1}
                                                        updateSelection={handleScopeSelectForLevel1}
                                                        selectedValues={selectedScopesForLevel1}
                                                        hasSelectAll={true}
                                                        disableSearch={true}
                                                    />
                                                </Col>
                                            </Row>
                                        </Col>
                                        <Form>
                                            <Row className="mb-3 mt-2">
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>
                                                                <b>Department Head:</b>
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={6}>
                                                            <MultiSelectDropDown
                                                                className={
                                                                    level2AuthError ? "error-border-multi-select" : ""
                                                                }
                                                                value={selectedScopesForLevel2}
                                                                options={approvingAuthorityListLevel2}
                                                                updateSelection={handleScopeSelectForLevel2}
                                                                selectedValues={selectedScopesForLevel2}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                        </Form>
                                    </>
                                )}
                                {authorityConstantValue === 3 && (
                                    <>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={5}>
                                                    <label>
                                                        <b>Reporting Manager:</b>
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={6}>
                                                    <MultiSelectDropDown className={
                                                        level1AuthError ? "error-border-multi-select" : ""
                                                    }
                                                        value={selectedScopesForLevel1}
                                                        options={approvingAuthorityListLevel1}
                                                        updateSelection={handleScopeSelectForLevel1}
                                                        selectedValues={selectedScopesForLevel1}
                                                        hasSelectAll={true}
                                                        disableSearch={true}
                                                    />
                                                </Col>
                                            </Row>
                                        </Col>
                                        <Form>
                                            <Row className="mb-3 mt-2">
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>
                                                                <b>Department Head:</b>
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={6}>
                                                            <MultiSelectDropDown className={
                                                                level2AuthError ? "error-border-multi-select" : ""
                                                            }
                                                                value={selectedScopesForLevel2}
                                                                options={approvingAuthorityListLevel2}
                                                                updateSelection={handleScopeSelectForLevel2}
                                                                selectedValues={selectedScopesForLevel2}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>
                                                                <b>India Head:</b>
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={6}>
                                                            <MultiSelectDropDown className={
                                                                level3AuthError ? "error-border-multi-select" : ""
                                                            }
                                                                value={selectedScopesForLevel3}
                                                                options={approvingAuthorityListLevel3}
                                                                updateSelection={handleScopeSelectForLevel3}
                                                                selectedValues={selectedScopesForLevel3}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                        </Form>
                                    </>
                                )}
                                {authorityConstantValue === 4 && (
                                    <>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={5}>
                                                    <label>
                                                        <b>Reporting Manager:</b>
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={6}>
                                                    <MultiSelectDropDown className={
                                                        level1AuthError ? "error-border-multi-select" : ""
                                                    }
                                                        value={selectedScopesForLevel1}
                                                        options={approvingAuthorityListLevel1}
                                                        updateSelection={handleScopeSelectForLevel1}
                                                        selectedValues={selectedScopesForLevel1}
                                                        hasSelectAll={true}
                                                        disableSearch={true}
                                                    />
                                                </Col>
                                            </Row>
                                        </Col>
                                        <Form>
                                            <Row className="mb-3 mt-2">
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>
                                                                <b>Department Head:</b>
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={6}>
                                                            <MultiSelectDropDown
                                                                className={
                                                                    level2AuthError ? "error-border-multi-select" : ""
                                                                }
                                                                value={selectedScopesForLevel2}
                                                                options={approvingAuthorityListLevel2}
                                                                updateSelection={handleScopeSelectForLevel2}
                                                                selectedValues={selectedScopesForLevel2}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>
                                                                <b>India Head:</b>
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={6}>
                                                            <MultiSelectDropDown className={
                                                                level3AuthError ? "error-border-multi-select" : ""
                                                            }
                                                                value={selectedScopesForLevel3}
                                                                options={approvingAuthorityListLevel3}
                                                                updateSelection={handleScopeSelectForLevel3}
                                                                selectedValues={selectedScopesForLevel3}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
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
                                                                <b>HR Head:</b>
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={6}>
                                                            <MultiSelectDropDown
                                                                className={
                                                                    level4AuthError ? "error-border-multi-select" : ""
                                                                }
                                                                value={selectedScopesForLevel4}
                                                                options={approvingAuthorityListLevel4}
                                                                updateSelection={handleScopeSelectForLevel4}
                                                                selectedValues={selectedScopesForLevel4}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                        </Form>
                                    </>
                                )}
                            </Row>
                            <Row className="mb-1" style={{ textAlign: "right" }}>
                                <div>
                                    <button className="compoffApplyButton" type="submit">{appLables.generic.buttons.apply}</button>
                                    &emsp;
                                    <button className="compoffApplyButton" type="button" onClick={resetApplyWfoForm}>
                                        {appLables.generic.buttons.reset}
                                    </button>
                                    &emsp;
                                </div>
                            </Row>
                        </Form>
                    </Card.Text>
                </Card.Body>
            </Card>
            <Card className="mt-4 me-2">
                <Card.Header className="cardHeader">
                    <div className="cardHeading">
                        {appLables.applyWfo.headings.wfoStatus}
                    </div>
                </Card.Header>
                <Card.Body>
                    <AgGrid
                        height={window.innerHeight - 400}
                        rows={rowData}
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
            <Spinner loading={isLoading} />
        </div>
    )
}

export default ApplyWorkFromOffice;
