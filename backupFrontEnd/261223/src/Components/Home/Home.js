import React, { useEffect, useMemo, useRef } from "react";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import {
  Button,
  Card,
  Col,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
  Table,
} from "react-bootstrap";
import END_POINT from "../../END_POINT";
import { appLables } from "../../LabelConfig";
import { useState } from "react";
import Spinner from "../Spinner/Spinner";
import Chart from "react-apexcharts";
import { useNavigate } from "react-router-dom";
import {
  addDays,
  addWeeks,
  differenceInDays,
  endOfWeek,
  format,
  isAfter,
  isWeekend,
  setDate,
  startOfWeek,
} from "date-fns";
import { GridOptionsService } from "ag-grid-community";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";
import NotifyUser from "../Notifications/NotifyUser";

const Home = () => {
  const [rowData, setRowData] = useState([]);
  const [leaveBalanceData, setLeaveBalanceData] = useState([]);
  const [leaveConsumedData, setLeaveConsumedData] = useState([]);
  const [wfhStatusData, setWfhStatusData] = useState([]);
  const [mappedApprovals, setMappedApprovals] = useState([]);
  const [showGraphs, setShowGraphs] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [dateState, setDateState] = useState(new Date());
  const navigate = useNavigate();
  const [statusDetailsModal, setStatusDetailsModal] = useState(false);
  const [statusDetails, setStatusDetails] = useState([]);
  const [externalFilter, setExternalFilter] = useState("All");
  const [filteredColumnDefs, setFilteredColumnDefs] = useState([]);
  const [colorCodes, setColorCodes] = useState([]);
  const [fromDate, setFromDate] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [toDate, setToDate] = useState(
    addDays(startOfWeek(addWeeks(new Date(), 2), { weekStartsOn: 1 }), 4)
  );
  const [filterFromDate, setFilterFromDate] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [filterToDate, setFilterToDate] = useState(
    addDays(startOfWeek(addWeeks(new Date(), 2), { weekStartsOn: 1 }), 4)
  );
  const isMounted = useRef(true);
  const validRoles = [
    "Project Manager",
    "Department Head",
    "India Head",
    "Hr Head",
  ];
  const shouldRenderPendingApprovals = validRoles.includes(
    localStorage.getItem("loggedInRole")
  );
  const [isUseEffectLoading, setIsUseEffectLoading] = useState(true);
  const [, forceUpdate] = useState();

  useEffect(() => {
    const getAllColorCodes = async () => {
      try {
        const response = await axios.get(
          `${END_POINT.ltsLeaveURL}/leave/get-all-color-codes`
        );
        if (Array.isArray(response.data.data)) {
          setColorCodes(response.data.data);
          setIsUseEffectLoading(false);
        }
      } catch (error) {
        console.log(error.data);
        setIsUseEffectLoading(false);
      }
    };
    getAllColorCodes();
  }, []);

  const getCellRenderer = (params) => {
    const cellValue = params.value;
    if (cellValue === 'Work From Home') {
      return 'WFH';
    }
    const colorCodeObj = colorCodes.find((code) => code.leaveType === cellValue);

    return colorCodeObj ? colorCodeObj.shortForm : cellValue;
  };

  const getCellStyle = (params) => {
    const cellValue = params.value;
    var colorCodeObj = colorCodes.find((code) => code.leaveType === cellValue);

    let cellStyle = {};
    if (colorCodeObj) {
      cellStyle = {
        backgroundColor: colorCodeObj.colorCode,
        color: "white",
        border: "1px solid white",
        textAlign: "center",
        paddingTop: "1%",
      };
    }
    else if (cellValue === 'Work From Home') {
      cellStyle = {
        backgroundColor: "#f4f0bb",
        color: "Black",
        border: "1px solid white",
        textAlign: "center",
        paddingTop: "1%",
      };
    } else if (
      cellValue === undefined ||
      cellValue === null ||
      cellValue === ""
    ) {
      cellStyle = {
        backgroundColor: "#00E396",
        color: "white",
        border: "1px solid white",
        textAlign: "center",
        paddingTop: "1%",
      };
    }
    return cellStyle;
  };

  const legendData = Array.isArray(colorCodes)
    ? colorCodes.map((code) => ({
      label: code.shortForm,
      color: code.colorCode,
      leaveType: code.leaveType,
    }))
    : [];
  legendData.push(
    { label: 'WFH', color: '#f4f0bb', leaveType: 'Work From Home' },
    { label: 'AV', color: '#00E396', leaveType: 'Available' }
  );

  const leaveTypes = Array.isArray(colorCodes)
    ? colorCodes.map((code) => code.leaveType)
    : [];
  const externalFilterOptions = ['All', ...leaveTypes, 'Work From Home'];

  useEffect(() => {
    if (!isUseEffectLoading) {
      getRowData(fromDate, toDate)
    }
  }, [isUseEffectLoading]);

  const generateColumnDefs = (startDate, endDate) => {
    if (!isUseEffectLoading) {
      let currentDate = new Date(startDate);
      const finalEndDate = new Date(endDate);

      const columnDefs = [
        {
          headerName: "Name",
          field: "name",
          cellStyle: {
            fontWeight: 500,
            border: "1px solid white",
            textAlign: "center",
            paddingTop: "0.8%",
          },
        },
      ];

      while (currentDate <= finalEndDate) {
        const isWeekend =
          currentDate.getDay() === 0 || currentDate.getDay() === 6;

        if (!isWeekend) {
          const formattedDate = format(currentDate, "yyyy-MM-dd");

          columnDefs.push({
            headerName: formattedDate,
            field: formattedDate,
            cellStyle: getCellStyle,
            cellRenderer: getCellRenderer,
            width: "107px",
          });
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }


      return columnDefs;
    }

  };

  const filteredRowData = useMemo(() => {
    if (externalFilter === "All") {
      return rowData;
    }

    return rowData.map((row) => {
      const updatedRow = {
        name: row.name,
      };

      Object.keys(row).forEach((key) => {
        if (
          key !== "name" &&
          (row[key] === externalFilter || externalFilter === "All")
        ) {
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
          return {
            color: "#00E396",
            fontWeight: "600",
            fontSize: "12px",
            cursor: "pointer",
          };
        } else {
          return {
            color: "#F44336",
            fontWeight: "600",
            fontSize: "12px",
            cursor: "pointer",
          };
        }
      },
    },
  ];

  const getRowData = (startDate, endDate) => {
    if (localStorage.getItem("loggedInRole") !== "Project Manager") {
      const data = {
        fromDate: format(startDate, "yyyy-MM-dd"),
        toDate: format(endDate, "yyyy-MM-dd"),
      };
      axios
        .post(
          `${END_POINT.ltsLeaveURL
          }/leave/get-all-leaves-and-wfh-of-user/${localStorage.getItem(
            "empCode"
          )}`,
          data
        )
        .then((response) => {
          const formattedDate = response.data.data.formattedDate;
          const rowData = [
            {
              name: response.data.data.name,
              ...formattedDate,
            },
          ];

          setRowData(rowData);

          const newColumnDefs = generateColumnDefs(startDate, endDate);
          setFilteredColumnDefs(newColumnDefs);
        })
        .catch((error) => {
          console.log(error.data);
        });
    } else {
      const data = {
        fromDate: format(startDate, "yyyy-MM-dd"),
        toDate: format(endDate, "yyyy-MM-dd"),
      };
      axios
        .post(
          `${END_POINT.ltsLeaveURL
          }/leave/get-all-leaves-and-wfh-for-manager/${localStorage.getItem(
            "empCode"
          )}`,
          data
        )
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

          const transformedData = Object.keys(combinedFormattedDate).map(
            (name) => ({
              name,
              ...combinedFormattedDate[name],
            })
          );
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
          }/leave/get-all-consumed-leave/${localStorage.getItem("empCode")}`,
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

  const filterDate = (date) => {
    const daysDiff = Math.ceil((date - filterFromDate) / (24 * 60 * 60 * 1000));
    return daysDiff >= 0 && daysDiff <= 20 && !isWeekend(date);
  };

  const handleReset = () => {
    setFilterFromDate("");
    setFilterToDate("");
  };
  const updateFilteredColumnDefs = (filterOption) => {
    const updatedDefs = filteredColumnDefs.map((colDef) => {
      if (filterOption === "All") {
        return { ...colDef, hide: false };
      } else {
        const isVisible =
          colDef.field === "name" ||
          rowData.some((row) => row[colDef.field] === filterOption);
        return { ...colDef, hide: !isVisible };
      }
    });
    setFilteredColumnDefs(updatedDefs);
  };

  const handleDateRangeChange = () => {
    setIsLoading(true);
    const daysDifference = differenceInDays(filterToDate,filterFromDate);
    console.log("diff days--",daysDifference)
    if (
      filterFromDate &&
      filterToDate &&
      filterFromDate instanceof Date &&
      filterToDate instanceof Date &&
      filterFromDate < filterToDate 
    ) {
      console.log(
        "Both dates are valid and in correct order:",
        "start date",
        filterFromDate,
        "end date",
        filterToDate
      );
      getRowData(filterFromDate, filterToDate);
      setIsLoading(false);
    } else if (isAfter(filterFromDate, filterToDate)) {
      NotifyUser(
        appLables.generic.labels.warn,
        "To date cannot be greater than from date"
      );
      handleReset();
      setIsLoading(false);
    } else if (daysDifference >19) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Date range cannot be more than 15 days"
      );
      handleReset();
      setIsLoading(false);
    } else {
      setFromDate(startOfWeek(new Date(), { weekStartsOn: 1 }));
      setToDate(
        addDays(startOfWeek(addWeeks(new Date(), 2), { weekStartsOn: 1 }), 4)
      );
      getRowData(fromDate, toDate);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const getAllPendingApproval = async () => {
      try {
        setIsLoading(true);

        const response = await axios.get(
          `${END_POINT.ltsLeaveURL
          }/leave/get-all-pending-approvals/${localStorage.getItem("empCode")}`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const sortedApprovals = response.data.data
          .map((item) => ({
            type: item.serviceName,
            count: item.pendingApprovalsCount,
          }))
          .sort((a, b) => a.type.localeCompare(b.type));

        setMappedApprovals(sortedApprovals);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    if (shouldRenderPendingApprovals) {
      getAllPendingApproval();
    }
  }, [shouldRenderPendingApprovals]);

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
      Leave: "leavesApprove",
      WFH: "WFH",
      WFO: "WFO",
      Travel: "Travel",
      "Leave-Cancellation": "LeaveCancel",
      "Comp-Off": "compOff",
    };

    const eventKey = typeToEventKey[event.data.type];
    if (eventKey && event.data.count > 0) {
      navigate(`approvals/approval`, { state: { tabName: eventKey } });
    }
  };

  const handleToggleGraphs = () => {
    setShowGraphs((prevShowGraphs) => !prevShowGraphs);
  };

  const balanceLeaveColors = [
    "#008FFB",
    "#FEB019",
    "#00E396",
    "#2196F3",
    "#9C27B0",
  ];

  const totalLeaveCount = leaveConsumedData.reduce(
    (acc, item) => acc + item.noOfLeaveInDays,
    0
  );

  const chartOptions = {
    dataLabels: {
      formatter: function (value, { seriesIndex, dataPointIndex, w }) {
        return leaveConsumedData[seriesIndex].noOfLeaveInDays;
      },
    },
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
  };

  return (
    <div className="page-content-home">
      <section className="Banner">
        <h1>Leave Tracking System Dashboard</h1>
      </section>
      <div className="text-chart-end">
        <span onClick={handleToggleGraphs} style={{ cursor: "pointer" }}>
          {showGraphs ? (
            <div className="hide-chart-main">
              <span style={{ marginRight: "5px" }}>Hide</span>
              <i className="fa fa-compress" title="Hide Charts" />
            </div>
          ) : (
            <div className="show-chart-main">
              <span style={{ marginRight: "5px" }}>Show</span>
              <i className="fa fa-expand" title="Show Charts" />
            </div>
          )}
        </span>
      </div>
      {shouldRenderPendingApprovals ? (
        // <Row className="mb-2 g-2 me-2">
        <Row
          className={`mb-2 g-2 me-2 ${showGraphs ? "show-graphs" : "hide-graphs"
            }`}
        >
          {showGraphs && (
            <>
              <Col md={3} className="mb-2">
                <Card style={{ height: "310px" }}>
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">Leave Consumed</div>
                  </Card.Header>
                  <Card.Body>
                    {totalLeaveCount > 0 ? (
                      <Chart
                        type="donut"
                        width={260}
                        height={280}
                        series={leaveConsumedData.map(
                          (item) => item.noOfLeaveInDays
                        )}
                        options={chartOptions}
                      />
                    ) : (
                      // <div className="no-chart-data-main">No data available for the chart.</div>
                      <div className="no-chart-data-container">
                        <div className="no-chart-data-message">
                          No Leaves Consumed.
                        </div>
                      </div>
                    )}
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
                          data: leaveBalanceData.map((item, index) => ({
                            x: item.leaveType,
                            y: Math.abs(item.balanceLeave),
                            fillColor:
                              item.balanceLeave < 0
                                ? "#F44336"
                                : balanceLeaveColors[
                                index % balanceLeaveColors.length
                                ],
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
                            return leaveBalanceData[dataPointIndex]
                              .balanceLeave;
                          },
                        },
                        legend: {
                          show: true,
                          position: "bottom",
                          formatter: function (
                            value,
                            { seriesIndex, dataPointIndex, w }
                          ) {
                            if (
                              leaveBalanceData[dataPointIndex].balanceLeave > 0
                            ) {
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
                      height={250}
                      rows={mappedApprovals}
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
        <Row
          className={`mb-2 g-2 me-2 ${showGraphs ? "show-graphs" : "hide-graphs"
            }`}
        >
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
                        series={leaveConsumedData.map(
                          (item) => item.noOfLeaveInDays
                        )}
                        options={chartOptions}
                      />
                    ) : (
                      // <div className="no-chart-data-main">No data available for the chart.</div>
                      <div className="no-chart-data-container">
                        <div className="no-chart-data-message">
                          No Leaves Consumed.
                        </div>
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
                          data: leaveBalanceData.map((item, index) => ({
                            x: item.leaveType,
                            y: Math.abs(item.balanceLeave),
                            fillColor:
                              item.balanceLeave < 0
                                ? "#F44336"
                                : balanceLeaveColors[
                                index % balanceLeaveColors.length
                                ],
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
                            return leaveBalanceData[dataPointIndex]
                              .balanceLeave;
                          },
                        },
                        legend: {
                          show: true,
                          position: "bottom",
                          formatter: function (
                            value,
                            { seriesIndex, dataPointIndex, w }
                          ) {
                            if (
                              leaveBalanceData[dataPointIndex].balanceLeave > 0
                            ) {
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

      <Card className="me-2 mb-3">
        <Card.Header className="cardHeader">
          <div className="cardHeading">Status</div>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <Row>
                <Col md={4}>
                  <select
                    className="home-external-filter"
                    id="filter"
                    value={externalFilter}
                    onChange={(e) => {
                      setExternalFilter(e.target.value);
                      updateFilteredColumnDefs(e.target.value);
                    }}
                  >
                    {externalFilterOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </Col>

                <Col md={3}>
                  <label>
                    {appLables.generic.labels.fromDate}:
                    <span className="classification_star">*</span>
                  </label>
                </Col>
                <Col md={5}>
                  <CustomReactDatePicker
                    selected={filterFromDate}
                    onChange={(date) => setFilterFromDate(date)}
                    showCalendarIcon={true}
                    filterDate={date => {
                      return date.getDay() !== 0 && date.getDay() !== 6;
                    }}
                    placeholder="From Date"
                  />
                </Col>
              </Row>
            </Col>
            <Col md={6}>
              <Row>
                <Col md={3}>
                  <label>
                    {appLables.generic.labels.toDate}:
                    <span className="classification_star">*</span>
                  </label>
                </Col>
                <Col md={5}>
                  <CustomReactDatePicker
                    selected={filterToDate}
                    onChange={(date) => setFilterToDate(date)}
                    showCalendarIcon={true}
                    filterDate={filterDate}
                    placeholder="To Date"
                  />
                </Col>
                <Col md={2}>
                  <Button
                    className="homepageFilterButton"
                    onClick={() => handleDateRangeChange()}
                  >
                    Filter
                  </Button>
                </Col>
                <Col md={2}>
                  <Button
                    className="homepageFilterButton"
                    onClick={handleReset}
                  >
                    Reset
                  </Button>
                </Col>
              </Row>
            </Col>
          </Row>
          {!isUseEffectLoading && (
            <AgGrid
              height={window.innerHeight - 300}
              rows={filteredRowData}
              rowHeight={80}
              columns={filteredColumnDefs}
              headerHeight={100}
              defaultColDef={{
                filter: false,
                sortable: false,
                cellStyle: { wordBreak: "break-word", color: "red" },
                resizable: false,
                wrapText: true,
              }}
            />)}
          <div>
            <div className="legend">
              {legendData.map((legendItem) => (
                <div key={legendItem.label} className="legend-item">
                  <div
                    className="legend-color-box"
                    style={{ backgroundColor: legendItem.color }}
                  ></div>
                  <p className="legend-leave-type">
                    &nbsp;{legendItem.leaveType} (
                    <span className="legend-label">{legendItem.label}</span>)
                  </p>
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
