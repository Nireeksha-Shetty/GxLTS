import React, { useState, useEffect } from "react";
import { Card, Col, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import END_POINT from "../../END_POINT";
import SwipeDetails from "./SwipeDetails";
import { appLables } from "../../LabelConfig";

function Attendance() {
  const [swipeInDetailsList, setSwipeInDetailsList] = useState([]);
  const [swipeDetailsModal, setSwipeDetailsModal] = useState(false);
  const columnDefs = [
    {
      headerName: appLables.generic.labels.empCode,
      field: "empCode",
    },
    {
      headerName: appLables.generic.labels.empName,
      field: "empName",
    },
    {
      headerName: appLables.attendance.tableHeader.swipeDate,
      field: "swipeDate",
    },
    {
      headerName: appLables.attendance.tableHeader.totalInTimeHours,
      field: "inTimeHours",
    },
    {
      headerName: appLables.attendance.tableHeader.weeklyAvgHours,
      field: "weeklyAvgHours",
    },
  ];
  // useEffect(() => {
  //   const getSwipeInDetails = async () => {
  //     await axios
  //       .get(`${END_POINT.ltsURL}/attendance/getSwipeInDetails/Sonu Gupta`)
  //       .then((respose) => {
  //         setSwipeInDetailsList(respose.data);
  //       })
  //       .catch((error) => console.log(error));
  //   };
  //   getSwipeInDetails();
  // }, []);
  useEffect(() => {
    // Simulated data demonstration purposes
    const swipeDetails = [
      {
        empCode: "3988",
        empName: "Sriraksha",
        swipeDate: "2023-09-12",
        inTimeHours: "7 Hrs 52 Mns",
        weeklyAvgHours: "7 Hrs 52 Mns",
      },
      {
        empCode: "3989",
        empName: "Raksha",
        swipeDate: "2023-09-13",
        inTimeHours: "7 Hrs 52 Mns",
        weeklyAvgHours: "7 Hrs 52 Mns",
      },
    ];
    setSwipeInDetailsList(swipeDetails);
  }, []);
  const handleSelectedRows = (selectedRows) => {
    console.log("Selected Rows:", selectedRows);
  };
  const onRowClicked = () => {
    setSwipeDetailsModal(true);
  };
  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">{appLables.attendance.headings.resourceInTimeHours}</div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 235}
            rows={swipeInDetailsList}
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
            rowSelection="multiple"
            getSelectedRows={handleSelectedRows}
            onRowClicked={onRowClicked}
          />
          <Row className="mb-0 mt-3">
            <Col style={{ textAlign: "left" }}>
              <b>{appLables.attendance.message.noteMsg}</b>
            </Col>
            <Col style={{ textAlign: "right" }}>
              <div className="registerCompOffButton">
                <button
                  class="btn btn-primary btn-md "
                  onClick={() => {
                    // setCreateButtonClicked(true);
                  }}
                >
                  {appLables.generic.buttons.exportToExcel}
                </button>
                &emsp;
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      {swipeDetailsModal && <SwipeDetails show={setSwipeDetailsModal} />}
    </div>
  );
}

export default Attendance;
