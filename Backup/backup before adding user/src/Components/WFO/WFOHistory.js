import React, { useState, useEffect } from "react";
import { Card } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";
import END_POINT from "../../END_POINT";
import { apiGet } from "../Util/Api";

function WorkFromOfficeHistory() {
    const [rowData, setRowData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [load, setLoad] = useState(false);

    const columnDefs = [
        { headerName: appLables.applyWfo.tableHeader.fromDate, field: "fromDate" },
        { headerName: appLables.applyWfo.tableHeader.toDate, field: "toDate" },
        { headerName: appLables.applyWfo.tableHeader.location, field: "officeLocationName" },
        { headerName: appLables.applyWfo.tableHeader.office, field: "officeBuildingName" },
        { headerName: appLables.applyWfo.tableHeader.status, field: "wfoStatus" },
        { headerName: appLables.applyWfo.tableHeader.approverName, field: "approverName" }
    ];

    useEffect(() => {
        setIsLoading(true);
        const getAllWFORequests = async () => {
          try { 
            const response = await apiGet(
              `${END_POINT.ltsWFOURL}/api/work-from-office/get-work-from-office-history/123`
            );
            console.log("response--------------", response);
            if (response.data != null) {
              console.log("response---", response.data);
              setRowData(response.data);
            }
          } catch (error) {
            console.error(error);
          }
          setIsLoading(false);
        };
        getAllWFORequests();
      }, [load]); 

    return (
        <div>
            <Card className="mt-3 me-2 mb-2">
                <Card.Header className="cardHeader">
                    <div className="cardHeading">
                        {appLables.wfoHistory.headings.wfoHistory}
                    </div>
                </Card.Header>
                <Card.Body>
                    <AgGrid
                        height={window.innerHeight - 305}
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
        </div>
    );
}

export default WorkFromOfficeHistory;