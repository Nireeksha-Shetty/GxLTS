import React, { useEffect } from "react";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { Card, Col, Row } from "react-bootstrap";
import END_POINT from "../../END_POINT";
import { appLables } from "../../LabelConfig";
import { useState } from "react";
import Spinner from "../Spinner/Spinner";
import Chart from "react-apexcharts";

const Home = () => {
  const [rowData, setRowData] = useState([]);
  const [leaveBalanceData, setLeaveBalanceData] = useState([]);
  const [leaveConsumedData, setLeaveConsumedData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveSubCategory",
      tooltipField: "leaveType.leaveSubCategory",
    },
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
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",
      tooltipField: "noOfDays",
    },
    {
      headerName: appLables.generic.labels.status,
      field: "leaveStatus",
      tooltipField: "leaveStatus",
    },
  ];

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-leave-of-user/123`, {
          headers: {
            "Content-Type": "application/json",
          },
        })
        .then((response) => {
          setRowData(response.data.data.slice(0, 5));
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    const getAllLeaveBalanceOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-leave-balance/123`, {
          headers: {
            "Content-Type": "application/json",
          },
        })
        .then((response) => {
          setLeaveBalanceData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    const getAllLeaveConsumedOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsLeaveURL}/leave/get-all-consumed-leave/123`, {
          headers: {
            "Content-Type": "application/json",
          },
        })
        .then((response) => {
          setLeaveConsumedData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    getAllLeaveBalanceOfEmployee();
    getAllLeaveOfEmployee();
    getAllLeaveConsumedOfEmployee();
  }, []);

  return (
    <div className="page-content-home">
      <section className="Banner">
        <h1>LTS Dashboard</h1>
      </section>
      <Row className="mb-3">
        <Col sm={12} md={6} className="mb-2">
          <Card style={{ height: "400px" }} className="me-2">
            <Card.Header className="cardHeader">
              <div className="cardHeading">Leave Consumed</div>
            </Card.Header>
            <Card.Body>
              <Chart
                type="donut"
                width={500}
                height={500}
                series={leaveConsumedData.map((item) => item.noOfLeaveInDays)}
                options={{
                  labels: leaveConsumedData.map((item) => item.leaveType),
                  legend: {
                    // show: true,
                    // position: "bottom",
                  },
                  plotOptions: {
                    pie: {
                      donut: {
                        labels: {
                          show: true,
                          total: {
                            show: true,
                            fontSize: 30,
                            color: "#f90000",
                          },
                        },
                      },
                    },
                  },
                }}
              />
            </Card.Body>
          </Card>
        </Col>
        <Col sm={12} md={6} className="mb-2">
          <Card style={{ height: "400px" }} className="me-2">
            <Card.Header className="cardHeader">
              <div className="cardHeading">Leave Balance</div>
            </Card.Header>
            <Card.Body>
              {/* <Chart
                type="donut"
                width={500}
                height={500}
                series={leaveBalanceData.map((item) =>
                  item.balanceLeave >= 0
                    ? item.balanceLeave
                    : Math.abs(item.balanceLeave)
                )}
                options={{
                  labels: leaveBalanceData.map((item) => item.leaveType),
                  plotOptions: {
                    pie: {
                      donut: {
                        labels: {
                          show: true,
                          total: {
                            show: true,
                            fontSize: 30,
                            color: "#f90000",
                          },
                        },
                      },
                    },
                  },
                  dataLabels: {
                    style: {
                      colors: leaveBalanceData.map((item) =>
                        item.balanceLeave < 0 ? "#f90000" : "#000000"
                      ),
                    },
                  },
                }}
              /> */}
              
<Chart
  type="bar"
  width={520}
  height={350}

  series={[{
    name: "Balance Leave",
    data: leaveBalanceData.map((item) => item.balanceLeave )
  }]}
  options={{
    xaxis: {
      categories: leaveBalanceData.map((item) => item.leaveType),
    },
    plotOptions: {
      bar: {
        barHeight:19,
        colors: {
          ranges: [{
            from: -Infinity,
            to: 0,
            color: "#ff0000", // Red color for negative values
          }, {
            from: 0,
            to: Infinity,
            color: "#00E396", // Green color for positive values
          }],
        },
      },
    },
    // grid:{
    //   borderColor: 
    // }
  }}
/>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <hr />
      <Card className="mt-2 me-2 mb-3">
        <Card.Header className="cardHeader">
          <div className="cardHeading">Leave History</div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 396}
            rows={rowData}
            columns={columnDefs}
            rowHeight={35}
            headerHeight={40}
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
      <Spinner loading={isLoading} />
    </div>
  );
};

export default Home;
