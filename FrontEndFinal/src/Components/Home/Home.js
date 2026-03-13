import React, { useEffect, useMemo } from "react";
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
  eachDayOfInterval,
  endOfWeek,
  format,
  isAfter,
  isWeekend,
  startOfWeek,
} from "date-fns";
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
    if (cellValue === "Work From Home") {
      return "WFH";
    }
    const colorCodeObj = colorCodes.find(
      (code) => code.leaveType === cellValue
    );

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
    } else if (cellValue === "Work From Home") {
      cellStyle = {
        backgroundColor: "#ca6702",
        color: "white",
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
        backgroundColor: "#e9ecef",
        color: "white",
        border: "0.5px solid #f8f9fa",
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
    { label: "WFH", color: "#ca6702", leaveType: "Work From Home" },
    { label: "AV", color: "#e9ecef", leaveType: "Available" }
  );

  const leaveTypes = Array.isArray(colorCodes)
    ? colorCodes.map((code) => code.leaveType)
    : [];
  const externalFilterOptions = ["All", ...leaveTypes, "Work From Home"];

  useEffect(() => {
    if (!isUseEffectLoading) {
      getRowData(fromDate, toDate);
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
            color: "#858585",
            fontWeight: "400",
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
          `${
            END_POINT.ltsLeaveURL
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
          `${
            END_POINT.ltsLeaveURL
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
    const weekdaysInDateRange = eachDayOfInterval({
      start: filterFromDate,
      end: filterToDate,
    }).filter((date) => !isWeekend(date));

    const daysDifference = weekdaysInDateRange.length;
    if (
      filterFromDate &&
      filterToDate &&
      filterFromDate instanceof Date &&
      filterToDate instanceof Date &&
      filterFromDate < filterToDate &&
      daysDifference <= 15
    ) {
      getRowData(filterFromDate, filterToDate);
      setIsLoading(false);
    } else if (isAfter(filterFromDate, filterToDate)) {
      NotifyUser(
        appLables.generic.labels.warn,
        "To date cannot be greater than from date"
      );
      handleReset();
      setIsLoading(false);
    } else if (daysDifference > 15) {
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
          `${
            END_POINT.ltsLeaveURL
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

  // const chartColors = [
  //   "#FEB019",//Casual
  //   "#775DD0",//Comp
  //   "#00E396",//Earn
  //   "#008FFB",//Medical
  //   // "#2196F3",
  //   // "#9C27B0",
  // ];
  const chartColors = colorCodes.reduce((acc, item) => {
    acc[item.leaveType] = item.colorCode;
    return acc;
  }, {});

  const totalLeaveCount = leaveConsumedData.reduce(
    (acc, item) => acc + item.noOfLeaveInDays,
    0
  );

  const legendItems = leaveBalanceData.map((item, index) => (
    <div key={index} className="legend-chart-items">
      <div
        className="legend-dot"
        style={{
          background:
            colorCodes.find((code) => code.leaveType === item.leaveType)
              ?.colorCode || "#000000",
        }}
      ></div>
      <div className="legend-label" style={{ marginRight: "5px" }}>
        {item.leaveType}
      </div>
    </div>
  ));
  const legendApproverItems = leaveBalanceData.map((item, index) => (
    <div key={index} className="legend-chart-approver-items">
      <div
        className="legend-approver-dot"
        style={{
          background:
            colorCodes.find((code) => code.leaveType === item.leaveType)
              ?.colorCode || "#000000",
        }}
      ></div>
      <div className="legend-approver-label" style={{ marginRight: "5px" }}>
        {item.leaveType}
      </div>
    </div>
  ));
  
  // Wrap every two items in a flex container
  const legendRows = [];
  for (let i = 0; i < legendApproverItems.length; i += 2) {
    legendRows.push(
      <div key={i / 2} className="legend-row">
        {legendApproverItems[i]}
        {legendApproverItems[i + 1]}
      </div>
    );
  }
  const chartOptions = {
    dataLabels: {
      formatter: function (value, { seriesIndex, dataPointIndex, w }) {
        return leaveConsumedData[seriesIndex].noOfLeaveInDays;
      },
    },
    labels: leaveConsumedData.map((item) => item.leaveType),
    theme: {
      // mode: localStorage.getItem("displayTheme") === "DARK" ? "dark" : "light",
      palette: "palette1",
    },
    legend: {
      show: false,
      position: "bottom",
    },
    colors: leaveConsumedData.map((item) => {
      const colorCodeObject = colorCodes.find(
        (code) => code.leaveType === item.leaveType
      );
      return colorCodeObject ? colorCodeObject.colorCode : "#000000"; // Default color if not found
    }),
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
          className={`mb-2 g-2 me-2 ${
            showGraphs ? "show-graphs" : "hide-graphs"
          }`}
        >
          {showGraphs && (
            <>
              <Col md={3} sm={12} className="mb-2">
                <Card style={{ height: "315px" }}>
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">Leave Consumed</div>
                  </Card.Header>
                  <Card.Body>
                    {totalLeaveCount > 0 ? (
                      <>
                      <Chart
                        type="donut"
                        width="100%"
                        height={240}
                        series={leaveConsumedData.map(
                          (item) => item.noOfLeaveInDays
                        )}
                        options={chartOptions}
                        />
                        <div className="legend-consumed-approver-chart">{legendRows }</div>
                      </>
                    ) : (
                      <div className="no-chart-data-container">
                        <div className="no-chart-data-message">
                          No Leaves Consumed.
                        </div>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} sm={12} className="mb-2">
                <Card style={{ height: "315px" }}>
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">Leave Balance</div>
                  </Card.Header>
                  <Card.Body
                    // className="d-flex align-items-center"
                    // style={{ height: "200px" }}
                  >
                    <>
                    <Chart
                      // style={{ marginLeft:"-5px" }}
                      type="bar"
                      width="100%"
                      height={240}
                      className="balanceLeaveChart"
                      series={[
                        {
                          data: leaveBalanceData.map((item, index) => ({
                            name: item.leaveType,
                            x: item.leaveType,
                            y: Math.abs(item.balanceLeave),
                            // fillColor:chartColors[index % chartColors.length],
                            fillColor:
                              colorCodes.find(
                                (code) => code.leaveType === item.leaveType
                              )?.colorCode || "#000000", // Default color if not found
                          })),
                        },
                      ]}
                      options={{
                        theme: {
                          // mode: localStorage.getItem("displayTheme") === "DARK" ? "dark" : "light",
                          palette: "palette1",
                        },
                        tooltip: { enabled: false },
                        xaxis: {
                          categories: leaveBalanceData.map(
                            (item) => item.leaveType
                          ),
                          labels: {
                            show: false,
                          },
                        },
                        grid: {
                          xaxis: {
                            lines: {
                              show: false, // Hide x-axis lines
                            },
                          },
                        },
                        yaxis: {
                          min: 0,
                          max: Math.max(
                            ...leaveBalanceData.map((item) =>
                              Math.abs(item.balanceLeave)
                            )
                          ),
                          axisTicks: {
                            show: false,
                          },
                          forceNiceScale: true,
                        },
                        plotOptions: {
                          bar: {
                            barHeight: 15, // Adjust the thickness of the x-axis bars
                            barWidth: 27,
                            endingShape: "flat",
                            columnWidth: "70%",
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
                          show: false,
                          position: "bottom",
                          markers: {
                            width: 12,
                            height: 12,
                            radius: 6,
                          },
                          onItemClick: {
                            toggleDataSeries: false, // Toggle visibility on legend click
                          },
                        },
                      }}
                    />
                    <div className="legend-balance-approver-chart">{legendRows }</div>
                    </>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} sm={12} className="mb-2">
                <Card style={{ height: "315px" }}>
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
                        <span className="legend-approver-label">Applied</span>
                      </div>
                      <div className="legend-items">
                        <div className="legend-dot missed-dot"></div>
                        <span className="legend-approver-label">Not Applied</span>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={3} sm={12} className="mb-2">
                <Card style={{ height: "315px" }}>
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
          className={`mb-2 g-2 me-2 ${
            showGraphs ? "show-graphs" : "hide-graphs"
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
                      <>
                      <Chart
                        type="donut"
                        width="100%"
                        height={250}
                        series={leaveConsumedData.map(
                          (item) => item.noOfLeaveInDays
                        )}
                        options={chartOptions}
                      />
                      <div className="legend-consumed-chart">{legendItems}</div>
                      </>
                    ) : (
                      <div className="no-chart-data-container">
                        <div className="no-chart-data-message">
                          No Leaves Consumed.
                        </div>
                      </div>
                    )}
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
                      width="100%"
                      height={230}
                      className="balanceLeaveChart"
                      series={[
                        {
                          data: leaveBalanceData.map((item, index) => ({
                            name: item.leaveType,
                            x: item.leaveType,
                            y: Math.abs(item.balanceLeave),
                            // fillColor:chartColors[index % chartColors.length],
                            fillColor:
                              colorCodes.find(
                                (code) => code.leaveType === item.leaveType
                              )?.colorCode || "#000000", // Default color if not found
                          })),
                        },
                      ]}
                      options={{
                        theme: {
                          // mode: localStorage.getItem("displayTheme") === "DARK" ? "dark" : "light",
                          palette: "palette1",
                        },
                        tooltip: { enabled: false },
                        xaxis: {
                          categories: leaveBalanceData.map(
                            (item) => item.leaveType
                          ),
                          labels: {
                            show: false,
                          },
                        },
                        grid: {
                          xaxis: {
                            lines: {
                              show: false, // Hide x-axis lines
                            },
                          },
                        },
                        yaxis: {
                          min: 0,
                          max: Math.max(
                            ...leaveBalanceData.map((item) =>
                              Math.abs(item.balanceLeave)
                            )
                          ),
                          axisTicks: {
                            show: false,
                          },
                          forceNiceScale: true,
                        },
                        plotOptions: {
                          bar: {
                            barHeight: 15, // Adjust the thickness of the x-axis bars
                            barWidth: 27,
                            endingShape: "flat",
                            columnWidth: "70%",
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
                          show: false,
                          position: "bottom",
                          markers: {
                            width: 12,
                            height: 12,
                            radius: 6,
                          },
                          onItemClick: {
                            toggleDataSeries: false, // Toggle visibility on legend click
                          },
                        },
                      }}
                    />
                    <div className="legend-balance-chart">{legendItems}</div>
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
          <Row className="mb-3">
            <Col md={3}>
              <Row className="align-items-center">
                <Col md={3}>
                  <label>
                    Filter:
                    <span className="classification_star">*</span>
                  </label>
                </Col>
                <Col md={9}>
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
              </Row>
            </Col>

            <Col md={3}>
              <Row className="align-items-center">
                <Col md={5}>
                  <label>
                    {appLables.generic.labels.fromDate}:
                    <span className="classification_star">*</span>
                  </label>
                </Col>
                <Col md={7}>
                  <CustomReactDatePicker
                    selected={filterFromDate}
                    onChange={(date) => {
                      setFilterFromDate(date);
                      setFilterToDate(addDays(startOfWeek(addWeeks(date, 2), { weekStartsOn: 1 }), 4))
                    }}
                    showCalendarIcon={true}
                    filterDate={(date) => {
                      return date.getDay() !== 0 && date.getDay() !== 6;
                    }}
                    placeholder="From Date"
                  />
                </Col>
              </Row>
            </Col>

            <Col md={3}>
              <Row className="align-items-center">
                <Col md={5}>
                  <label>
                    {appLables.generic.labels.toDate}:
                    <span className="classification_star">*</span>
                  </label>
                </Col>
                <Col md={7}>
                  <CustomReactDatePicker
                    selected={filterToDate}
                    onChange={(date) => setFilterToDate(date)}
                    showCalendarIcon={true}
                    filterDate={filterDate}
                    placeholder="To Date"
                  />
                </Col>
              </Row>
            </Col>

            <Col md={3} className="d-flex align-items-center justify-content-end">
              <button
                className="compoffApplyButton"
                style={{marginRight:"0.5rem"}}
                onClick={() => handleDateRangeChange()}
              >
                Search
              </button>
              <button
                className="compoffResetButton"
                onClick={handleReset}
              >
                Reset
              </button>
            </Col>
          </Row>
          {!isUseEffectLoading && (
            <AgGrid
              height={validRoles.includes(localStorage.getItem("loggedInRole")) ? 250 : 115}
              rows={filteredRowData}
              rowHeight={validRoles.includes(localStorage.getItem("loggedInRole")) ? 40 : 55}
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
                  | </p>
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
