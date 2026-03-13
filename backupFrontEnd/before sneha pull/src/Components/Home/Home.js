import React, { useEffect } from "react";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { Card, Col, Modal, ModalBody, ModalHeader, Row, Table } from "react-bootstrap";
import END_POINT from "../../END_POINT";
import { appLables } from "../../LabelConfig";
import { useState } from "react";
import Spinner from "../Spinner/Spinner";
import Chart from "react-apexcharts";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { useNavigate } from "react-router";

const Home = () => {
  const [rowData, setRowData] = useState([]);
  const [leaveBalanceData, setLeaveBalanceData] = useState([]);
  const [leaveConsumedData, setLeaveConsumedData] = useState([]);
  const [wfhStatusData, setWfhStatusData] = useState([]);
  const [leaveApprovalCountData, setLeaveApprovalCountData] = useState("");
  const [wfoApprovalCountData, setWfoApprovalCountData] = useState("");
  const [wfhApprovalCountData, setWfhApprovalCountData] = useState("");
  const [travelApprovalCountData, setTravelApprovalCountData] = useState("");
  const [compOffApprovalCountData, setCompOffApprovalCountData] = useState("");
  const [leaveCancelApprovalCountData, setLeaveCancelApprovalCountData] =
    useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [dateState, setDateState] = useState(new Date());
  const navigate = useNavigate();
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);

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
      headerName: "View Approvers",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-info"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                setStatusDetails(params.data.leaveStatusFlux)
                setStatusDetailsModal(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const columnApprovalDefs = [
    {
      headerName: "Approval Type",
      field: "type",
      tooltipField: "type",
      cellStyle: { fontSize: "12px" },
      
    },
    {
      headerName: "Pending",
      field: "count",
      tooltipField: "count",
      maxWidth: 100,
      cellStyle: { fontSize: "12px" },
    },
  ];

  useEffect(() => {
    const getAllLeaveOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-all-leave-of-user/${localStorage.getItem(
            "empCode"
          )}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((response) => {
          setRowData(response.data.data.slice(0, 5));
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    const getAllLeaveBalanceOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-leave-balance/${localStorage.getItem("empCode")}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((response) => {
          setLeaveBalanceData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    const getAllLeaveConsumedOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-all-consumed-leave/${localStorage.getItem(
            "empCode"
          )}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((response) => {
          setLeaveConsumedData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    const getAllWorkFromHomeStatus = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${
            END_POINT.ltsWFHURL
          }/work-from-home/get-work-from-home-status/${localStorage.getItem(
            "empCode"
          )}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((response) => {
          setWfhStatusData(response.data.data);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    getAllLeaveBalanceOfEmployee();
    getAllLeaveOfEmployee();
    getAllLeaveConsumedOfEmployee();
    getAllWorkFromHomeStatus();
  }, []);

  useEffect(() => {
    const getAllLeaveApprovalCount = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-all-leave-of-approver/${localStorage.getItem(
            "empCode"
          )}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((response) => {
          setLeaveApprovalCountData(response.data.data.length);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    const getAllWfoApprovalCount = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${
            END_POINT.ltsWFOURL
          }/api/work-from-office/get-all-work-from-office-for-approver/${localStorage.getItem(
            "empCode"
          )}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((response) => {
          setWfoApprovalCountData(response.data.data.length);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    const getAllLeaveCancelledApprovalCount = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${
            END_POINT.ltsLeaveURL
          }/leave/get-all-cancel-leave-of-approver/${localStorage.getItem(
            "empCode"
          )}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        )
        .then((response) => {
          setLeaveCancelApprovalCountData(response.data.data.length);
        })
        .catch((error) => console.log(error));
      setIsLoading(false);
    };
    getAllLeaveApprovalCount();
    getAllWfoApprovalCount();
    getAllLeaveCancelledApprovalCount();
  }, []);

  const yourApprovals = [
    { type: "Leave", count: leaveApprovalCountData },
    { type: "WFH", count: 5 },
    { type: "WFO", count: wfoApprovalCountData },
    { type: "Travel", count: 3 },
    { type: "Comp-Off", count: 1 },
    { type: "Leave Cancellation", count: leaveCancelApprovalCountData },
  ];

  // Extracting dates and WFH status for the last 5 days
  const last5DaysData = wfhStatusData.slice(-5);
  // const dates = last5DaysData.map((item) => item.wfhDate);
  // const wfhStatus = last5DaysData.map((item) => item.wfhStatus);

  const tileClassName = ({ date }) => {
    const currentDate = new Date(date);
    currentDate.setHours(0, 0, 0, 0);

    const wfhEntry = last5DaysData.find((entry) => {
      const entryDate = new Date(entry.wfhDate);
      entryDate.setHours(0, 0, 0, 0);
      return entryDate.getTime() === currentDate.getTime();
    });

    if (wfhEntry) {
      return wfhEntry.wfhStatus === "Applied" ? "applied-date" : "missed-date";
    }

    return null;
  };

  const tileDisabled = ({ date }) => {
    // Disable weekends (Saturday and Sunday)
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const handleDateChange = (date) => {
    setDateState(date);
  };
  const minDate = new Date(
    Math.min(...last5DaysData.map((entry) => new Date(entry.wfhDate)))
  );
  const maxDate = new Date(
    Math.max(...last5DaysData.map((entry) => new Date(entry.wfhDate)))
  );

  const onApprovalGridClicked = (event) => {
    const { type } = event.data.type;
    const typeToEventKey = {
      'Leave': 'leavesApprove',
      'WFH':'WFH',
      'WFO':'WFO',
      'Travel':'Travel',
      'Leave Cancellation':'LeaveCancel',
      'Comp-Off':'compOff',
    };

    const eventKey = typeToEventKey[event.data.type];


    if (eventKey) {
      navigate(`approvals/approval`,{state:{tabName:eventKey}});
    }
  };

  const validRoles = ["Project Manager", "Department Head", "India Head", "Hr Head"];
  const shouldRenderPendingApprovals = validRoles.includes(localStorage.getItem("loggedInRole"));
  
  return (
    <div className="page-content-home">
      <section className="Banner">
        <h1>LTS Dashboard</h1>
      </section>
      {shouldRenderPendingApprovals ? (
        <Row className="mb-2 g-2 me-2">
          <Col md={3} className="mb-2">
            <Card style={{ height: "310px" }}>
              <Card.Header className="cardHeader">
                <div className="cardHeading">Leave Consumed</div>
              </Card.Header>
              <Card.Body>
                <Chart
                  type="donut"
                  width={260}
                  height={280}
                  series={leaveConsumedData.map((item) => item.noOfLeaveInDays)}
                  options={{
                    labels: leaveConsumedData.map((item) => item.leaveType),
                    theme: {
                      mode: "light",
                      palette: "palette1",
                    },
                    legend: {
                      show: true,
                      position: "bottom",
                    },
                    plotOptions: {
                      pie: {
                        donut: {
                          labels: {
                            show: true,
                            total: {
                              show: true,
                              fontSize: 14,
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
          <Col md={3} className="mb-2">
            <Card style={{ height: "310px" }}>
              <Card.Header className="cardHeader">
                <div className="cardHeading">Leave Balance</div>
              </Card.Header>
              <Card.Body
                // className="d-flex align-items-center"
                style={{ paddingLeft: "5px" }}
              >
                <Chart
                  type="bar"
                  width={270}
                  height={235}
                  className="balanceLeaveChart"
                  series={[
                    {
                      name: "Balance Leave",
                      data: leaveBalanceData.map((item) => ({
                        x: item.leaveType,
                        y: Math.abs(item.balanceLeave),
                        fillColor:
                          item.balanceLeave >= 0 ? "#00E396" : "#F44336",
                      })),
                    },
                  ]}
                  options={{
                    tooltip: { enabled: false },
                    xaxis: {
                      categories: leaveBalanceData.map(
                        (item) => item.leaveType
                      ),
                      labels: {
                        style: {
                          fontSize: 10, // Adjust the font size here
                        },
                      },
                    },
                    grid: {
                      xaxis: {
                        labels: {
                          style: {
                            fontSize: 10,
                          },
                        },
                      },
                    },
                    yaxis: {
                      axisTicks: {
                        show: true,
                      },
                    },
                    plotOptions: {
                      bar: {
                        barHeight: 10,
                      },
                    },
                    dataLabels: {
                      enabled: true,
                      formatter: function (
                        value,
                        { seriesIndex, dataPointIndex, w }
                      ) {
                        return leaveBalanceData[dataPointIndex].balanceLeave;
                      },
                    },
                    legend: {
                      show: true,
                      position: "bottom",
                      formatter: function (
                        value,
                        { seriesIndex, dataPointIndex, w }
                      ) {
                        if (leaveBalanceData[dataPointIndex].balanceLeave > 0) {
                          return "Positive";
                        } else {
                          return "Negative";
                        }
                      },
                      markers: {
                        fillColors: ["#00E396", "#F44336"], // Green for Applied, Red for Missed
                        radius: 12,
                      },
                    },
                  }}
                />
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="mb-2">
            <Card style={{ height: "310px" }}>
              <Card.Header className="cardHeader">
                <div className="cardHeading">Work From Home History</div>
              </Card.Header>
              <Card.Body
                className="d-flex align-items-center"
                style={{ flexDirection: "column" }}
              >
                <Calendar
                  onChange={handleDateChange}
                  value={dateState}
                  tileClassName={tileClassName}
                  // showNeighboringMonth={false}
                  tileDisabled={tileDisabled}
                  minDate={minDate}
                  maxDate={maxDate}
                />
                <div className="legend">
                  <div className="legend-item">
                    <div className="legend-dot applied-dot"></div>
                    <span className="legend-label">Applied</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-dot missed-dot"></div>
                    <span className="legend-label">Not Applied</span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="mb-2">
            <Card style={{ height: "310px" }}>
              <Card.Header className="cardHeader">
                <div className="cardHeading">Pending Approval(s)</div>
              </Card.Header>
              <Card.Body>
                <AgGrid
                  height={window.innerHeight - 362}
                  rows={yourApprovals}
                  columns={columnApprovalDefs}
                  onRowClicked={onApprovalGridClicked}
                  rowHeight={35}
                  headerHeight={40}
                  defaultColDef={{
                    // filter: true,
                    // sortable: true,
                    cellStyle: { wordBreak: "break-word" },
                    // resizable: true,
                    flex: 1,
                    minWidth: 100,
                    wrapText: true,
                  }}
                />
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : (
        <Row className="mb-2 g-2 me-2">
          <Col md={4} className="mb-2">
            <Card style={{ height: "310px" }}>
              <Card.Header className="cardHeader">
                <div className="cardHeading">Leave Consumed</div>
              </Card.Header>
              <Card.Body>
                <Chart
                  type="donut"
                  width={340}
                  height={280}
                  series={leaveConsumedData.map((item) => item.noOfLeaveInDays)}
                  options={{
                    labels: leaveConsumedData.map((item) => item.leaveType),
                    theme: {
                      mode: "light",
                      palette: "palette1",
                    },
                    legend: {
                      show: true,
                      position: "bottom",
                    },
                    plotOptions: {
                      pie: {
                        donut: {
                          labels: {
                            show: true,
                            total: {
                              show: true,
                              fontSize: 14,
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
          <Col md={4} className="mb-2">
            <Card style={{ height: "310px" }}>
              <Card.Header className="cardHeader">
                <div className="cardHeading">Leave Balance</div>
              </Card.Header>
              <Card.Body className="d-flex align-items-center">
                <Chart
                  type="bar"
                  width={330}
                  height={235}
                  className="balanceLeaveChart"
                  series={[
                    {
                      name: "Balance Leave",
                      data: leaveBalanceData.map((item) => ({
                        x: item.leaveType,
                        y: Math.abs(item.balanceLeave),
                        fillColor:
                          item.balanceLeave >= 0 ? "#00E396" : "#F44336",
                      })),
                    },
                  ]}
                  options={{
                    tooltip: { enabled: false },
                    xaxis: {
                      categories: leaveBalanceData.map(
                        (item) => item.leaveType
                      ),
                      labels: {
                        style: {
                          fontSize: 10, // Adjust the font size here
                        },
                      },
                    },
                    grid: {
                      xaxis: {
                        labels: {
                          style: {
                            fontSize: 10,
                          },
                        },
                      },
                    },
                    yaxis: {
                      axisTicks: {
                        show: true,
                      },
                    },
                    plotOptions: {
                      bar: {
                        barHeight: 10,
                      },
                    },
                    dataLabels: {
                      enabled: true,
                      formatter: function (
                        value,
                        { seriesIndex, dataPointIndex, w }
                      ) {
                        return leaveBalanceData[dataPointIndex].balanceLeave;
                      },
                    },
                    legend: {
                      show: true,
                      position: "bottom",
                      formatter: function (
                        value,
                        { seriesIndex, dataPointIndex, w }
                      ) {
                        if (leaveBalanceData[dataPointIndex].balanceLeave > 0) {
                          return "Positive";
                        } else {
                          return "Negative";
                        }
                      },
                      markers: {
                        fillColors: ["#00E396", "#F44336"], // Green for Applied, Red for Missed
                        radius: 12,
                      },
                    },
                  }}
                />
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-2">
            <Card style={{ height: "310px" }}>
              <Card.Header className="cardHeader">
                <div className="cardHeading">Work From Home History</div>
              </Card.Header>
              <Card.Body
                className="d-flex align-items-center"
                style={{ flexDirection: "column" }}
              >
                <Calendar
                  onChange={handleDateChange}
                  value={dateState}
                  tileClassName={tileClassName}
                  // showNeighboringMonth={false}
                  tileDisabled={tileDisabled}
                  minDate={minDate}
                  maxDate={maxDate}
                />
                <div className="legend">
                  <div className="legend-item">
                    <div className="legend-dot applied-dot"></div>
                    <span className="legend-label">Applied</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-dot missed-dot"></div>
                    <span className="legend-label">Not Applied</span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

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
      <Modal
        show={statusDetailsModal}
        onHide={() => {
          setStatusDetailsModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Approver Details</ModalHeader>
        <ModalBody
          className="p-3"
          style={{ maxHeight: "20rem", overflowY: "auto" }}
        >
          {statusDetails.length !== 0 ? (
            <Table className="mt-2" striped bordered>
              <tbody>
                <tr>
                  <th>Approver Name</th>
                  <th>Status</th>
                  <th>Approver Comment</th>
                </tr>
                {statusDetails.map((item) => (
                  <tr>
                    <td>{item.approverName}</td>
                    <td>{item.status}</td>
                    <td>{item.approverComment}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <text>No approver assigned!</text>
          )}
        </ModalBody>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
};

export default Home;
