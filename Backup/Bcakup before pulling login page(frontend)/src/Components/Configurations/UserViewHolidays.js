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

function UserViewHolidays() {
  const [isLoadHoliday, setIsLoadHoliday] = useState(false);
  const [isLoadOptioanHoliday, setIsOptionalLoadHoliday] = useState(false);
  const [rowData, setRowData] = useState([]);
  const [rowDataForOptinalHoliday, setRowDataForOptinalHoliday] = useState([]);
  const [selectedRowsHoliday, setSelectedRowsHoliday] = useState([]);
  const [selectedRowsOptionalHoliday, setSelectedRowsOptionalHoliday] =
    useState([]);

  const columnDefsForHoliday = [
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
    }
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
      headerName: "Optional Group",
      field: "optionalGroup",
    },
  ];

  useEffect(() => {
    const getAllHolidays = async () => {
      await axios
        .get(`${END_POINT.holidayURL}/holiday/get-all-non-optional-holiday`)
        .then((response) => {
          console.log(response.data.data);
          setRowData(response.data.data);
        })
        .catch((error) => {
          console.log(error);
        });
    };
    getAllHolidays();
  }, [isLoadHoliday]);

  useEffect(() => {
    const getAllOptionalHolidays = async () => {
      await axios
        .get(
          `${
            END_POINT.holidayURL
          }/holiday/get-all-selected-optional-holiday/${localStorage.getItem(
            "LoggedInUser"
          )}`
        )
        .then((response) => {
          console.log(response.data.data);
          setRowDataForOptinalHoliday(response.data.data);
        })
        .catch((error) => {
          console.log(error);
        });
    };
    getAllOptionalHolidays();
  }, [isLoadOptioanHoliday]);

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.holiday.headings.holidayList}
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
            rowSelection="multiple"
          />
        </Card.Body>
      </Card>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.holiday.headings.optionalHolidayList}
          </div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 385}
            rows={rowDataForOptinalHoliday}
            columns={columnDefsForOptionalHoliday}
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
            rowSelection="multiple"
          />
        </Card.Body>
      </Card>
    </div>
  );
}

export default UserViewHolidays;
