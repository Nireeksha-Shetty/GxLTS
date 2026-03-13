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

function AdminViewOptionalHolidays() {
    const [isLoad, setIsLoad] = useState(false);
    const [rowData, setRowData] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);

    const columnDefs = [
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
        const getAllOptionalHolidays = async () => {
          await axios
            .get(`${END_POINT.holidayURL}/holiday/get-all-optional-holiday-admin`)
            .then((response) => {
              console.log(response.data.data);
              setRowData(response.data.data);
            })
            .catch((error) => {
              console.log(error);
            });
        };
        getAllOptionalHolidays();
      }, []);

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
          height={window.innerHeight - 300}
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
          rowSelection="multiple"
        />
      </Card.Body>
    </Card>
    </div>
  )
}

export default AdminViewOptionalHolidays
