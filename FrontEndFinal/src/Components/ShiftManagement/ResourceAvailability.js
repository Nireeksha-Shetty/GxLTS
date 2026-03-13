import React, { useEffect, useState } from 'react'
import { Card, Col, Row } from 'react-bootstrap'
import { appLables } from '../../LabelConfig'
import SearchableDropDown from '../CommonComponents/SearchableDropDown'
import axios from 'axios';
import END_POINT from '../../END_POINT';
import AgGrid from '../AgGrid/AgGrid';

function ResourceAvailability() {

    const [manager, setManager] = useState("");
    const [managerList, setManagerList] = useState([]);
    const [employee, setEmployee] = useState("");
    const [employeeList, setEmployeeList] = useState([]);
    const [searchByText, setSearchByText] = useState("");
    const [rowData, setRowData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const columnDefs = [
        {
            headerName: appLables.resourceAvailability.tableHeader.department,
            field: "department",
        },
        {
            headerName: appLables.resourceAvailability.tableHeader.resourceName,
            field: "name",
        },
        {
            headerName: appLables.resourceAvailability.tableHeader.shiftTime,
            field: "shiftTime",
        },
        {
            headerName: appLables.resourceAvailability.tableHeader.email,
            field: "email",
        },
        {
            headerName: appLables.resourceAvailability.tableHeader.contactNumber,
            field: "contactNumber",
        },
    ];

    useEffect(() => {
        const getManagersList = async () => {
            await axios
                .get(`${END_POINT.ltsUserURL}/api/user-approver/get-all-approvers`)
                .then((response) => {
                    setManagerList(response.data.data);
                    console.log(managerList)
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

    const handleManagerChange = (e, data) => {
        setEmployee("");
        if (data.value) {
            setManager(data.value);
            if (localStorage.getItem("loggedInRole") === "Project Manager") {
                getManagerEmployeesList(data.value);
            }
            if (localStorage.getItem("loggedInRole") === "Department Head") {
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
    
    useEffect(() => {
        setIsLoading(true);
        if (employee) {
            const getRowData = async () => {
                await axios
                    .get(`${END_POINT.ltsUserURL}/api/user/get-user-by-empCode/${employee}`)
                    .then((response) => {
                        const users = [{
                            department: response.data.data.department,
                            name: response.data.data.firstName + " " + response.data.data.lastName,
                            shiftTime: response.data.data.shiftTime,
                            email: response.data.data.email,
                            contactNumber: response.data.data.dob,
                        }];
                        setRowData(users);
                        setIsLoading(false);
                    })
                    .catch((error) => console.error(error));
            }
            getRowData();
        }
    }, [employee]);

    const resetForm = () => {
        setManager("");
        setEmployee("");
        setSearchByText("");
        setRowData([]);
    }

  return (
    <div>
        <Card className='me-2 mt-2'>
            <Card.Header className='cardHeader'>
                <div className="cardHeading">
                    {appLables.resourceAvailability.headings.resourcesAvailability}
                </div>
            </Card.Header>
            <Card.Body>
                <Card.Text className='px-2'>
                    <Row className='mt-3'>
                        <Col md={6}>
                            <Row>
                                <Col md={5}>
                                    <label>
                                        {appLables.resourceAvailability.labels.manager}:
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
                                        {appLables.resourceAvailability.labels.employee}:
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
                                        {appLables.resourceAvailability.labels.searchByText}:
                                    </label>
                                </Col>
                                <Col md={7}>
                                    <input
                                        type='text'
                                        className='form-control form-control-sm'
                                        placeholder='Search Text'
                                        name='searchByText'
                                        id='searchByText'
                                        value={searchByText}
                                        onChange={(e) => setSearchByText(e.target.value)}
                                    />
                                </Col>
                            </Row>
                        </Col>
                        <Col md={6}>
                            <Row>
                                <div style={{ textAlign: "right" }}>
                                    <button type='submit' className='compoffApplyButton'>
                                        {appLables.resourceAvailability.buttons.search}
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
            </Card.Body>
        </Card>
        <hr/>
        <Card className='me-2 mt-2'>
            <Card.Header className='cardHeader'>
                <div className="cardHeading">
                    {appLables.resourceAvailability.headings.resourcesAvailability}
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

export default ResourceAvailability