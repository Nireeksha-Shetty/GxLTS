import React, { useEffect, useMemo } from "react";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { Button, Card, Col, Modal, ModalBody, ModalHeader, Row, Table } from "react-bootstrap";
import END_POINT from "../../END_POINT";
import { appLables } from "../../LabelConfig";
import { useState } from "react";
import Spinner from "../Spinner/Spinner";
import Chart from "react-apexcharts";
import { useNavigate } from "react-router-dom";
import { addDays, addWeeks, endOfWeek, format, setDate, startOfWeek } from "date-fns";
import { GridOptionsService } from "ag-grid-community";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import ReactDatePicker from "react-datepicker";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";

const Home = () => {
  const [rowData, setRowData] = useState([]);
  const [rowData1, setRowData1] = useState([]);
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
  const [showGraphs, setShowGraphs] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [dateState, setDateState] = useState(new Date());
  const navigate = useNavigate();
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [externalFilter, setExternalFilter] = useState('All');
  const [filteredColumnDefs, setFilteredColumnDefs] = useState([]);
  const [fromDate, setFromDate] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [toDate, setToDate] = useState(
    addDays(startOfWeek(addWeeks(new Date(), 2), { weekStartsOn: 1 }), 4)
  );
  const [filterFromDate, setFilterFromDate] = useState()
  const [filterToDate, setFilterToDate] = useState()

  const getCellStyle = (params) => {
    const cellValue = params.value;
    let cellStyle = {};

    if (cellValue === 'Maternity Leave') {
      cellStyle = { backgroundColor: '#603808', color: 'white', border: '1px solid white', textAlign: 'center', paddingTop:'0.3%'};
    } else if (cellValue === 'Work From Home') {
      cellStyle = { backgroundColor: '#ffbe0b', color: 'black', border: '1px solid white', textAlign: 'center', paddingTop:'0.3%' };
    } else if (cellValue === 'Marriage Leave') {
      cellStyle = { backgroundColor: '#f94144', color: 'black', border: '1px solid white', textAlign: 'center', paddingTop:'0.3%' };
    } else if (cellValue === 'Casual Leave') {
      cellStyle = { backgroundColor: '#0077b6', color: 'white', border: '1px solid white', textAlign: 'center', paddingTop:'0.3%' };
    } else if (cellValue === 'Earned Leave') {
      cellStyle = { backgroundColor: '#124559', color: 'white', border: '1px solid white', textAlign: 'center', paddingTop:'0.3%' };
    } else if (cellValue === 'Medical Leave') {
      cellStyle = { backgroundColor: '#e7c6ff', color: 'white', border: '1px solid white', textAlign: 'center', paddingTop:'0.3%' };
    } else if (cellValue === 'Miscarriage Leave') {
      cellStyle = { backgroundColor: '#6d597a', color: 'white', border: '1px solid white', textAlign: 'center', paddingTop:'0.3%' };
    } else if (cellValue === 'Comp-Off') {
      cellStyle = { backgroundColor: '#fb8500', color: 'white', border: '1px solid white', textAlign: 'center', paddingTop:'0.3%' };
    } else if (cellValue === 'Bereavement Leave') {
      cellStyle = { backgroundColor: '#ce1483', color: 'white', border: '1px solid white', textAlign: 'center', paddingTop:'0.3%' };
    } else if (cellValue === 'LOP') {
      cellStyle = { backgroundColor: '#ecf39e', color: 'white', border: '1px solid white', textAlign: 'center', paddingTop:'0.3%' };
    } else if (cellValue === undefined || cellValue === null || cellValue === '') {
      cellStyle = { backgroundColor: '#27a300', color: 'white', border: '1px solid white', textAlign: 'center', paddingTop:'0.3%' };
    }
    return cellStyle;
  };

  const legendData = [
    { label: 'EL', color: '#124559', leaveType: 'Earned Leave' },
    { label: 'CL', color: '#0077b6', leaveType: 'Casual Leave' },
    { label: 'MTL', color: '#603808', leaveType: 'Maternity Leave' },
    { label: 'ML', color: '#e7c6ff', leaveType: 'Medical Leave' },
    { label: 'WFH', color: '#ffbe0b', leaveType: 'Work From Home' },
    { label: 'MGL', color: '#f94144', leaveType: 'Marriage Leave' },
    { label: 'MCL', color: '#6d597a', leaveType: 'Miscarriage Leave' },
    { label: 'BL', color: '#ce1483', leaveType: 'Bereavement Leave' },
    { label: 'CO', color: '#fb8500', leaveType: 'Comp-Off' },
    { label: 'LOP', color: '#ecf39e', leaveType: 'LOP' },
    { label: 'NA', color: '#27a300', leaveType: 'Status Not Available' },

  ];


  const getCellRenderer = (params) => {
    const cellValue = params.value;

    if (cellValue === 'Work From Home') {
      return 'WFH';
    }
    else if (cellValue === 'Earned Leave') {
      return 'EL'
    }
    else if (cellValue === 'Medical Leave') {
      return 'ML'
    }
    else if (cellValue === 'Casual Leave') {
      return 'CL'
    }
    else if (cellValue === 'Marriage Leave') {
      return 'MGL'
    }
    else if (cellValue === 'Maternity Leave') {
      return 'MTL'
    }
    else if (cellValue === 'Miscarriage Leave') {
      return 'MCL'
    }
    else if (cellValue === 'Comp-Off') {
      return 'CO'
    }
    else if (cellValue === 'Bereavement Leave') {
      return 'BL'
    }
    else if (cellValue === 'Optional Holiday') {
      return 'OH'
    }
    return cellValue;
  };

  const generateColumnDefs = (startDate, endDate) => {

    let currentDate = new Date(startDate);
    const finalEndDate = new Date(endDate);

    const columnDefs = [
      {
        headerName: 'Name',
        field: 'name',
      },
    ];

    while (currentDate <= finalEndDate) {
      const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;

      if (!isWeekend) {
        const formattedDate = format(currentDate, "yyyy-MM-dd");

        columnDefs.push({
          headerName: formattedDate,
          field: formattedDate,
          cellStyle: getCellStyle,
          cellRenderer: getCellRenderer,
          width: '107px',
        });
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return columnDefs;
  };

  const filteredRowData = useMemo(() => {
    if (externalFilter === 'All') {
      return rowData;
    }

    return rowData.map(row => {
      const updatedRow = {
        name: row.name,
      };

      Object.keys(row).forEach(key => {
        if (key !== 'name' && (row[key] === externalFilter || externalFilter === 'All')) {
          updatedRow[key] = row[key];
        }
      });

      return updatedRow;
    });
  }, [externalFilter, rowData]);

  const columnApprovalDefs = [
    {
      headerName: "Approval Type",
      field: "type",
      cellStyle: { fontSize: "12px" },
    },
    {
      headerName: "Pending",
      field: "count",
      maxWidth: 100,
      cellStyle: function (params) {
        if (params.node.data.count > 0) {
          return { color: '#00E396', fontWeight: '600', fontSize: "12px", cursor: "pointer" };
        } else {
          return { color: '#F44336', fontWeight: '600', fontSize: "12px", cursor: "pointer" };
        }
      }

    },
  ];

  const getRowData = (startDate, endDate) => {
    console.log("entered into getRowData", startDate, endDate)
    if (localStorage.getItem("loggedInRole") !== 'Project Manager') {
      const data = {
        fromDate: format(startDate, "yyyy-MM-dd"),
        toDate: format(endDate, "yyyy-MM-dd")
      };

      axios
        .post(`${END_POINT.ltsLeaveURL}/leave/get-all-leaves-and-wfh-of-user/${localStorage.getItem("empCode")}`, data)
        .then((response) => {
          const formattedDate = response.data.data.formattedDate;
          console.log("rowDate", response.data.data)
          const rowData = [
            {
              name: response.data.data.name,
              ...formattedDate
            }
          ];

          setRowData(rowData);

          const newColumnDefs = generateColumnDefs(startDate, endDate);
          setFilteredColumnDefs(newColumnDefs);
          console.log("new column defs", newColumnDefs)
        })
        .catch((error) => {
          console.log(error.data);
        });

    } else {
      const data = {
        fromDate: format(startDate, "yyyy-MM-dd"),
        toDate: format(endDate, "yyyy-MM-dd")
      };
      axios
        .post(`${END_POINT.ltsLeaveURL}/leave/get-all-leaves-and-wfh-for-manager/${localStorage.getItem("empCode")}`, data)
        .then((response) => {
          const managerData = response.data.data;

          const combinedFormattedDate = managerData.reduce((acc, entry) => {
            const key = entry.name;
            if (!acc[key]) {
              acc[key] = {};
            }
            Object.entries(entry.formattedDate).forEach(([date, leaveType]) => {
              if (!acc[key][date]) {
                acc[key][date] = leaveType;
              } else {
                acc[key][date] += `, ${leaveType}`;
              }
            });
            return acc;
          }, {});

          const transformedData = Object.keys(combinedFormattedDate).map((name) => ({
            name,
            ...combinedFormattedDate[name]
          }));
          setRowData(transformedData);
          const newColumnDefs = generateColumnDefs(startDate, endDate);
          setFilteredColumnDefs(newColumnDefs);
        })
        .catch((error) => {
          console.log(error.data);
        });
    }
  };


  useEffect(() => {
    const getAllLeaveBalanceOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsLeaveURL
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
          `${END_POINT.ltsLeaveURL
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
          `${END_POINT.ltsWFHURL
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
    getAllLeaveConsumedOfEmployee();
    getAllWorkFromHomeStatus();
  }, []);

  const updateFilteredColumnDefs = (filterOption) => {
    const updatedDefs = filteredColumnDefs.map((colDef) => {
      if (filterOption === 'All') {
        return { ...colDef, hide: false };
      } else {
        const isVisible = colDef.field === 'name' || rowData.some(row => row[colDef.field] === filterOption);
        return { ...colDef, hide: !isVisible };
      }
    });
    setFilteredColumnDefs(updatedDefs);
  };

  useEffect(() => {
    getRowData(fromDate, toDate);
  }, [fromDate, toDate]);

  const handleDateRangeChange = () => {
    if (
      filterFromDate &&
      filterToDate &&
      filterFromDate instanceof Date &&
      filterToDate instanceof Date &&
      filterFromDate < filterToDate
    ) {
      console.log("Both dates are valid and in correct order:", "start date", filterFromDate, "end date", filterToDate);
      getRowData(filterFromDate, filterToDate);
    } else {
      setFromDate(startOfWeek(new Date(), { weekStartsOn: 1 }));
      setToDate(addDays(startOfWeek(addWeeks(new Date(), 2), { weekStartsOn: 1 }), 4));
      getRowData(fromDate, toDate);
    }
  };

  useEffect(() => {
    handleDateRangeChange(
      startOfWeek(new Date(), { weekStartsOn: 1 }),
      addDays(startOfWeek(addWeeks(new Date(), 2), { weekStartsOn: 1 }), 4)
    );
  }, []);

  useEffect(() => {
    const getAllLeaveApprovalCount = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsLeaveURL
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
          `${END_POINT.ltsWFOURL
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
          `${END_POINT.ltsLeaveURL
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
    { type: "Comp-Off", count: 0 },
    { type: "Leave Cancellation", count: leaveCancelApprovalCountData },
  ];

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
      'WFH': 'WFH',
      'WFO': 'WFO',
      'Travel': 'Travel',
      'Leave Cancellation': 'LeaveCancel',
      'Comp-Off': 'compOff',
    };

    const eventKey = typeToEventKey[event.data.type];
    if (eventKey && event.data.count > 0) {
      navigate(`approvals/approval`, { state: { tabName: eventKey } });
    }
  };

  const validRoles = ["Project Manager", "Department Head", "India Head", "Hr Head"];
  const shouldRenderPendingApprovals = validRoles.includes(localStorage.getItem("loggedInRole"));

  const handleToggleGraphs = () => {
    setShowGraphs((prevShowGraphs) => !prevShowGraphs);
  };
  const totalLeaveCount = leaveConsumedData.reduce((acc, item) => acc + item.noOfLeaveInDays, 0);

  const chartOptions = {
    labels: leaveConsumedData.map((item) => item.leaveType),
    theme: {
      mode: 'light',
      palette: 'palette1',
    },
    legend: {
      show: true,
      position: 'bottom',
    },
    plotOptions: {
      pie: {
        donut: {
          labels: {
            show: true,
            total: {
              show: true,
              fontSize: 14,
              color: '#f90000',
            },
          },
        },
      },
    },
  };

  return (
    <div className="page-content-home">
      <section className="Banner">
        <h1>Leave Tracking System Dashboard</h1>
      </section>
      <div className="text-chart-end">
        <span
          onClick={handleToggleGraphs}
          style={{ cursor: 'pointer' }}
        >
          {showGraphs ? (
            <div className="hide-chart-main" >
              <span style={{ marginRight: '5px' }}>Hide</span>
              <i className="fa fa-compress" title="Hide Charts" />
            </div>
          ) : (
            <div className="show-chart-main">
              <span style={{ marginRight: '5px' }}>Show</span>
              <i className="fa fa-expand" title="Show Charts" />
            </div>

          )}
        </span>
      </div>
      {shouldRenderPendingApprovals ? (
        // <Row className="mb-2 g-2 me-2">
        <Row className={`mb-2 g-2 me-2 ${showGraphs ? 'show-graphs' : 'hide-graphs'}`}>

          {showGraphs && (
            <>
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
                    style={{ paddingLeft: "0px", height: "200px" }}
                  >
                    <Chart
                      type="bar"
                      width={270}
                      height={250}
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
                    <div className="legend-main-calendar">
                      <div className="legend-items">
                        <div className="legend-dot applied-dot"></div>
                        <span className="legend-label">Applied</span>
                      </div>
                      <div className="legend-items">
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
                      height={244}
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
            </>
          )}
          <hr />
        </Row>
      ) : (
        // <Row className="mb-2 g-2 me-2">
        <Row className={`mb-2 g-2 me-2 ${showGraphs ? 'show-graphs' : 'hide-graphs'}`}>

          {showGraphs && (
            <>
              <Col md={4} className="mb-2">
                <Card style={{ height: "310px" }}>
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">Leave Consumed</div>
                  </Card.Header>
                  <Card.Body>
                    {/* <div> */}
                    {totalLeaveCount > 0 ? (
                      <Chart
                        type="donut"
                        width={340}
                        height={280}
                        series={leaveConsumedData.map((item) => item.noOfLeaveInDays)}
                        options={chartOptions}
                      />
                    ) : (
                      // <div className="no-chart-data-main">No data available for the chart.</div>
                      <div className="no-chart-data-container">
                        <div className="no-chart-data-message">No Leaves Consumed.</div>
                      </div>
                    )}
                    {/* </div> */}
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4} className="mb-2">
                <Card style={{ height: "310px" }}>
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">Leave Balance</div>
                  </Card.Header>
                  <Card.Body style={{ height: "200px" }}>
                    <Chart
                      type="bar"
                      width={330}
                      height={255}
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
                    <div className="legend-main-calendar">
                      <div className="legend-items">
                        <div className="legend-dot applied-dot"></div>
                        <span className="legend-label">Applied</span>
                      </div>
                      <div className="legend-items">
                        <div className="legend-dot missed-dot"></div>
                        <span className="legend-label">Not Applied</span>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <hr />
            </>
          )}
        </Row>
      )}

      {/* <Card className="mt-2 me-2 mb-3">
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
      </Card> */}
      <Card className="me-2 mb-3">
        <Card.Header className="cardHeader">
          <div className="cardHeading">Status</div>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={4}>
              <Row>
                <Col md={7}>
                  <select
                    className="home-external-filter"
                    id="filter"
                    value={externalFilter}
                    onChange={(e) => {
                      setExternalFilter(e.target.value);
                      updateFilteredColumnDefs(e.target.value);
                    }}
                  >
                    <option value="All">All</option>

                    <option value="Work From Home">Work From Home</option>
                    <option value="Casual Leave">Casual Leave</option>
                    <option value="Earned Leave">Earned Leave</option>
                    <option value="Medical Leave">Medical Leave</option>
                    <option value="Marriage Leave">Marriage Leave</option>
                    <option value="Maternity Leave">Maternity Leave</option>
                    <option value="Bereavement Leave">Bereavement Leave</option>
                    <option value="Miscarriage Leave">Miscarriage Leave</option>
                    <option value="LOP">LOP</option>
                    <option value="Comp-Off">Comp-Off</option>
                    <option value="Optional Holiday">Optional Holiday</option>
                  </select>
                </Col>
                <Col md={5} >
                  <label >
                    {appLables.generic.labels.fromDate}:
                    <span className="classification_star">*</span>
                  </label>
                </Col>
              </Row>
            </Col>
            <Col md={8}>
              <Row>
                <Col md={4}>
                  <CustomReactDatePicker
                    selected={filterFromDate}
                    onChange={(date) => setFilterFromDate(date)}
                    showCalendarIcon={true}
                    placeholder="From Date"
                  />
                </Col>
                <Col md={2} >
                  <label>
                    {appLables.generic.labels.toDate}:
                    <span className="classification_star">*</span>
                  </label>
                </Col>
                <Col md={4}>
                  <CustomReactDatePicker
                    selected={filterToDate}
                    onChange={(date) => setFilterToDate(date)}
                    showCalendarIcon={true}
                    placeholder="To Date"
                  />
                </Col>
                <Col md={2}>
                  <Button class="homepageFilterButton" onClick={() => handleDateRangeChange()}>Filter Data</Button>
                </Col>
              </Row>
            </Col>
          </Row>
          <AgGrid
            height={window.innerHeight - 300}
            rows={filteredRowData}
            rowHeight={80}
            columns={filteredColumnDefs}
            headerHeight={100}
            defaultColDef={{
              filter: false,
              sortable: false,
              cellStyle: { wordBreak: "break-word" },
              resizable: false,
              wrapText: true,
            }}
          />
          <div>
            <div className="legend">
              {legendData.map((legendItem) => (
                <div key={legendItem.label} className="legend-item">
                  <div className="legend-color-box" style={{ backgroundColor: legendItem.color }}></div>
                  <p className="legend-leave-type">&nbsp;{legendItem.leaveType} (<span className="legend-label">{legendItem.label}</span>)</p>
                </div>
              ))}
            </div>
          </div>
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
