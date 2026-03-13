import React, { useState, useEffect } from "react";
import { Card, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { appLables } from "../../LabelConfig";
import END_POINT from "../../END_POINT";
import { apiGet } from "../Util/Api";

function WorkFromHomeHistory() {
  const [rowData, setRowData] = useState([]);
  const [wfhHistory, setWfhHistory] = useState([]);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      tooltipField: "fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
      tooltipField: "toDate",
    },
    // { headerName: appLables.wfhHistory.tableHeader.date, field: "date" },
    // { headerName: appLables.wfhHistory.tableHeader.status, field: "statusName" },
    {
      headerName: "Status",
      field: "status",
      cellRenderer: (params) => {
        return (
          <div>
            <p> {params.data.status.statusName} </p>
          </div>
        );
      },
    },
    // { headerName: appLables.generic.labels.managerName, field: "managerName" },
    {
      headerName: appLables.wfhHistory.tableHeader.reasonForWFH,
      field: "reason",
    },
    {
      headerName: appLables.wfhHistory.tableHeader.workAccomplished,
      field: "workAccomplished",
    },
    // {
    //   headerName: appLables.wfhHistory.tableHeader.isBillable,
    //   field: "isBillable",
    // },
    // {
    //   headerName: appLables.wfhHistory.tableHeader.empComments,
    //   field: "empComments",
    // },
    {
      headerName: appLables.generic.labels.managerComments,
      field: "managerComments",
    },
  ];

  useEffect(() => {
    const getAllWFHRequests = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsWFHURL}/work-from-home/get-all-work-from-home-history/123`
        );
        const data = await response;
        // console.log(data.data, "historyData");
        // Assuming the payload structure is in data.data
        // setWfhHistory(data.data);
        setRowData(data.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    getAllWFHRequests();
  }, []);

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.wfhHistory.headings.wfhHistory}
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
      <Row className="mb-2" style={{ textAlign: "right" }}>
        <div className="registerCompOffButton">
          <button class="compoffApplyButton" onClick={() => {}}>
            {appLables.generic.buttons.exportToExcel}
          </button>
          &emsp;
        </div>
      </Row>
    </div>
  );
}

export default WorkFromHomeHistory;
