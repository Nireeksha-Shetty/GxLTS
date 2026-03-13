import React, { useEffect, useState } from "react";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import END_POINT from "../../END_POINT";
import {
  Button,
  Card,
  Col,
  Form,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  OverlayTrigger,
  Row,
  Tab,
  Tabs,
  Tooltip,
} from "react-bootstrap";
import NotifyUser from "../Notifications/NotifyUser";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";

function UserViewHolidays() {
  const [isLoadHoliday, setIsLoadHoliday] = useState(false);
  const [isLoadOptioanHoliday, setIsOptionalLoadHoliday] = useState(false);
  const [rowData, setRowData] = useState([]);
  const [rowDataForOptinalHoliday, setRowDataForOptinalHoliday] = useState([]);
  const [selectedRowsHoliday, setSelectedRowsHoliday] = useState([]);
  const [noOfOptionalHoliday, setNoOfOptionalHoliday] = useState();
  const [selectedRows, setSelectedRows] = useState([]);
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [dataLength, setDataLength] = useState(0);
  const [isLoad, setIsLoad] = useState(false);
  const [holidayYear, setHolidayYear] = useState();

  const [isOptionalHolidaySelected, setIsOptionalHolidaySelected] =
    useState(false);
  const [selectedRowsOptionalHoliday, setSelectedRowsOptionalHoliday] =
    useState([]);

  useEffect(() => {
    setHolidayYear(new Date().getFullYear());
  }, []);

  const columnDefsForHoliday = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    {
      headerName: "Holiday Name",
      field: "holidayName",
    },
    {
      headerName: "Holiday Day",
      field: "holidayDay",
    },
    {
      headerName: "Holiday Day",
      field: "holidayDate",
    },
  ];

  const columnDefsForOptionalHoliday = [
    {
      headerName: "Holiday Name",
      field: "holidayName",
    },
    {
      headerName: "Holiday Day",
      field: "holidayDay",
    },
    {
      headerName: "Holiday Day",
      field: "holidayDate",
    },
    {
      headerName: "Holiday Type",
      field: "holidayType",
    },
  ];

  useEffect(() => {
    const getAllOptionalHolidays = async () => {
      await axios
        .get(
          `${
            END_POINT.holidayURL
          }/holiday/get-all-optional-holiday/${localStorage.getItem("empCode")}`
        )
        .then((response) => {
          setRowData(response.data.data);
          setDataLength(response.data.data.length);
        })
        .catch((error) => {
          console.log(error);
        });
    };
    getAllOptionalHolidays();
  }, [isLoad]);

  useEffect(() => {
    const getAllHolidays = async () => {
      await axios
        .get(
          `${
            END_POINT.holidayURL
          }/holiday/get-all-user-holiday/${localStorage.getItem(
            "empCode"
          )}/${new Date().getFullYear()}`
        )
        .then((response) => {
          setRowDataForOptinalHoliday(response.data.data);
        })
        .catch((error) => {
          console.log(error);
        });
    };
    getAllHolidays();
  }, [isLoad]);

  useEffect(() => {
    const getIsOptionalHolidaySelected = async () => {
      await axios
        .get(
          `${
            END_POINT.holidayURL
          }/holiday/is-optional-holiday-selected/${localStorage.getItem(
            "empCode"
          )}`
        )
        .then((response) => {
          setIsOptionalHolidaySelected(response.data.data);
        })
        .catch((error) => {
          console.log(error);
        });
    };
    getIsOptionalHolidaySelected();
  }, [isLoad]);

  useEffect(() => {
    const getNoOfOptionalHolidayToBeSelected = async () => {
      await axios
        .get(
          `${
            END_POINT.holidayURL
          }/holiday/get-no-of-optional-holiday-to-be-selected/${localStorage.getItem(
            "empCode"
          )}`
        )
        .then((response) => {
          setNoOfOptionalHoliday(response.data.data);
        })
        .catch((error) => {
          console.log(error);
        });
    };
    getNoOfOptionalHolidayToBeSelected();
  }, [isLoad]);

  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
  };

  const handleAddOptionalHoliday = async () => {
    if (selectedRows.length === 0) {
      NotifyUser(
        appLables.generic.labels.warn,
        "Select at least one optional holiday"
      );
      return;
    }
    if (selectedRows.length > noOfOptionalHoliday) {
      NotifyUser(
        appLables.generic.labels.warn,
        `You are allowed to select only a maximum of ${noOfOptionalHoliday} optional holidays`
      );
      return;
    }
    const URL = `${
      END_POINT.holidayURL
    }/holiday/select-optional-holiday/${localStorage.getItem("empCode")}`;
    try {
      const response = await axios.post(URL, selectedRows);
      if (response.data.message === "Optional holiday selected successfully") {
        setTimeout(() => {
          NotifyUser(appLables.generic.labels.success, response.data.message);
        }, 500);
        setIsLoad(!isLoad);
      } else {
        NotifyUser(appLables.generic.labels.error, response.data.message);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const getYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const pastYears = 10;
    const futureYears = 2;

    let optionsSource = [];

    for (let i = 0; i < pastYears; i++) {
      const year = currentYear - i;
      optionsSource.push({
        key: year,
        value: year,
        text: year.toString(),
      });
    }

    for (let i = 1; i <= futureYears; i++) {
      const year = currentYear + i;
      optionsSource.push({
        key: year,
        value: year,
        text: year.toString(),
      });
    }

    return optionsSource;
  };

  const yearHandler = (e, data) => {
    if (data.value) {
      setHolidayYear(data.value);
    } else {
      setHolidayYear("");
    }
  };

  const getFilteredLeaveHistoryDetails = async () => {
    try {
      const response = await axios.get(
        `${
          END_POINT.holidayURL
        }/holiday/get-all-user-holiday/${localStorage.getItem(
          "empCode"
        )}/${holidayYear}`
      );
      if (response.data.data && response.data.data.length > 0) {
        setRowDataForOptinalHoliday(response.data.data);
      } else {
        NotifyUser(appLables.generic.labels.warn, "No matching leaves");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const resetForm = (e) => {
    setHolidayYear(new Date().getFullYear());
    setIsLoad(!isLoad);
  };

  return (
    <div>
      {!isOptionalHolidaySelected &&
        noOfOptionalHoliday > 0 &&
        dataLength > 0 && (
          <Card className="mt-3 me-2 mb-2">
            <Card.Header className="cardHeader">
              <div className="cardHeading">
                {dataLength <= noOfOptionalHoliday
                  ? `Select a maximum of ${dataLength} optional holidays`
                  : `Select a maximum of ${noOfOptionalHoliday} optional holidays`}
              </div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 385}
                rows={rowData}
                columns={columnDefsForHoliday}
                rowHeight={35}
                headerHeight={40}
                pagination={true}
                pageSize={5}
                defaultColDef={{
                  filter: true,
                  sortable: true,
                  cellStyle: { wordBreak: "break-word" },
                  resizable: true,
                  flex: 1,
                  minWidth: 100,
                  wrapText: true,
                }}
                rowSelection="multiple"
                getSelectedRows={handleSelectedRows}
              />
              <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
                <div className="leaveButton">
                  <Button
                    class="approvalLeaveButton"
                    onClick={() => setConfirmationModal(true)}
                  >
                    Submit
                  </Button>
                </div>
              </Row>
            </Card.Body>
          </Card>
        )}
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.holiday.headings.holidayList}
          </div>
        </Card.Header>
        <Card.Body>
          <Row className="mb-3">
            <Col md={4}>
              <Row>
                <Col md={4}>
                  <label>{appLables.holiday.labels.year}:</label>
                </Col>
                <Col md={6}>
                  <SearchableDropDown
                    name="holidayYear"
                    id="holidayYear"
                    value={holidayYear}
                    options={getYearOptions()}
                    onChange={yearHandler}
                  />
                </Col>
              </Row>
            </Col>
            <Col md={4}> </Col>
            <Col md={4} className="text-md-right mt-md-0 mt-3" style={{ textAlign: "right" }}>
              <div className="registerCompOffButton">
                <button
                  class="compoffApplyButton"
                  type="submit"
                  onClick={() => {
                    getFilteredLeaveHistoryDetails();
                  }}
                >
                  {appLables.holiday.buttons.search}
                </button>
                &emsp;
                <button
                  class="compoffResetButton "
                  type="reset"
                  onClick={() => {
                    resetForm();
                  }}
                >
                  {appLables.holiday.buttons.reset}
                </button>
                &emsp;
              </div>
            </Col>
          </Row>
          <AgGrid
            height={window.innerHeight - 205}
            rows={rowDataForOptinalHoliday}
            columns={columnDefsForOptionalHoliday}
            rowHeight={35}
            headerHeight={40}
            pagination={true}
            pageSize={10}
            defaultColDef={{
              filter: true,
              sortable: true,
              cellStyle: { wordBreak: "break-word" },
              resizable: true,
              flex: 1,
              minWidth: 100,
              wrapText: true,
            }}
            rowSelection="multiple"
          />
          <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
            <div className="leaveButton">
              <Button class="approvalLeaveButton">Export</Button>
            </div>
          </Row>
        </Card.Body>
      </Card>
      <Modal
        show={confirmationModal}
        onHide={() => {
          setConfirmationModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Confirmation!</ModalHeader>
        <ModalBody>
          <text>Are you sue you want to select these optional holidays?</text>
        </ModalBody>
        <ModalFooter style={{ padding: "1px", marginRight: "3px" }}>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              handleAddOptionalHoliday();
              setConfirmationModal(false);
            }}
          >
            Yes
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setConfirmationModal(false)}
          >
            No
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}

export default UserViewHolidays;
