import React, { useEffect, useState } from "react";
import END_POINT from "../../END_POINT";
import { Card, Col, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";

function LeaveHistory() {
  const [rowData, setRowData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveType.leaveType", tooltipField:"leaveType.leaveType"
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate", tooltipField:"fromDate"
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate", tooltipField:"toDate"
    },
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays", tooltipField:"noOfDays"
    },
    {
      headerName: appLables.generic.labels.status,
      field: "leaveStatus", tooltipField:"leaveStatus"
    },
    {
      headerName: appLables.leavesHistory.tableHeader.approvingAuth,
      field: "approverName", tooltipField:"approverName"
    },
    {
      headerName: appLables.generic.labels.leaveDesc,
      field: "leaveDescription", tooltipField:"leaveDescription"
    },
    {
      headerName: appLables.leavesHistory.tableHeader.empComments,
      field: "employeeComment", tooltipField:"employeeComment"
    },
    {
      headerName: appLables.generic.labels.managerComments,
      field: "managerComment", tooltipField:"managerComment"
    },
  ];

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/getAllLeaveOfUser/sgupta@gmail.com`, {
          headers: {
            'Content-Type': 'application/json',
          },
        })
        .then((response) => {
          setRowData(response.data.data);
        })
        .catch((error) => console.log(error));
        setIsLoading(false);
    };
    getAllLeaveOfEmployee();
  }, []);


  return (
    <div>
      <Card className="mt-1 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">{appLables.leavesHistory.headings.leavesHistory}</div>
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

export default LeaveHistory;
