import React, { useEffect, useState } from 'react'
import { Card, Col, Form, Row } from 'react-bootstrap'
import { appLables } from '../../LabelConfig'
import axios from 'axios';
import END_POINT from '../../END_POINT';
import AgGrid from '../AgGrid/AgGrid';
import SearchableDropDown from '../CommonComponents/SearchableDropDown';

function ShiftResource() {

    const [manager, setManager] = useState("");
    const [managerList, setManagerList] = useState([]);
    const [employee, setEmployee] = useState("");
    const [employeeList, setEmployeeList] = useState([]);
    const [enterText, setEnterText] = useState("");
    const [loggedInRole, setLoggedInRole] = useState(localStorage.getItem("loggedInRole"));
    const [rowData, setRowData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const columnDefs = [
        {
            headerName: appLables.shiftResource.tableHeader.addToShiftResource,
            // field: "addToShiftResources"
        },
        {
            headerName: appLables.shiftResource.tableHeader.empCode,
            field: "empCode"
        },
        {
            headerName: appLables.shiftResource.tableHeader.name,
            field: "fullName"
        },
        {
            headerName: appLables.shiftResource.tableHeader.email,
            field: "email"
        },
        {
            headerName: appLables.shiftResource.tableHeader.managerName,
            field: "username"
        },
    ];

    // useEffect(() => {
    //     setIsLoading(true);
    //     const fetchColumnDetails = async () => {
    //         await axios
    //             .get(`${END_POINT.ltsUserURL}/api/user/get-all-users`)
    //             .then((response) => {
    //                 const users = response.data.data.map((userData) => ({
    //                     empCode: userData.empCode,
    //                     fullName: userData.firstName + " " + userData.lastName,
    //                     email: userData.email,
    //                     username: userData.username,
    //                 }));
    //                 console.log(users, "get-all-users");
    //                 setRowData(users);
    //                 setIsLoading(false);
    //             })
    //             .catch((error) => console.error(error));
    //     }
    //     fetchColumnDetails();
    // }, []);

    useEffect(() => {
        const getAllManagers = async () => {
            // const selectedUser = localStorage.getItem("firstName")+ " " + localStorage.getItem("lastName");

            if (loggedInRole === "Project Manager") {
                const selectedUser = {
                    id: localStorage.getItem("userId"),
                    empCode: localStorage.getItem("empCode"),
                    firstName: localStorage.getItem("firstName"),
                    lastName: localStorage.getItem("lastName"),
                };
                setManagerList([selectedUser]);
                setManager(selectedUser.empCode);
                getManagerEmployeesList(selectedUser.empCode);
            } else {
                await axios
                    .get(`${END_POINT.ltsUserURL}/api/user-approver/get-all-approvers`)
                    .then((response) => {
                        console.log(response.data.data, "getAllManagers");
                        setManagerList(response.data.data);
                    })
                    .catch((error) => console.error(error));
            }
        }
        getAllManagers();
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

    const getManagersList = () => {
        const optionSource = managerList.map((manager) => ({
            key: manager.id,
            value: manager.empCode,
            text: manager.firstName + " " + manager.lastName,
        }));
        return optionSource;
    }

    const getEmployeesList = () => {
        const optionSource = employeeList.map((employee) => ({
            key: employee.id,
            value: employee.empCode,
            text: employee.firstName + " " + employee.lastName,
        }));
        return optionSource;
    }

    // const getManagersList = () => {
    //     const optionSource = employeeList.map((employee) => ({
    //         key: employee.id,
    //         value: employee.empCode,
    //         text: employee.firstName + " " + employee.lastName,
    //     }));
    //     return optionSource;
    // }

    const resetForm = () => {
        setManager("");
        setEmployee("");
        setEnterText("");
    }

    const handleManagerChange = (e, data) => {
        setEmployee("");
        if (data.value) {
            setManager(data.value);
            if (loggedInRole === "Department Head") {
                getDepartmentHeadEmployeesList(data.value);
            } else {
                getManagerEmployeesList(data.value);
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

    return (
        <div>
            <Card className='me-2 mt-2'>
                <Card.Header className='cardHeader'>
                    <div className="cardHeading">
                        {appLables.shiftResource.headings.shiftResources}
                    </div>
                </Card.Header>
                <Card.Body>
                    <Card.Text className='px-2'>
                        <Form>
                            <Row className='mt-3'>
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                {appLables.shiftResource.headings.selectManager}:
                                            </label>
                                        </Col>
                                        <Col md={7}>
                                            <SearchableDropDown
                                                name="manager"
                                                id="manager"
                                                value={manager}
                                                options={getManagersList()}
                                                onChange={handleManagerChange}
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                {appLables.shiftResource.headings.selectEmployee}:
                                            </label>
                                        </Col>
                                        <Col md={7}>
                                            <SearchableDropDown
                                                name="employee"
                                                id="employee"
                                                value={employee}
                                                options={getEmployeesList()}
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
                                                {appLables.shiftResource.headings.selectText}:
                                            </label>
                                        </Col>
                                        <Col md={7}>
                                            <input
                                                className='form-control form-control-sm'
                                                type='text'
                                                placeholder='Search Text'
                                                value={enterText}
                                                onChange={(e) => setEnterText(e.target.value)}
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                                <Col md={6}>
                                    <div style={{ textAlign: "right" }}>
                                        <button type='submit' className='compoffApplyButton'>
                                            {appLables.generic.labels.search}
                                        </button>
                                        &emsp;
                                        <button type='button' className='compoffResetButton' onClick={resetForm}>
                                            {appLables.generic.buttons.reset}
                                        </button>
                                    </div>
                                </Col>
                            </Row>
                        </Form>
                    </Card.Text>
                </Card.Body>
            </Card>
            <hr />
            <Card className='me-2 mt-2'>
                <Card.Header className="cardHeader">
                    <div className="cardHeading">
                        {appLables.shiftResource.headings.shiftResources}
                    </div>
                </Card.Header>
                <Card.Body>
                    <Card.Text className='px-2'>
                        <Form>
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
                            <Row className='mt-4'>
                                <div style={{ textAlign: "right" }}>
                                    <button type="submit" className='compoffApplyButton'>
                                        {appLables.shiftResource.button.save}
                                    </button>
                                    &emsp;
                                    <button type="button" className='compoffResetButton'>
                                        {appLables.generic.buttons.cancel}
                                    </button>
                                </div>
                            </Row>
                        </Form>
                    </Card.Text>
                </Card.Body>
            </Card>
        </div>
    )
}

export default ShiftResource