import React, { useRef, useState } from 'react'
import { Card, Col, Form, Row } from 'react-bootstrap'
import { appLables } from '../../LabelConfig'
import SearchableDropDown from '../CommonComponents/SearchableDropDown';
import AgGrid from '../AgGrid/AgGrid';
import * as XLSX from 'xlsx';
import NotifyUser from '../Notifications/NotifyUser';
import { useForm } from 'react-hook-form';
import { SketchPicker } from 'react-color';

function ShiftMaster() {

    const [shift, setShift] = useState("General Shifts");
    const [shiftName, setShiftName] = useState("");
    const [accountName, setAccountName] = useState("");
    const accountNameList = [
        { id: 1, value: "Eagle" },
        { id: 2, value: "Product" },
        { id: 3, value: "Cheetah" },
        { id: 4, value: "Jaguar" },
        { id: 5, value: "Condor" },
        { id: 6, value: "Minerva" },
        { id: 7, value: "New Moon" },
    ]
    // const [selectedPreference, setSelectedPreference] = useState({});
    const [preference, setPreference] = useState("");
    const preferenceList = [
        { id: 1, value: "IST" },
        { id: 2, value: "EST" },
    ];
    const [fromHour, setFromHour] = useState("");
    const [fromMinute, setFromMinute] = useState("");
    const [toHour, setToHour] = useState("");
    const [toMinute, setToMinute] = useState("");
    const [color, setColor] = useState("");
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [rowData, setRowData] = useState([
    ]);
    const gridRef = useRef(null);
    const [error, setError] = useState(false);
    const [errorFields, setErrorFields] = useState({});
    const { handleSubmit } = useForm({});

    const columnDefs = [
        {
            headerName: appLables.shiftTimings.tableHeader.shiftName,
            field: "shiftName",
            colId: "shiftName",
        },
        {
            headerName: appLables.shiftTimings.tableHeader.startTimeIST,
            field: "fromTime",
            colId: "startTimeIST",
        },
        {
            headerName: appLables.shiftTimings.tableHeader.endTimeIST,
            field: "toTime",
            colId: "endTimeIST",
        },
        {
            headerName: appLables.shiftTimings.tableHeader.startTimeEST,
            field: "fromTime",
            colId: "startTimeEST",
        },
        {
            headerName: appLables.shiftTimings.tableHeader.endTimeEST,
            field: "toTime",
            colId: "endTimeEST"
        },
        {
            headerName: appLables.shiftTimings.tableHeader.preference,
            field: "preference",
            colId: "preference",
        },
        {
            headerName: appLables.shiftTimings.tableHeader.color,
            field: "color",
            colId: "color",
        },
        // {
        //     headerName: appLables.shiftTimings.tableHeader.action,
        //     field: "action",
        //     colId: "action",
        // },
        {
            headerName: "Modify",
            cellRenderer: (params) => {
                return (
                    <div>
                        <i
                            class="fa fa-edit"
                            style={{ marginRight: "20px", cursor: "pointer" }}
                            aria-hidden="true"
                            onClick={(e) => {
                                //   setUserProfileTabOpen(true);
                                //   setUserContactTabOpen(true);
                                //   setUserAddressTabOpen(true);
                                //   switchToUserProfile();
                                //   setUserProfileEditButtonClicked(true);
                                //   if (userProfileSubmitButtonClicked) {
                                //     validateUserProfileForm("reset");
                                //   }
                                //   setUserProfileEditMode(true);
                                handleSelectedRow(params.data);
                                console.log(params.data)
                            }}
                        ></i>
                    </div>
                );
            },
        },
    ];
    const getPreferenceList = () => {
        const optionSource = preferenceList.map((preference) => ({
            key: preference.id,
            value: preference.value,
            text: preference.value,
        }));
        return optionSource;
    }

    const getAccountNameList = () => {
        const optionSource = accountNameList.map((accountName) => ({
            key: accountName.id,
            value: accountName.value,
            text: accountName.value,
        }));
        return optionSource;
    }

    const handleShiftChange = (e) => {
        setShift(e.target.value);
        resetForm();
    }

    const handleShiftNameChange = (e) => {
        const newShiftName = e.target.value;
        setShiftName(newShiftName);

        if (newShiftName !== "") {
            setErrorFields({ ...errorFields, shiftName: false });

            const element = document.getElementById("shiftName");
            if (element) {
                element.classList.remove("error-border");
            }
        }
    }


    const handleAccountNameChange = (e) => {
        setAccountName(e.target.value);
    }

    // const handlePreferenceChange = (e) => {
    //     setPreference(e.target.value);
    // }
    const handlePreferenceChange = (e, data) => {
        if (data.value) {
            setErrorFields({ ...errorFields, preference: false });
            const element = document.getElementById("preference");
            element.classList.remove("error-border");
            setPreference(data.value);
        } else {
            setPreference("");
        }
    };

    const handleFromHourChange = (e) => {
        setFromHour(e.target.value);
    }

    const handleFromMinuteChange = (e) => {
        setFromMinute(e.target.value);
    }
    const hours = Array.from({ length: 24 }, (_, index) => index.toString().padStart(2, '0'));
    const minutes = Array.from({ length: 60 }, (_, index) => index.toString().padStart(2, '0'));

    const handleToHourChange = (e) => {
        setToHour(e.target.value);
    }

    const handleToMinuteChange = (e) => {
        setToMinute(e.target.value);
    }

    // const handleColorChange = (e) => {
    //     setColor(e.target.value);
    // }
    const handleColorChange = (newColor) => {
        setColor(newColor.hex);
        setShowColorPicker(!showColorPicker);
    };

    const handleColorClick = () => {
        setShowColorPicker(!showColorPicker);
    };

    const resetForm = () => {
        setShiftName("");
        setAccountName("");
        setPreference("");
        setFromHour("");
        setFromMinute("");
        setToHour("");
        setToMinute("");
        setColor("");
        setShowColorPicker(false);
        validateForm("reset");
    }

    const validateForm = (status) => {
        let isValid = true;
        let hasError = false;
        let errorMessage;
        if (status === "reset") {
            setErrorFields({
                accountName: false,
                shiftName: false,
                preference: false,
                fromHour: false,
                fromMinute: false,
                toHour: false,
                toMinute: false,
                color: false
            });
            Object.keys(errorFields).forEach((fieldName) => {
                const element = document.getElementById(fieldName);
                if (element) {
                    element.classList.remove("error-border");
                }
            });
            return isValid;
        }
        if (shift === "Account Specific Shifts" && accountName === "") {
            errorMessage = "Please fill mandatory details";
            errorFields.accountName = true;
            isValid = false;
        }
        if (
            shiftName === "" ||
            preference === "" ||
            fromHour === "" ||
            fromMinute === "" ||
            toHour === "" ||
            toMinute === "" ||
            color === ""
        ) {
            Object.assign(errorFields, {
                shiftName: shiftName === "",
                preference: preference === "",
                fromHour: fromHour === "",
                fromMinute: fromMinute === "",
                toHour: toHour === "",
                toMinute: toMinute === "",
                color: color === "",
            });
            errorMessage = "Please fill mandatory fields";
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

    const handleSaveShiftDetails = async () => {
        if (validateForm()) {
            let dataArray = []
            console.log("inside validateForm()");
            let data = {
                accountName,
                shiftName,
                preference,
                color,
                shift,
                fromTime: `${fromHour}:${fromMinute}`,
                toTime: `${toHour}:${toMinute}`
            }
            dataArray.push(data)
            setRowData((prevDataArray) => [...prevDataArray, data]);
            console.log('data----', data)
            NotifyUser(appLables.generic.labels.success, "Success");
        }
    }

    const handleSelectedRow = (selectedProfile) => {
        setAccountName(selectedProfile.accountName)
        setShiftName(selectedProfile.shiftName)
        setShift(selectedProfile.shift)
        setColor(selectedProfile.color)

    }
    const handleExportToExcel = () => {
        if (gridRef.current.gridApi) {
            const rowData = [];
            gridRef.current.gridApi.forEachNode(node => {
                const row = {};
                gridRef.current.gridApi.getColumnDefs().forEach(colDef => {
                    const headerName = colDef.headerName;
                    row[headerName] = node.data[colDef.colId];
                });
                rowData.push(row);
            });
            const ws = XLSX.utils.json_to_sheet(rowData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
            XLSX.writeFile(wb, 'shift-details.xlsx');
        }
    };
    return (
        <div>
            <Card className='me-2 mt-2'>
                <Card.Header className='cardHeader'>
                    <div className="cardHeading">
                        {appLables.shiftTimings.headings.shiftTimings}
                    </div>
                </Card.Header>
                <Card.Body>
                    <Card.Text className='px-2'>
                        <Form onSubmit={handleSubmit(handleSaveShiftDetails)}>
                            <Row className='mt-2'>
                                <Col md={6}>
                                    <Row>
                                        <Col md={4}>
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
                                        <Col md={5}>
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
                            </Row>
                            {shift === 'General Shifts' && (
                                <>
                                    <Row className='mt-4'>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={4}>
                                                    <label>
                                                        {appLables.shiftTimings.headings.shiftName}:
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={8}>
                                                    <input
                                                        className='form-control form-control-sm'
                                                        type='text'
                                                        name='shiftName'
                                                        id='shiftName'
                                                        value={shiftName}
                                                        placeholder='Enter Shift Name'
                                                        onChange={handleShiftNameChange}
                                                    />
                                                </Col>
                                            </Row>
                                        </Col>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={4}>
                                                    <label>
                                                        {appLables.shiftTimings.headings.preference}:
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={8}>
                                                    <SearchableDropDown
                                                        name='preference'
                                                        id='preference'
                                                        value={preference}
                                                        options={getPreferenceList()}
                                                        onChange={handlePreferenceChange}
                                                    />
                                                </Col>
                                            </Row>
                                        </Col>
                                    </Row>
                                    <Row className='mt-4'>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={4}>
                                                    <label>
                                                        {appLables.shiftTimings.headings.from}:
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={8}>
                                                    <Row>
                                                        <Col md={2}>
                                                            <label>HH</label>
                                                        </Col>
                                                        <Col md={4}>
                                                            <select value={fromHour} name='fromHour'
                                                                id='fromHour' onChange={handleFromHourChange}>
                                                                {hours.map((hour) => (
                                                                    <option key={hour} value={hour}>
                                                                        {hour}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </Col>
                                                        <Col md={2}>
                                                            <label>MM</label>
                                                        </Col>
                                                        <Col md={4}>
                                                            <select value={fromMinute} name='fromMinute'
                                                                id='fromMinute' onChange={handleFromMinuteChange}>
                                                                {minutes.map((minute) => (
                                                                    <option key={minute} value={minute}>
                                                                        {minute}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                        </Col>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={4}>
                                                    <label>
                                                        {appLables.shiftTimings.headings.to}:
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={8}>
                                                    <Row>
                                                        <Col md={2}>
                                                            <label>HH</label>
                                                        </Col>
                                                        <Col md={4}>
                                                            <select value={toHour} name='toHour'
                                                                id='toHour' onChange={handleToHourChange}>
                                                                {hours.map((hour) => (
                                                                    <option key={hour} value={hour}>
                                                                        {hour}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </Col>
                                                        <Col md={2}>
                                                            <label>MM</label>
                                                        </Col>
                                                        <Col md={4}>
                                                            <select value={toMinute} name='toMinute'
                                                                id='toMinute' onChange={handleToMinuteChange}>
                                                                {minutes.map((minute) => (
                                                                    <option key={minute} value={minute}>
                                                                        {minute}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                        </Col>
                                    </Row>
                                    <Row className='mt-4'>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={4}>
                                                    <label>
                                                        {appLables.shiftTimings.headings.color}:
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={8}>
                                                    <div>
                                                        <input
                                                            className='form-control form-control-sm'
                                                            type='text'
                                                            name='color'
                                                            id='color'
                                                            value={color}
                                                            placeholder='Enter Color'
                                                            onChange={handleColorChange}
                                                            onClick={handleColorClick}
                                                        />
                                                        {showColorPicker && (
                                                            <div style={{ position: 'absolute', zIndex: '2' }}>
                                                                <SketchPicker color={color} onChange={handleColorChange} />
                                                            </div>
                                                        )}
                                                    </div>
                                                </Col>
                                            </Row>
                                        </Col>
                                        <Col md={6}>
                                            <Row>
                                                <div style={{ textAlign: "right" }}>
                                                    <button type='submit' className='compoffApplyButton'>
                                                        {appLables.shiftTimings.button.save}
                                                    </button>
                                                    &emsp;
                                                    <button type='button' className='compoffResetButton' onClick={resetForm}>
                                                        {appLables.generic.buttons.reset}
                                                    </button>
                                                </div>
                                            </Row>
                                        </Col>
                                    </Row>
                                </>
                            )}
                            {shift === 'Account Specific Shifts' && (
                                <>
                                    <Row className='mt-4'>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={4}>
                                                    <label>
                                                        {appLables.shiftTimings.headings.accountName}:
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={8}>
                                                    <SearchableDropDown
                                                        name='accountName'
                                                        id='accountName'
                                                        value={accountName}
                                                        options={getAccountNameList()}
                                                        onChange={handleAccountNameChange}
                                                    />
                                                </Col>
                                            </Row>
                                        </Col>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={4}>
                                                    <label>
                                                        {appLables.shiftTimings.headings.shiftName}:
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={8}>
                                                    <input
                                                        className='form-control form-control-sm'
                                                        type='text'
                                                        name='shiftName'
                                                        id='shiftName'
                                                        value={shiftName}
                                                        placeholder='Enter Shift Name'
                                                        onChange={handleShiftNameChange}
                                                    />
                                                </Col>
                                            </Row>
                                        </Col>
                                    </Row>
                                    <Row className='mt-4'>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={4}>
                                                    <label>
                                                        {appLables.shiftTimings.headings.preference}:
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={8}>
                                                    <SearchableDropDown
                                                        name='preference'
                                                        id='preference'
                                                        value={preference}
                                                        options={getPreferenceList()}
                                                        onChange={handlePreferenceChange}
                                                    />
                                                </Col>
                                            </Row>
                                        </Col>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={4}>
                                                    <label>
                                                        {appLables.shiftTimings.headings.from}:
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={8}>
                                                    <Row>
                                                        <Col md={2}>
                                                            <label>HH</label>
                                                        </Col>
                                                        <Col md={4}>
                                                            <select value={fromHour} name='fromHour'
                                                                id='fromHour' onChange={handleFromHourChange}>
                                                                {hours.map((hour) => (
                                                                    <option key={hour} value={hour}>
                                                                        {hour}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </Col>
                                                        <Col md={2}>
                                                            <label>MM</label>
                                                        </Col>
                                                        <Col md={4}>
                                                            <select value={fromMinute} name='fromMinute'
                                                                id='fromMinute' onChange={handleFromMinuteChange}>
                                                                {minutes.map((minute) => (
                                                                    <option key={minute} value={minute}>
                                                                        {minute}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                        </Col>
                                    </Row>
                                    <Row className='mt-4'>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={4}>
                                                    <label>
                                                        {appLables.shiftTimings.headings.to}:
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={8}>
                                                    <Row>
                                                        <Col md={2}>
                                                            <label>HH</label>
                                                        </Col>
                                                        <Col md={4}>
                                                            <select value={toHour} name='toHour'
                                                                id='toHour' onChange={handleToHourChange}>
                                                                {hours.map((hour) => (
                                                                    <option key={hour} value={hour}>
                                                                        {hour}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </Col>
                                                        <Col md={2}>
                                                            <label>MM</label>
                                                        </Col>
                                                        <Col md={4}>
                                                            <select value={toMinute} name='toMinute'
                                                                id='toMinute' onChange={handleToMinuteChange}>
                                                                {minutes.map((minute) => (
                                                                    <option key={minute} value={minute}>
                                                                        {minute}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                        </Col>
                                        <Col md={6}>
                                            <Row>
                                                <Col md={4}>
                                                    <label>
                                                        {appLables.shiftTimings.headings.color}:
                                                        <span className="classification_star">*</span>
                                                    </label>
                                                </Col>
                                                <Col md={8}>
                                                    <div>
                                                        <input
                                                            className='form-control form-control-sm'
                                                            type='text'
                                                            name='color'
                                                            id='color'
                                                            value={color}
                                                            placeholder='Enter Color'
                                                            onChange={handleColorChange}
                                                            onClick={handleColorClick}
                                                        />
                                                        {showColorPicker && (
                                                            <div style={{ position: 'absolute', zIndex: '2' }}>
                                                                <SketchPicker color={color} onChange={handleColorChange} />
                                                            </div>
                                                        )}
                                                    </div>
                                                </Col>
                                            </Row>
                                        </Col>
                                    </Row>
                                    <Row className='mt-4'>
                                        <div style={{ textAlign: "right" }}>
                                            <button type='submit' className='compoffApplyButton'>
                                                {appLables.shiftTimings.button.save}
                                            </button>
                                            &emsp;
                                            <button type='button' className='compoffResetButton' onClick={resetForm}>
                                                {appLables.generic.buttons.reset}
                                            </button>
                                        </div>
                                    </Row>
                                </>
                            )}
                        </Form>
                    </Card.Text>
                </Card.Body>
            </Card>
            <hr />
            <Card className='me-2 mt-2'>
                <Card.Header className='cardHeader'>
                    <div className="cardHeading">
                        {appLables.shiftTimings.headings.shiftDetails}
                    </div>
                </Card.Header>
                <Card.Body>
                    <Card.Text className='px-2'>
                        <AgGrid
                            ref={gridRef}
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
                        <Row className='mt-3'>
                            <div style={{ textAlign: "right" }}>
                                <button type='button' className='exportToExcelButton' onClick={() => { }}>
                                    {appLables.generic.buttons.exportToExcel}
                                </button>
                            </div>
                        </Row>
                    </Card.Text>
                </Card.Body>
            </Card>
        </div>
    )
}

export default ShiftMaster