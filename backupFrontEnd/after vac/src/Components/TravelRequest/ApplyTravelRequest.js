import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import {
    Card,
    Col,
    Form,
    Row,
    Modal,
    ModalBody,
    ModalHeader,
    Table,
} from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import NotifyUser from "../Notification/NotifyUser";
import END_POINT from "../../END_POINT";
import { apiGet } from "../Util/Api";
import Spinner from "../Spinner/Spinner";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";
function ApplyTravelRequest() {
    const fileInputRef = useRef(null);
    const [imageModalShow, setImageModalShow] = useState(false);
    const [selectedImageSrc, setSelectedImageSrc] = useState('');
    const [financeAuthError, setFinanceAuthError] = useState(false);
    const [financeApproverList, setFinanceApproverList] = useState([]);
    const [
        selectedScopesForFinanceApprover,
        setSelectedScopesForFinanceApprover,
    ] = useState([]);
    const [statusDetailsModal, setStatusDetailsModal] = useState(false);
    const [fromDate, setFromDate] = useState("");
    const [travelStatusDetails, setTravelStatusDetails] = useState("");
    const [statusModal, setStatusModal] = useState(false);
    const [toDate, setToDate] = useState("");
    const [toDateDisplay, setToDateDisplay] = useState("");
    const [fromDateDisplay, setFromDateDisplay] = useState("");
    const [travelReason, setTravelReason] = useState("");
    const [modeOfTravel, setModeOfTravel] = useState("");
    const [otherTravelReason, setOtherTravelReason] = useState("");
    const [errorFields, setErrorFields] = useState({});
    const [otherModeOfTravel, setOtherModeOfTravel] = useState("");
    const [origin, setOrigin] = useState("");
    const [destination, setDestination] = useState("");
    const [showCalendarIconFromDate, setShowCalendarIconFromDate] =
        useState(true);
    const [showCalendarIconToDate, setShowCalendarIconToDate] = useState(true);
    const [authorityConstantValue, setAuthorityConstantValue] = useState();
    const [level1AuthError, setLevel1AuthError] = useState(false);
    const [level2AuthError, setLevel2AuthError] = useState(false);
    const [level3AuthError, setLevel3AuthError] = useState(false);
    const [level4AuthError, setLevel4AuthError] = useState(false);
    const [selectedScopesForLevel1, setSelectedScopesForLevel1] = useState([]);
    const [selectedScopesForLevel2, setSelectedScopesForLevel2] = useState([]);
    const [selectedScopesForLevel3, setSelectedScopesForLevel3] = useState([]);
    const [selectedScopesForLevel4, setSelectedScopesForLevel4] = useState([]);
    const [readOnlyFlag, setReadOnlyFlag] = useState(0);
    const [locationList, setLocationList] = useState([]);
    const { handleSubmit } = useForm({});
    const [load, setLoad] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [rowData, setRowData] = useState([]);
    const [travelModeList, setTravelModeList] = useState([]);
    const [travelReasonList, setTravelReasonList] = useState([]);
    const [statusDetails, setStatusDetails] = useState([]);
    const characterCountForTravelReason = otherTravelReason.length;
    const isMaxLimitReached = characterCountForTravelReason === 300;
    const characterCountForTravelMode = otherModeOfTravel.length;
    const isMaxLimitReachedForTravelMode = characterCountForTravelMode === 300;
    const [loader, setLoader] = useState(false);
    const [approvingAuthorityListLevel1, setApprovingAuthorityListLevel1] =
        useState([]);
    const [approvingAuthorityListLevel2, setApprovingAuthorityListLevel2] =
        useState([]);
    const [approvingAuthorityListLevel3, setApprovingAuthorityListLevel3] =
        useState([]);
    const [approvingAuthorityListLevel4, setApprovingAuthorityListLevel4] =
        useState([]);
    const [file, setFile] = useState(null);
    const getTravelModeId = () => {
        let getTravelMode = travelModeList.find(mode => mode.travelModeDescription === modeOfTravel);
        if (getTravelMode) return getTravelMode.id;
        else return null;

    };
    const getTravelReasonId = () => {
        let getTravelReason = travelReasonList.find(mode => mode.travelReason === travelReason);
        if (getTravelReason) return getTravelReason.id;
        else return null;

    };

    const handleApplyTravelRequestSubmit = async () => {
        if (validateSubmitForm()) {
            setLoader(true);
            let level1 = [];
            let level2 = [];
            let level3 = [];
            let level4 = [];
            let financeApprover = [];
            if (readOnlyFlag === 1) {
                if (authorityConstantValue === 1) {
                    level1 = selectedScopesForLevel1.map((item) => item.value);
                } else if (authorityConstantValue === 2) {
                    level1 = selectedScopesForLevel1.map((item) => item.value);
                    level2 = selectedScopesForLevel2.map((item) => item.value);
                } else if (authorityConstantValue === 3) {
                    level1 = selectedScopesForLevel1.map((item) => item.value);
                    level2 = selectedScopesForLevel2.map((item) => item.value);
                    level3 = selectedScopesForLevel3.map((item) => item.value);
                } else if (authorityConstantValue === 4) {
                    level1 = selectedScopesForLevel1.map((item) => item.value);
                    level2 = selectedScopesForLevel2.map((item) => item.value);
                    level3 = selectedScopesForLevel3.map((item) => item.value);
                    level4 = selectedScopesForLevel4.map((item) => item.value);
                }
            } else {
                level1 = selectedScopesForLevel1.map((item) => item.value);
                level2 = selectedScopesForLevel2.map((item) => item.value);
                level3 = selectedScopesForLevel3.map((item) => item.value);
                level4 = selectedScopesForLevel4.map((item) => item.value);
            }
            financeApprover = selectedScopesForFinanceApprover.map(
                (item) => item.value
            );
            const formData = {
                fromDate: fromDate,
                toDate: toDate,
                travelModeId: getTravelModeId(),
                travelModeDesc: otherModeOfTravel ? otherModeOfTravel : null,
                travelReasonDesc: otherTravelReason,
                travelOriginId: origin,
                travelDestinationId: destination,
                managerId: level1,
                accountHeadId: level2,
                indiaHeadId: level3,
                hrHeadId: level4,
                financeApprover: financeApprover,
                empCode: localStorage.getItem("empCode")
            };
            console.log("file----", formData)
            const data = new FormData();

            // data.append('fromDate', fromDate);
            // data.append('toDate', toDate);
            // data.append('travelModeId', getTravelModeId());
            // data.append('travelReasonId', getTravelReasonId());
            // data.append('travelModeDesc', otherModeOfTravel || '');
            // data.append('travelReasonDesc', otherTravelReason || '');
            // data.append('origin', origin);
            // data.append('destination', destination);
            // data.append('managerId', level1);
            // data.append('accountHeadId', level2);
            // data.append('indiaHeadId', level3);
            // data.append('hrHeadId', level4);
            // data.append('empCode', localStorage.getItem('empCode'));
            // data.append('travelRequest', JSON.stringify(formData));
            data.append(
                'travelRequest',
                new Blob([JSON.stringify(formData)], { type: 'application/json' })
            );
            data.append('file', file);
            for (var key of data.entries()) {
                console.log(key[0] + ', ' + key[1]);
            }

            //resetApplyTravelRequestForm();
            // setLoader(false);
            // setLoad(!load);
            await axios
                .post(
                    `${END_POINT.ltsTravelURL
                    }/api/travel/apply-travel-request`,
                    data,
                    {
                        headers: {
                            'Content-Type': 'multipart/form-data',
                        }
                    }
                )
                .then((response) => {
                    console.log(response, "response");
                    if (
                        response.data.message === "Travel request added successfully"
                    ) {
                        NotifyUser(appLables.generic.labels.success, response.data.message);
                        resetApplyTravelRequestForm();
                    } else if (
                        response.data.message ===
                        "Travel request with coinciding dates already exists"
                    ) {
                        NotifyUser(appLables.generic.labels.warn, response.data.message);
                    } else {
                        NotifyUser(
                            appLables.generic.labels.error,
                            response.data.data.message
                        );
                    }
                    setLoader(false);
                    setLoad(!load);

                })
                .catch((error) => console.log(error));
        }
    };
    const resetApplyTravelRequestForm = () => {
        setFromDate("");
        setToDate("");
        setModeOfTravel("");
        setOtherModeOfTravel("");
        setTravelReason("");
        setOtherTravelReason("");
        setDestination("");
        setOrigin("");
        setFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = null;
        }
        if (readOnlyFlag === 1) {
            setSelectedScopesForLevel1(approvingAuthorityListLevel1);
            setSelectedScopesForLevel2(approvingAuthorityListLevel2);
            setSelectedScopesForLevel3(approvingAuthorityListLevel3);
            setSelectedScopesForLevel4(approvingAuthorityListLevel4);
        } else {
            setSelectedScopesForLevel1([]);
            setSelectedScopesForLevel2([]);
            setSelectedScopesForLevel3([]);
            setSelectedScopesForLevel4([]);
        }
        validateSubmitForm("reset");
        setFromDateDisplay("");
        setToDateDisplay("");
    };

    const isModeOfTravelEmpty = () => {
        if (modeOfTravel !== "Others" && modeOfTravel !== "") {
            return false;
        }
        if (modeOfTravel === "Others" && otherModeOfTravel !== "") {
            return false;
        }
        return true
    }

    const isTravelReasonEmpty = () => {
        if (travelReason !== "Others" && travelReason !== "") {
            return false;
        }
        if (travelReason === "Others" && otherTravelReason !== "") {
            return false;
        }
        return true
    }
    const validateSubmitForm = (status) => {
        let isValid = true;
        let authorityValidation = approvingAuthorityValidation();
        let financeValidation = financeAuthorityValidation();
        if (status === "reset") {
            setErrorFields({
                fromDateDisplay: false,
                toDateDisplay: false,
                travelReason: false,
                otherTravelReason: false,
                modeOfTravel: false,
                otherModeOfTravel: false,
                origin: false,
                destination: false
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
            fromDateDisplay === "" ||
            toDateDisplay === "" ||
            otherTravelReason === "" ||
            isModeOfTravelEmpty() ||
            origin === "" ||
            destination === "" ||
            authorityValidation === false
        ) {
            NotifyUser(
                appLables.generic.labels.error,
                "Please fill mandatory fields"
            );
            isValid = false;
            if (fromDateDisplay === "") {
                errorFields.fromDateDisplay = true;
                console.log("fromDate is empty");
            }
            if (toDateDisplay === "") {
                errorFields.toDateDisplay = true;
                console.log("toDate is empty");
            }
            if (travelReason === "") {
                errorFields.travelReason = true;
                console.log("travelReason is empty");
            }
            if (origin === "") {
                errorFields.origin = true;
                console.log("origin is empty");
            }
            if (destination === "") {
                errorFields.destination = true;
                console.log("destination is empty");
            }
            if (modeOfTravel === "") {
                errorFields.modeOfTravel = true;
                console.log("modeOfTravel is empty");
            }
            if (modeOfTravel === "Others" && otherModeOfTravel === "") {
                errorFields.otherModeOfTravel = true;
                console.log("otherModeOfTravel is empty");
            }
            if (otherTravelReason === "") {
                errorFields.otherTravelReason = true;
                console.log("otherTravelReason is empty");
            }
            if (authorityValidation === false) {
                approvingAuthorityErrorHandler();
            }
            if (financeValidation === false) {
                financeAuthorityErrorHandler();
            }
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

    useEffect(() => {
        const getAllWorkLocations = async () => {
            await axios
                .get(`${END_POINT.ltsTravelURL}/api/travel/get-all-travel-locations`)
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
                text: locations.travelLocation,
            })
        );
        return optionsSource;
    };

    const handleOrigin = (e, data) => {
        if (data.value) {
            setErrorFields({ ...errorFields, origin: false });
            const element = document.getElementById("origin");
            element.classList.remove("error-border");
            setOrigin(data.value);
        } else {
            setOrigin("");
        }
    };
    const handleDestination = (e, data) => {
        if (data.value) {
            setErrorFields({ ...errorFields, destination: false });
            const element = document.getElementById("destination");
            element.classList.remove("error-border");
            setDestination(data.value);
        } else {
            setDestination("");
        }
    };
    const handleFromDateChange = (date) => {
        if (date) {
            const inputDate = new Date(date);
            const year = inputDate.getFullYear();
            const month = String(inputDate.getMonth() + 1).padStart(2, "0");
            const day = String(inputDate.getDate()).padStart(2, "0");
            const formattedDate = `${year}-${month}-${day}`;
            setErrorFields({ ...errorFields, fromDateDisplay: false });
            setFromDateDisplay(date);
            setFromDate(formattedDate);
            setShowCalendarIconFromDate(false);
        } else {
            setFromDateDisplay("");
            setFromDate("");
            setToDateDisplay("");
            setToDate("");
            setShowCalendarIconFromDate(true);
            setShowCalendarIconToDate(true);

        }
    };

    const handleToDateChange = (date) => {
        if (date) {
            const inputDate = new Date(date);
            const year = inputDate.getFullYear();
            const month = String(inputDate.getMonth() + 1).padStart(2, "0");
            const day = String(inputDate.getDate()).padStart(2, "0");
            const formattedDate = `${year}-${month}-${day}`;
            setErrorFields({ ...errorFields, toDateDisplay: false });
            setToDateDisplay(date);
            setToDate(formattedDate);
            setShowCalendarIconToDate(false);
        } else {
            setToDate("");
            setToDateDisplay("");
            setShowCalendarIconToDate(true);
        }
    };

    // const handleTravelReason = (e, data) => {
    //     if (data.value) {
    //         setErrorFields({ ...errorFields, travelReason: false });
    //         const element = document.getElementById("travelReason");
    //         element.classList.remove("error-border");
    //         setTravelReason(data.value);
    //     } else {
    //         setTravelReason("");
    //     }
    // };

    const handleModeOfTravel = (e, data) => {
        if (data.value) {
            setErrorFields({ ...errorFields, modeOfTravel: false });
            const element = document.getElementById("modeOfTravel");
            element.classList.remove("error-border");
            setModeOfTravel(data.value);
            console.log("Selected mode of travel:", data.value);

        } else {
            setModeOfTravel("");
        }
    };
    const handleOtherModeOfTravel = (text) => {
        const trimmedValue = text.slice(0, 300);
        console.log(trimmedValue, "trimmed");
        setOtherModeOfTravel(trimmedValue);
        if (text.trim() !== "") {
            setErrorFields({ ...errorFields, otherModeOfTravel: false });
            const element = document.getElementById("otherModeOfTravel");
            if (element) {
                element.classList.remove("error-border");
            }
        }
    };
    const handleOtherTravelReason = (text) => {

        const trimmedValue = text.slice(0, 300);
        console.log(trimmedValue, "trimmed");
        setOtherTravelReason(trimmedValue);
        if (text.trim() !== "") {
            setErrorFields({ ...errorFields, otherTravelReason: false });
            const element = document.getElementById("otherTravelReason");
            if (element) {
                element.classList.remove("error-border");
            }
        }
    };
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

    const handleScopeSelectForFinanceApprover = (selectedOptions) => {
        setSelectedScopesForFinanceApprover(selectedOptions);
        setFinanceAuthError(false);
    };

    const financeAuthorityValidation = () => {
        let isValid = true;
        if (selectedScopesForFinanceApprover.length === 0) {
            return (isValid = false);
        }

        return isValid;
    };

    const financeAuthorityErrorHandler = () => {
        if (selectedScopesForFinanceApprover.length === 0) {
            setFinanceAuthError(true);
        }
    };
    // const getTravelReasonOptions = () => {
    //     let optionsSource = [];
    //     travelReasonList.map((travelReasons) =>
    //         optionsSource.push({
    //             key: travelReasons.id,
    //             value: travelReasons.travelReason,
    //             text: travelReasons.travelReason,
    //         })
    //     );
    //     return optionsSource;
    // };
    // useEffect(() => {
    //     const getTravelReasonList = async () => {
    //         await axios
    //             .get(`${END_POINT.ltsTravelURL}/api/travel/get-all-travel-reasons`)
    //             .then((response) => {
    //                 setTravelReasonList(response.data.data);
    //             })
    //             .catch((error) => console.log(error));
    //     };
    //     getTravelReasonList();
    // }, []);
    useEffect(() => {
        const getModeOfTravelList = async () => {
            await axios
                .get(`${END_POINT.ltsTravelURL}/api/travel/get-all-travel-modes`)
                .then((response) => {
                    setTravelModeList(response.data.data);
                })
                .catch((error) => console.log(error));
        };
        getModeOfTravelList();
    }, []);
    useEffect(() => {
        const getTravelSystemConfig = async () => {
            try {
                const response = await axios.get(
                    `${END_POINT.ltsConfigURL}/common/get-system-config-by-module-name/TRAVEL`
                );

                if (response.data.data != null && response.data.data.length > 0) {
                    // Extracting and updating state for each system config
                    const authorityConfig = response.data.data.find(
                        (config) => config.constantName === "TRAVEL_APPROVAL_LEVEL"
                    );
                    if (authorityConfig) {
                        setAuthorityConstantValue(authorityConfig.constantValue);
                    }

                }
            } catch (error) {
                console.log(error);
            }
        };

        getTravelSystemConfig();
    }, []);

    useEffect(() => {
        const getAllApprovingAuthorities = async () => {
            setIsLoading(true);
            await axios.get(
                `${END_POINT.ltsUserURL
                }/api/user-approver/get-all-user-approver/${localStorage.getItem(
                    "empCode"
                )}?moduleName=TRAVEL&approverLevelConstantName=TRAVEL_APPROVAL_LEVEL&approverSelectionConstantName=TRAVEL_APPORVAL_SELECTION_FLAG`
            )
                .then((response) => {
                    setReadOnlyFlag(response.data.data.approverSelectionConstantValue);
                    if (response.data.data.approverLevel1 != null) {
                        const userdata = response.data?.data?.approverLevel1.map(
                            (item) => ({
                                label: item.firstName,
                                value: item.id,
                            })
                        );
                        setApprovingAuthorityListLevel1(userdata);
                        if (response.data.data.approverSelectionConstantValue === 1) {
                            setSelectedScopesForLevel1(userdata);
                        }
                    }
                    if (response.data.data.approverLevel2 != null) {
                        const userdata = response.data?.data?.approverLevel2.map(
                            (item) => ({
                                label: item.firstName,
                                value: item.id,
                            })
                        );
                        setApprovingAuthorityListLevel2(userdata);
                        if (response.data.data.approverSelectionConstantValue === 1) {
                            setSelectedScopesForLevel2(userdata);
                        }
                    }
                    if (response.data.data.approverLevel3 != null) {
                        const userdata = response.data?.data?.approverLevel3.map(
                            (item) => ({
                                label: item.firstName,
                                value: item.id,
                            })
                        );
                        setApprovingAuthorityListLevel3(userdata);
                        if (response.data.data.approverSelectionConstantValue === 1) {
                            setSelectedScopesForLevel3(userdata);
                        }
                    }
                    if (response.data.data.approverLevel4 != null) {
                        const userdata = response.data?.data?.approverLevel4.map(
                            (item) => ({
                                label: item.firstName,
                                value: item.id,
                            })
                        );
                        setApprovingAuthorityListLevel4(userdata);
                        if (response.data.data.approverSelectionConstantValue === 1) {
                            setSelectedScopesForLevel4(userdata);
                        }
                    }
                    if (response.data.data.financeApprover != null) {
                        const userdata = response.data?.data?.financeApprover.map(
                            (item) => ({
                                label: item.firstName,
                                value: item.id,
                            })
                        );
                        setFinanceApproverList(userdata);
                        if (response.data.data.approverSelectionConstantValue === 1) {
                            setSelectedScopesForFinanceApprover(userdata);
                        }
                    }
                })
                .catch((error) => console.log(error));
            setIsLoading(false);
        };
        getAllApprovingAuthorities();
    }, []);

    const filterDate = (date) => {
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        return !isWeekend;
    };
    const getModeOfTravelOptions = () => {
        const optionsSource = travelModeList.map((mode) => ({
            key: mode.id,
            value: mode.travelModeDescription,
            text: mode.travelModeDescription,
        }));

        return optionsSource;
    };
    useEffect(() => {
        if (fromDateDisplay === "") {
            setShowCalendarIconFromDate(true);
            setToDateDisplay("")
        }
        if (toDateDisplay === "") {
            setShowCalendarIconToDate(true);
        }
    }, [fromDateDisplay, toDateDisplay]);
    useEffect(() => {
        setOtherModeOfTravel("")
    }, [modeOfTravel]);
    // useEffect(() => {
    //     setOtherTravelReason("")
    // }, [travelReason]);
    useEffect(() => {
        setIsLoading(true);
        const getAllTravelRequests = async () => {
            try {
                const response = await apiGet(
                    `${END_POINT.ltsTravelURL
                    }/api/travel/get-all-travel-requests-of-user/${localStorage.getItem(
                        "empCode"
                    )}`
                );
                if (response.data != null) {
                    setRowData(response.data);
                }
            } catch (error) {
                console.error(error);
            }
            setIsLoading(false);
        };
        getAllTravelRequests();
    }, [load]);

    const columnDefs = [
        { headerName: appLables.applyTravelRequest.tableHeader.appliedDate, field: "appliedDate" },
        { headerName: appLables.applyTravelRequest.tableHeader.fromDate, field: "fromDate" },
        { headerName: appLables.applyTravelRequest.tableHeader.toDate, field: "toDate" },
        {
            headerName: appLables.applyTravelRequest.tableHeader.noOfDays,
            field: "noOfDays",
        },
        {
            headerName: appLables.applyTravelRequest.tableHeader.origin,
            field: "travelOriginDesc",
        },
        {
            headerName: appLables.applyTravelRequest.tableHeader.destination,
            field: "travelDestinationDesc",
        },
        {
            headerName: appLables.applyTravelRequest.tableHeader.status,
            valueGetter: (params) => params.data.travelStatus,
            cellRenderer: (params) => {
                const status = params.data.travelStatus;

                const travelStatus =
                    status && status.length > 10
                        ? `${status.substring(0, 10)}...`
                        : status;

                const travelStatusModal = () => {
                    if (status && status.length > 10) {
                        setTravelStatusDetails(status);
                        setStatusModal(true);
                    } else {
                        console.log("No modal needed. Displaying full text:", travelStatus);
                    }
                };

                const handleClick = () => {
                    travelStatusModal();
                };

                return (
                    <div>
                        <div onClick={handleClick} style={{ cursor: "pointer" }}>
                            {travelStatus}
                        </div>
                    </div>
                );
            },
        },
        {
            headerName: "View Approvers",
            cellRenderer: (params) => {
                return (
                    <div
                        style={{ display: "grid", placeItems: "center", height: "100%" }}
                    >
                        <i
                            class="fa fa-info-circle"
                            style={{ cursor: "pointer" }}
                            aria-hidden="true"
                            onClick={(e) => {
                                getApprovarDetails(params.data.id);
                                setStatusDetailsModal(true);
                            }}
                        ></i>
                    </div>
                );
            },
        },
    ];

    const getApprovarDetails = async (id) => {
        setIsLoading(true);
        try {
            const response = await apiGet(
                `${END_POINT.ltsTravelURL}/api/travel/get-travel-request-status-with-approver/${id}`
            );
            if (response.data != null) {
                setStatusDetails(response.data);
            }
        } catch (error) {
            console.error(error);
        }
        setIsLoading(false);
    };

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        setFile(selectedFile);
    };
    return (
        <div>
            <Card className="mt-2 me-2">
                <Card.Header className="cardHeader">
                    <div className="cardHeading">
                        {appLables.applyTravelRequest.headings.applyTravelRequest}
                    </div>
                    <Spinner loading={loader}></Spinner>
                </Card.Header>
                <Card.Body>
                    <Card.Text className="px-2">
                        <Form onSubmit={handleSubmit(handleApplyTravelRequestSubmit)}>
                            <Row className="mb-3">
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                {appLables.applyTravelRequest.labels.fromDate}:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={7}>
                                            <CustomReactDatePicker
                                                id="fromDateDisplay"
                                                selected={fromDateDisplay}
                                                onChange={handleFromDateChange}
                                                filterDate={filterDate}
                                                className="custom-datepicker"
                                                isClearable={fromDateDisplay ? true : false}
                                                autoComplete="off"
                                                showCalendarIcon={showCalendarIconFromDate}
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                {appLables.applyTravelRequest.labels.toDate}:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={7}>
                                            <CustomReactDatePicker
                                                id="toDateDisplay"
                                                selected={toDateDisplay}
                                                onChange={handleToDateChange}
                                                filterDate={filterDate}
                                                className="custom-datepicker"
                                                isClearable={toDateDisplay ? true : false}
                                                autoComplete="off"
                                                minDate={new Date(fromDateDisplay)}
                                                showCalendarIcon={showCalendarIconToDate}
                                                disabled={!fromDateDisplay}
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
                                                {appLables.applyTravelRequest.labels.origin}:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={7}>
                                            <SearchableDropDown
                                                name="origin"
                                                id="origin"
                                                value={origin}
                                                options={getlocationList()}
                                                onChange={handleOrigin}
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                {appLables.applyTravelRequest.labels.destination}:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={7}>
                                            <SearchableDropDown
                                                name="destination"
                                                id="destination"
                                                value={destination}
                                                options={getlocationList()}
                                                onChange={handleDestination}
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
                                                {appLables.applyTravelRequest.labels.modeOfTravel}:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={7}>
                                            <SearchableDropDown
                                                name="modeOfTravel"
                                                value={modeOfTravel}
                                                id="modeOfTravel"
                                                options={getModeOfTravelOptions()}
                                                onChange={handleModeOfTravel}
                                                onInputChange={(inputValue) => setOtherModeOfTravel(inputValue)}
                                            />
                                        </Col>
                                    </Row>
                                    {modeOfTravel === "Others" && (
                                        <Row>
                                            <Col md={5}></Col>
                                            <Col md={7}>
                                                <div style={{ marginTop: '1rem' }}>
                                                    <textarea
                                                        name="otherModeOfTravel"
                                                        id="otherModeOfTravel"
                                                        value={otherModeOfTravel}
                                                        onChange={(e) => {
                                                            handleOtherModeOfTravel(e.target.value);
                                                        }}
                                                        style={{ width: '98%', minHeight: '80px' }}
                                                    />
                                                    <p style={{ fontSize: "x-small", float: "right" }}>
                                                        {isMaxLimitReachedForTravelMode
                                                            ? "Maximum count reached 300/300"
                                                            : `${characterCountForTravelMode}/300 characters filled`}
                                                    </p>
                                                </div>
                                            </Col>
                                        </Row>
                                    )}
                                </Col>
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                {appLables.applyTravelRequest.labels.uploadFile}:
                                            </label>
                                        </Col>
                                        <Col md={7}>
                                            <input type="file" id="file" name="file" ref={fileInputRef} accept="image/*" onChange={handleFileChange} multiple={false} />
                                        </Col>
                                    </Row>
                                </Col>
                            </Row>
                            <Row className="mb-3">
                                <Col md={12}>
                                    <Row>
                                        <Col md={3} className="discriptionLabel">
                                            <label>
                                                {appLables.applyTravelRequest.labels.travelReason}:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={9} className="discriptionTest">
                                            <textarea
                                                name="otherTravelReason"
                                                id="otherTravelReason"
                                                value={otherTravelReason}
                                                placeholder="Enter Comments"
                                                onChange={(e) => {
                                                    handleOtherTravelReason(e.target.value);
                                                }}
                                                style={{ width: "100%" }}
                                            ></textarea>
                                            <p style={{ fontSize: "x-small", float: "right" }}>
                                                {isMaxLimitReached
                                                    ? "Maximum count reached 300/300"
                                                    : `${characterCountForTravelReason}/300 characters filled`}
                                            </p>
                                        </Col>
                                    </Row>
                                </Col>
                            </Row>
                            <hr
                                className="mb-3 mt-3"
                                style={{ width: "99%", backgroundColor: "black" }}
                            />
                            <Row className="mt-2 mb-3">
                                {authorityConstantValue === 1 && (
                                    <>
                                        <Form>
                                            <Row className="mt-2 mb-3">
                                                <Col md={6}>
                                                    <Row >
                                                        <Col md={5}>
                                                            <label>

                                                                {appLables.applyWfo.labels.reportingManager}

                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level1AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel1}
                                                                options={approvingAuthorityListLevel1}
                                                                updateSelection={handleScopeSelectForLevel1}
                                                                selectedValues={selectedScopesForLevel1}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                        </Form>
                                    </>
                                )}
                                {authorityConstantValue === 2 && (
                                    <>
                                        <Form>
                                            <Row className="mt-2 mb-3">
                                                <Col md={6}>
                                                    <Row >
                                                        <Col md={5}>
                                                            <label>

                                                                {appLables.applyWfo.labels.reportingManager}

                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level1AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel1}
                                                                options={approvingAuthorityListLevel1}
                                                                updateSelection={handleScopeSelectForLevel1}
                                                                selectedValues={selectedScopesForLevel1}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                                {/* <Form> */}
                                                {/* <Row className="mb-3 mt-2"> */}
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>

                                                                {appLables.applyWfo.labels.departmentHead}

                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level2AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel2}
                                                                options={approvingAuthorityListLevel2}
                                                                updateSelection={handleScopeSelectForLevel2}
                                                                selectedValues={selectedScopesForLevel2}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                                {/* </Row> */}
                                            </Row>
                                            <Row className="mt-2 mb-3">
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>
                                                                {appLables.applyTravelRequest.labels.financeApprover}
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level3AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel3}
                                                                options={approvingAuthorityListLevel3}
                                                                updateSelection={handleScopeSelectForLevel3}
                                                                selectedValues={selectedScopesForLevel3}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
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
                                        <Form>
                                            <Row className="mt-2 mb-3">
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>

                                                                {appLables.applyWfo.labels.reportingManager}

                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level1AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel1}
                                                                options={approvingAuthorityListLevel1}
                                                                updateSelection={handleScopeSelectForLevel1}
                                                                selectedValues={selectedScopesForLevel1}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>

                                                                {appLables.applyWfo.labels.departmentHead}

                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level2AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel2}
                                                                options={approvingAuthorityListLevel2}
                                                                updateSelection={handleScopeSelectForLevel2}
                                                                selectedValues={selectedScopesForLevel2}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                            <Row className="mt-2 mb-3">
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>
                                                                {appLables.applyWfo.labels.indiaHead}
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level3AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel3}
                                                                options={approvingAuthorityListLevel3}
                                                                updateSelection={handleScopeSelectForLevel3}
                                                                selectedValues={selectedScopesForLevel3}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>
                                                                {appLables.applyTravelRequest.labels.financeApprover}
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level3AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel3}
                                                                options={approvingAuthorityListLevel3}
                                                                updateSelection={handleScopeSelectForLevel3}
                                                                selectedValues={selectedScopesForLevel3}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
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
                                        <Form>
                                            <Row className="mt-2 mb-3">
                                                <Col md={6}>
                                                    <Row >
                                                        <Col md={5}>
                                                            <label>

                                                                {appLables.applyWfo.labels.reportingManager}

                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level1AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel1}
                                                                options={approvingAuthorityListLevel1}
                                                                updateSelection={handleScopeSelectForLevel1}
                                                                selectedValues={selectedScopesForLevel1}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                                {/* <Form> */}
                                                {/* <Row className="mb-3 mt-2"> */}
                                                <Col md={6}>
                                                    <Row >
                                                        <Col md={5}>
                                                            <label>

                                                                {appLables.applyWfo.labels.departmentHead}

                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level2AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel2}
                                                                options={approvingAuthorityListLevel2}
                                                                updateSelection={handleScopeSelectForLevel2}
                                                                selectedValues={selectedScopesForLevel2}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                            <Row className="mt-2 mb-3">
                                                <Col md={6}>
                                                    <Row >
                                                        <Col md={5}>
                                                            <label>
                                                                {appLables.applyWfo.labels.indiaHead}
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level3AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel3}
                                                                options={approvingAuthorityListLevel3}
                                                                updateSelection={handleScopeSelectForLevel3}
                                                                selectedValues={selectedScopesForLevel3}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>

                                                {/* <Row className="mb-3"> */}
                                                <Col md={6}>
                                                    <Row >
                                                        <Col md={5}>
                                                            <label>
                                                                {appLables.applyWfo.labels.hrHead}
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level4AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel4}
                                                                options={approvingAuthorityListLevel4}
                                                                updateSelection={handleScopeSelectForLevel4}
                                                                selectedValues={selectedScopesForLevel4}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                            {/* <Row className="mt-2 mb-3">
                                                <Col md={6}>
                                                    <Row>
                                                        <Col md={5}>
                                                            <label>
                                                                {appLables.applyTravelRequest.labels.financeApprover}
                                                                <span className="classification_star">*</span>
                                                            </label>
                                                        </Col>
                                                        <Col md={7}>
                                                            <MultiSelectDropDown
                                                                className={`${level3AuthError
                                                                    ? "error-border-multi-select"
                                                                    : ""
                                                                    } multi-select rmsc`}
                                                                value={selectedScopesForLevel3}
                                                                options={approvingAuthorityListLevel3}
                                                                updateSelection={handleScopeSelectForLevel3}
                                                                selectedValues={selectedScopesForLevel3}
                                                                hasSelectAll={true}
                                                                disableSearch={true}
                                                                disabled={readOnlyFlag === 1}
                                                            />
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row> */}
                                        </Form>
                                    </>
                                )}

                            </Row>
                            <Row className="mb-4">
                                <Col md={6}>
                                    <Row>
                                        <Col md={5}>
                                            <label>
                                                {appLables.applyTravelRequest.labels.financeApprover}:
                                                <span className="classification_star">*</span>
                                            </label>
                                        </Col>
                                        <Col md={7}>
                                            <MultiSelectDropDown
                                                className={`${financeAuthError ? "error-border-multi-select" : ""
                                                    } multi-select rmsc`}
                                                value={selectedScopesForLevel2}
                                                options={financeApproverList}
                                                updateSelection={handleScopeSelectForFinanceApprover}
                                                selectedValues={selectedScopesForFinanceApprover}
                                                hasSelectAll={true}
                                                disableSearch={true}
                                                disabled={readOnlyFlag === 1}
                                            />
                                        </Col>
                                    </Row>
                                </Col>
                                <Col md={6}></Col>
                            </Row>
                            <Row className="mb-1">
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "flex-end",
                                        marginLeft: "8px",
                                    }}
                                >
                                    <button className="compoffApplyButton" type="submit">
                                        {appLables.generic.buttons.apply}
                                    </button>
                                    &emsp;
                                    <button
                                        className="compoffResetButton "
                                        type="button"
                                        onClick={resetApplyTravelRequestForm}
                                    >
                                        {appLables.generic.buttons.reset}
                                    </button>
                                    &emsp;
                                </div>
                            </Row>
                        </Form>
                    </Card.Text>
                </Card.Body>
            </Card>
            <hr style={{ width: "99%" }} />
            <Card className="mt-4 me-2">
                <Card.Header className="cardHeader">
                    <div className="cardHeading">
                        {appLables.applyTravelRequest.headings.travelRequests}
                    </div>
                </Card.Header>
                <Card.Body style={{ marginRight: "10px" }}>
                    <AgGrid
                        height={247}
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
            <Modal
                className="approverDetailsModal"
                show={statusDetailsModal}
                onHide={() => {
                    setStatusDetailsModal(false);
                }}
                centered
            >
                <ModalHeader>
                    Approver Details{" "}
                    <button
                        type="button"
                        class="btn-close btn-close-white"
                        aria-label="Close"
                        onClick={() => {
                            setStatusDetailsModal(false);
                        }}
                    ></button>
                </ModalHeader>
                <ModalBody className="p-3">
                    {statusDetails.length !== 0 ? (
                        <Table className="mt-2" striped bordered>
                            <tbody>
                                <tr>
                                    <th>Approver Name</th>
                                    <th>Status</th>
                                    <th>Approver Level</th>
                                    <th>Approved Date</th>
                                    <th>Approver Comment</th>
                                </tr>
                                {statusDetails.map((item) => (
                                    <tr>
                                        <td>{item.approverName}</td>
                                        <td>{item.status}</td>
                                        <td>Level {item.approvedLevel}</td>
                                        <td>{item.approvedDate}</td>
                                        <td>
                                            {" "}
                                            <p
                                                style={{
                                                    maxHeight: "6rem",
                                                    overflowY: "auto",
                                                    whiteSpace: "pre-wrap",
                                                    wordWrap: "break-word",
                                                }}
                                            >
                                                {item.approverComment}
                                            </p>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    ) : (
                        <text>No approver assigned!</text>
                    )}
                </ModalBody>
            </Modal>
            <Modal
                className="approverDetailsModal"
                show={statusDetailsModal}
                onHide={() => {
                    setStatusDetailsModal(false);
                }}
                centered
            >
                <ModalHeader>
                    Approver Details{" "}
                    <button
                        type="button"
                        class="btn-close btn-close-white"
                        aria-label="Close"
                        onClick={() => {
                            setStatusDetailsModal(false);
                        }}
                    ></button>
                </ModalHeader>
                <ModalBody className="p-3">
                    {statusDetails.length !== 0 ? (
                        <Table className="mt-2" striped bordered>
                            <tbody>
                                <tr>
                                    <th>Approver Name</th>
                                    <th>Status</th>
                                    <th>Approver Level</th>
                                    <th>Approved Date</th>
                                    <th>Approver Comment</th>
                                </tr>
                                {statusDetails.map((item) => (
                                    <tr>
                                        <td>{item.approverName}</td>
                                        <td>{item.status}</td>
                                        <td>Level {item.approvedLevel}</td>
                                        <td>{item.approvedDate}</td>
                                        <td>
                                            {" "}
                                            <p
                                                style={{
                                                    maxHeight: "6rem",
                                                    overflowY: "auto",
                                                    whiteSpace: "pre-wrap",
                                                    wordWrap: "break-word",
                                                }}
                                            >
                                                {item.approverComment}
                                            </p>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    ) : (
                        <text>No approver assigned!</text>
                    )}
                </ModalBody>
            </Modal>
            <Modal
                show={statusModal}
                onHide={() => {
                    setStatusModal(false);
                }}
                centered
            >
                <ModalHeader closeButton>Travel Status</ModalHeader>
                <ModalBody style={{ height: "100px", overflowY: "auto" }}>
                    <span>{travelStatusDetails}</span>
                </ModalBody>
            </Modal>
            <Spinner loading={isLoading} />
        </div>
    );
}

export default ApplyTravelRequest