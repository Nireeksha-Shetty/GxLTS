import React, { useEffect, useState } from "react";
import { Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import NotifyUser from "../Notifications/NotifyUser";
import Spinner from "../Spinner/Spinner";
import END_POINT from "../../END_POINT";

function CancelTravelRequest() {
    const [rowData, setRowData] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);
    const [isLoad, setIsLoad] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(false);

    const CustomCommentsRenderer = (params) => {
        const [originalComment, setOriginalComment] = useState("");
        if (params.node.selected) {
            return (
                <input
                    id={`userComment_${params.data.id}`}
                    type="text"
                    value={params.data.userComment || ''}
                    autoComplete="off"
                    onChange={(e) => {
                        params.data.userComment = e.target.value;
                        params.api.refreshCells({ rowNodes: [params.node], force: true });
                        const element = document.getElementById(
                            `userComment_${params.data.id}`
                        );
                        element.classList.remove("error-border");
                    }}

                />
            );
        } else {
            params.data.userComment = originalComment;
            return params.data.userComment || '';
        }
    };
    const columnDefs = [
        {
            headerCheckboxSelection: true,
            checkboxSelection: true,
            width: 50,
            headerName: "",
        },
        { headerName: appLables.cancelTravelRequest.tableHeader.fromDate, field: "fromDate" },
        { headerName: appLables.cancelTravelRequest.tableHeader.toDate, field: "toDate" },
        {
            headerName: appLables.cancelTravelRequest.tableHeader.noOfDays,
            field: "noOfDays",
        },
        { headerName: appLables.cancelTravelRequest.tableHeader.travelModeDesc, field: "fromDate" },
        { headerName: appLables.cancelTravelRequest.tableHeader.travelReasonDesc, field: "fromDate" },
        {
            headerName: appLables.cancelTravelRequest.tableHeader.status, valueGetter: function (params) {
                return params.data.travelStatus === "Approved" ? params.data.travelStatus +  ' by level ' + params.data.approverLevel : params.data.travelStatus;
            }
        },
        {
            headerName: appLables.cancelTravelRequest.tableHeader.userComment,
            field: "userComment",
            cellRenderer: CustomCommentsRenderer,
        }
    ];

    const handleSelectedRows = (selectedRows) => {
        setSelectedRows(selectedRows);
    };

    useEffect(() => {
        const getAllTravelRequests = async () => {
            setIsLoading(true);
            try {
                const response = await axios.get(
                    `${END_POINT.ltsTravelURL}/api/travel/get-all-travel-request-of-user-for-cancellation/${localStorage.getItem("empCode")}`
                );
                setRowData(response.data.data);
            } catch (error) {
                console.error("API Error:", error);
            }
            setIsLoading(false);
        };
        getAllTravelRequests();
    }, [isLoad]);

    const cancelRequestForm = async () => {
        setIsLoading(true);
        try {
            if (selectedRows.length === 0) {
                NotifyUser(appLables.generic.labels.error, "Please select at least one row to cancel leave.");
                setIsLoading(false);
                return;
            }
            const commentsToStore = selectedRows.map((row) => ({
                id: row.id,
                userComment: row.userComment,
            }));
            const errorsByRow = commentsToStore.reduce((errors, comment) => {
                if (!comment.userComment) {
                    errors[comment.id] = true;
                }
                return errors;
            }, {});
            if (Object.keys(errorsByRow).length > 0) {
                NotifyUser(
                    appLables.generic.labels.error,
                    "Please enter comments for all selected rows."
                );
                setError(true);
                selectedRows.forEach((row) => {
                    const element = document.getElementById(`userComment_${row.id}`);
                    if (element && errorsByRow[row.id]) {
                        element.classList.add("error-border");
                    } else if (element) {
                        element.classList.remove("error-border");
                    }
                });
            } else {
                const response = await axios.post(
                    `${END_POINT.ltsTravelURL}/api/travel/cancel-travel-request/${localStorage.getItem("empCode")}`,
                    commentsToStore
                );
                if (response.data.message === "Travel Request(s) canceled successfully") {
                    NotifyUser(appLables.generic.labels.success, response.data.message);
                    setIsLoad(!isLoad);
                }
                else if (response.data.data[0].message === "Failed to cancel travel request") {
                    NotifyUser(appLables.generic.labels.warn, response.data.data.message);
                }
                else {
                    NotifyUser(appLables.generic.labels.error, response.data.data.message);
                }
            }
        } catch (error) {
            NotifyUser(appLables.generic.labels.error, error);
            console.error("Cancel Request Error:", error);
        }
        setIsLoading(false);
    };

    return (
        <div>
            <Card className="mt-1 me-2 mb-2">
                <Card.Header className="cardHeader">
                    <div className="cardHeading">
                        {appLables.cancelTravelRequest.headings.cancelTravelRequest}
                    </div>
                </Card.Header>
                <Card.Body>
                    <AgGrid
                        height={window.innerHeight - 200}
                        rows={rowData}
                        columns={columnDefs}
                        rowHeight={35}
                        headerHeight={40}
                        pagination={true}
                        pageSize={5}
                        showPageSize={true}
                        showSearch={true}
                        frameworkComponents={{ CustomCommentsRenderer }}
                        defaultColDef={{
                            filter: true,
                            sortable: true,
                            cellStyle: { wordBreak: "break-word" },
                            resizable: true,
                            flex: 1,
                            minWidth: 100,
                            wrapText: true,
                        }}
                        rowSelection="multiple"
                        getSelectedRows={handleSelectedRows}
                    />
                    <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
                        <div className="registerCompOffButton">
                            <button
                                className="btn btn-primary btn-md"
                                onClick={(e) => {
                                    cancelRequestForm(e);
                                }}
                            >
                                {appLables.cancelTravelRequest.buttons.cancelTravel}
                            </button>
                            &emsp;
                        </div>
                    </Row>
                </Card.Body>
            </Card>
            <Spinner loading={isLoading} />
        </div>
    );
}

export default CancelTravelRequest;
