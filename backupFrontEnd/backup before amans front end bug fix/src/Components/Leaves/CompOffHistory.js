import React, { useEffect, useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import END_POINT from "../../END_POINT";
import Spinner from "../Spinner/Spinner";

function CompOffHistory() {
  const [rowData, setRowData] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.resourceName,
      field: "username", tooltipField:"username"
    },
    { 
      headerName: appLables.generic.labels.workedHours, 
      field: "workedHours", tooltipField:"workedHours"
    },
    { 
      headerName: appLables.generic.labels.workedOn, 
      field: "workedOn", tooltipField:"workedOn"
    },
    {
      headerName: appLables.generic.labels.registeredOn,
      field: "registeredOn", tooltipField:"registeredOn"
    },
    { 
      headerName: appLables.generic.labels.leaveStatus, 
      field: "compOffStatus", tooltipField:"compOffStatus"
    },
    {
      headerName: "Description",
      field: "compOffDescription", tooltipField:"description"
    },
    {
      headerName: appLables.generic.labels.approvalManager,
      field: "approverName", tooltipField:"approverName"
    },
    {
      headerName: appLables.compOffHistory.tableHeader.approvalManagerComments,
      field: "managerComment", tooltipField:"managerComment"
    },
  ];

  useEffect(() => {
    const getAllCompOffOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsURL}/comp-off/get-comp-off-request/sgupta@gmail.com`
        )
        .then((response) => {
          setRowData(response.data.data);
        })
        .catch((error) => console.log(error));
        setIsLoading(false);
    };
    getAllCompOffOfEmployee();
  }, [isLoad]);

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">{appLables.compOffHistory.headings.compOffHistory}</div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 195}
            rows={rowData}
            columns={columnDefs}
            rowHeight={35}
            headerHeight={40}
            pagination={true}
            pageSize={10}
            showPageSize={true}
            showSearch={true}
            defaultColDef={{
              //   filter: true,
              sortable: true,
              cellStyle: { wordBreak: "break-word" },
              resizable: true,
              flex: 1,
              minWidth: 100,
              //   wrapText: true,
            }}
          />
          <Row md={1} style={{ textAlign: "right" }}>
            <Col>
              <button className="exportToExcelButton">
                {appLables.generic.buttons.exportToExcel}
              </button>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      <Spinner loading={isLoading} />
    </div>
  );
}
export default CompOffHistory;
