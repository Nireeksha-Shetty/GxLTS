import React, { useEffect, useRef, useState } from 'react'
import { Card, Col, Form, Row } from 'react-bootstrap'
import { appLables } from '../../LabelConfig'
import SearchableDropDown from '../CommonComponents/SearchableDropDown'
import axios from 'axios';
import END_POINT from '../../END_POINT';
import AgGrid from '../AgGrid/AgGrid';
import { useForm } from 'react-hook-form';
import NotifyUser from '../Notifications/NotifyUser';

function AssignShift() {

    const [loggedInRole, setLoggedInRole] = useState(localStorage.getItem("loggedInRole"));
    const [shift, setShift] = useState("General Shifts");
    const [manager, setManager] = useState("");
    const [managerList, setManagerList] = useState([]);
    const [employee, setEmployee] = useState("");
    const [employeeList, setEmployeeList] = useState([]);
    const [year, setYear] = useState(new Date().getFullYear());
    const [yearsList, setYearsList] = useState([]);
    const [month, setMonth] = useState(new Date().toLocaleString('default', { month: 'long' }));
    const monthList = [
        { key: 1, value: "January" },
        { key: 2, value: "February" },
        { key: 3, value: "March" },
        { key: 4, value: "April" },
        { key: 5, value: "May" },
        { key: 6, value: "June" },
        { key: 7, value: "July" },
        { key: 8, value: "August" },
        { key: 9, value: "September" },
        { key: 10, value: "October" },
        { key: 11, value: "November" },
        { key: 12, value: "December" },
    ]
    const [rowData, setRowData] = useState([]);
    const [cardHeading, setCardHeading] = useState(`${month} - ${year}`);
    const [columnDefs, setColumnDefs] = useState([]);
    const [errorFields, setErrorFields] = useState({});
    const [error, setError] = useState(false);
    const { handleSubmit } = useForm({});
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;

    useEffect(() => {
        const currentYear = year ? year : currentDate.getFullYear();
        setYearsList(Array.from({ length: 10 }, (_, index) => currentYear - index));
        setColumnDefs(generateGridColumns(currentDate.getFullYear(), currentDate.getMonth() + 1));
    }, []);

    const generateGridColumns = (year, month) => {
        const daysInMonth = new Date(year, month, 0).getDate();
        const columns = [
            { headerName: 'Name/Date', field: 'name', width: 150, pinned: 'left' },
            ...Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const getCurrentDate = new Date(year, month - 1, day);
                const dayName = getCurrentDate.toLocaleDateString('default', { weekday: 'short' }).slice(0,3);
                const columnHeader = `${getCurrentDate.getDate()}\n${dayName}`;
                return {
                    headerName: columnHeader,
                    field: `day${day}`,
                    sortable: true,
                    filter: false,
                };
            }),
        ];
        return columns;
    };

    useEffect(() => {
        const getManagersList = async () => {
            await axios
                .get(`${END_POINT.ltsUserURL}/api/user/get-all-users`)
                .then((response) => {
                    setManagerList(response.data.data);
                })
                .catch((error) => console.error(error));
        }
        getManagersList();
    }, []);

    const getManagerEmployeesList = async (empCode) => {
        await axios
            .get(`${END_POINT.ltsUserURL}/api/user-approver/get-all-employee-for-approver/${empCode}`)
            .then((response) => {
                setEmployeeList(response.data.data);
            })
            .catch((error) => console.error(error));
    }

    const getDepartmentHeadEmployeesList = async (empCode) => {
        await axios
            .get(`${END_POINT.ltsUserURL}/api/user-approver/get-all-employee-for-department-head/${empCode}`)
            .then((response) => {
                setEmployeeList(response.data.data);
            })
            .catch((error) => console.error(error));
    }

    const getAllManagers = () => {
        const optionSource = managerList.map((manager) => ({
            key: manager.id,
            value: manager.empCode,
            text: manager.firstName + " " + manager.lastName,
        }));
        return optionSource;
    }

    const getAllEmployees = () => {
        const optionSource = employeeList.map((employee) => ({
            key: employee.id,
            value: employee.empCode,
            text: employee.firstName + " " + employee.lastName,
        }));
        return optionSource;
    }

    const getMonths = () => {
        if (year === currentYear) {
            const filteredMonthList = monthList.slice(0, currentMonth);
            return filteredMonthList.map((month) => ({
                key: month.id,
                value: month.value,
                text: month.value,
            }));
        } else {
            return monthList.map((month) => ({
                key: month.id,
                value: month.value,
                text: month.value,
            }));
        }
    }

    const getYears = () => {
        const optionSource = yearsList.map((year) => ({
            key: year,
            value: year,
            text: year,
        }));
        return optionSource;
    }

    const handleManagerChange = (e, data) => {
        setEmployee("");
        if(data.value) {
            setManager(data.value);
            if (loggedInRole === "Project Manager") {
                getManagerEmployeesList(data.value);
            }
            if (loggedInRole === "Department Head") {
                getDepartmentHeadEmployeesList(data.value);
            }
        } else {
            setManager("");
        }
    }

    const handleEmployeeChange = (e, data) => {
        if (data.value) {
            setEmployee(data.value);
        } else {
            setEmployee("");
        }
    }

    const handleYearChange = (e, data) => {
        setYear(data.value);
    }

    const handleMonthChange = (e) => {
        setMonth(e.target.innerText);
    }

    const handleShiftChange = (e) => {
        setShift(e.target.value);
    }

    const resetForm = () => {
        setManager("");
        setEmployee("");
        setYear(currentDate.getFullYear());
        setMonth(currentDate.toLocaleString('default', { month: 'long' }));
        setColumnDefs(generateGridColumns(currentDate.getFullYear(), currentDate.getMonth() + 1));
        setCardHeading(`${currentDate.toLocaleString('default', { month: 'long' })} - ${currentDate.getFullYear()}`);
        validateForm("reset");
    }

    const getNumericMonth = (monthString) => {
        const monthObject = monthList.find((month) => month.value === monthString);
        console.log(monthObject, "monthObject");
        return monthObject ? monthObject.key : null;
    };

    const handleSearch = () => {
        if (validateForm()) {
            const monthToDisplay = month || currentDate.toLocaleString('default', { month: 'long' });
            const yearToDisplay = year || currentDate.getFullYear();
            setCardHeading(`${monthToDisplay} - ${yearToDisplay}`);
            const updatedColumns = generateGridColumns(year, getNumericMonth(month));
            setColumnDefs(updatedColumns);
        }
    }

    const validateForm = (status) => {
        let isValid = true;
        let hasError = false;
        let errorMessage;
        if (status === "reset") {
            setErrorFields({
                manager: false,
                employee: false,
                year: false,
                month: false,
            });
            Object.keys(errorFields).forEach((fieldName) => {
                const element = document.getElementById(fieldName);
                if (element) {
                    element.classList.remove("error-border");
                }
            });
            return isValid;
        }
        if (
            manager === "" ||
            employee === "" ||
            year === "" ||
            month === ""
        ) {
            Object.assign(errorFields, {
                manager: manager === "",
                employee: employee === "",
                year: year === "",
                month: month === "",
            });
            errorMessage = "Please fill mandatory details";
            isValid = false;
        }
        setError(hasError);
        NotifyUser(appLables.generic.labels.error, errorMessage);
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

  return (
    <div>
        <Card className='me-2 mt-2'>
            <Card.Header className='cardHeader'>
                <div className="cardHeading">
                    {appLables.assignShift.headings.shiftAssignment}
                </div>
            </Card.Header>
            <Card.Body>
                <Form onSubmit={handleSubmit(handleSearch)}>
                    <Card.Text className='px-2'>
                        <Row className='mt-3'>
                            <Col md={6}>
                                <Row>
                                    <Col md={5}>
                                        <label>
                                            {appLables.assignShift.headings.manager}:
                                            <span className="classification_star">*</span>
                                        </label>
                                    </Col>
                                    <Col md={7}>
                                        <SearchableDropDown
                                            name="manager"
                                            id="manager"
                                            value={manager}
                                            options={getAllManagers()}
                                            onChange={handleManagerChange}
                                        />
                                    </Col>
                                </Row>
                            </Col>
                            <Col md={6}>
                                <Row>
                                    <Col md={5}>
                                        <label>
                                            {appLables.assignShift.headings.employee}:
                                            <span className="classification_star">*</span>
                                        </label>
                                    </Col>
                                    <Col md={7}>
                                        <SearchableDropDown
                                            name="employee"
                                            id="employee"
                                            value={employee}
                                            options={getAllEmployees()}
                                            onChange={handleEmployeeChange}
                                            disabled={!manager}
                                        />
                                    </Col>
                                </Row>
                            </Col>
                        </Row>
                        <Row className='mt-4'>
                            <Col md={6}>
                                <Row>
                                    <Col md={5}>
                                        <label>
                                            {appLables.assignShift.headings.year}:
                                            <span className="classification_star">*</span>
                                        </label>
                                    </Col>
                                    <Col md={7}>
                                        <SearchableDropDown
                                            name="year"
                                            id="year"
                                            value={year}
                                            options={getYears()}
                                            onChange={handleYearChange}
                                        />
                                    </Col>
                                </Row>
                            </Col>
                            <Col md={6}>
                                <Row>
                                    <Col md={5}>
                                        <label>
                                            {appLables.assignShift.headings.month}:
                                            <span className="classification_star">*</span>
                                        </label>
                                    </Col>
                                    <Col md={7}>
                                        <SearchableDropDown
                                            name="month"
                                            id="month"
                                            value={month}
                                            options={getMonths()}
                                            onChange={handleMonthChange}
                                        />
                                    </Col>
                                </Row>
                            </Col>
                        </Row>
                        <Row className='mt-4'>
                            {loggedInRole === 'Admin 1' && (
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                <input
                                                    className='form-check-input'
                                                    type='radio'
                                                    name='generalShifts'
                                                    id='generalShifts'
                                                    value='General Shifts'
                                                    checked={shift === 'General Shifts'}
                                                    onChange={handleShiftChange}
                                                />&emsp;
                                                {appLables.shiftTimings.headings.generalShifts}
                                            </label>
                                        </Col>
                                        <Col md={6}>
                                            <label>
                                                <input
                                                    className='form-check-input'
                                                    type='radio'
                                                    name='accountSpecificShifts'
                                                    id='accountSpecificShifts'
                                                    value='Account Specific Shifts'
                                                    checked={shift === 'Account Specific Shifts'}
                                                    onChange={handleShiftChange}
                                                />&emsp;
                                                {appLables.shiftTimings.headings.accountSpecificShifts}
                                            </label>
                                        </Col>
                                    </Row>
                                </Col>
                            )}
                            <Col>
                                <Row>
                                    <div style={{ textAlign: "right" }}>
                                        <button type='submit' className='compoffApplyButton'>
                                            {appLables.assignShift.button.search}
                                        </button>
                                        &emsp;
                                        <button type='button' className='compoffResetButton' onClick={resetForm}>
                                            {appLables.generic.buttons.reset}
                                        </button>
                                    </div>
                                </Row>
                            </Col>
                        </Row>
                    </Card.Text>
                </Form>
            </Card.Body>
        </Card>
        <Card className='me-2 mt-2'>
            <Card.Header className='cardHeader'>
                <div className="cardHeading" style={{ textAlign: "center" }}>
                    {cardHeading}
                </div>
            </Card.Header>
            <Card.Body>
                <Card.Text className='px-2'>
                    <AgGrid
                        height={window.innerHeight - 304}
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
                </Card.Text>
            </Card.Body>
        </Card>
    </div>
  )
}

export default AssignShift