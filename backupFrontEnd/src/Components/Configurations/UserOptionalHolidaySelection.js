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

function UserOptionalHolidaySelection() {
    const [isLoad, setIsLoad] = useState(false);
    const [rowData, setRowData] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);
    const [holidayYear, setHolidayYear] = useState();

    const columnDefs = [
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
        {
            headerName: "Optional Group",
            field: "optionalGroup",
          },
      ];
    
      useEffect(() => {
        const getAllNonOptionalHolidays = async () => {
          await axios
            .get(`${END_POINT.holidayURL}/holiday/get-all-optional-holiday/${localStorage.getItem("empCode")}`)
            .then((response) => {
              setRowData(response.data.data);
            })
            .catch((error) => {
              console.log(error);
            });
        };
        getAllNonOptionalHolidays();
      }, [isLoad]);
    
      const handleSelectedRows = (selectedRows) => {
        setSelectedRows(selectedRows);
      };
    
      const handleAddOptionalHoliday = async () => {
        let URL = `${
          END_POINT.holidayURL
        }/holiday/select-optional-holiday/${localStorage.getItem("empCode")}`;
        try {
          const response = await axios.post(URL, selectedRows);
          if (response.data.message === "Optional holiday created successfully") {
            NotifyUser(appLables.generic.labels.success, response.data.message);
            setIsLoad(!isLoad);
          } else {
            NotifyUser(appLables.generic.labels.error, response.data.message);
          }
        } catch (error) {
          console.log(error);
        }
      };

      // const getFilteredLeaveHistoryDetails = async () => {
    
      //     try {
           
      //       const response = await axios.post(
      //         `${END_POINT.holidayURL}/holiday/filter-holiday-with-type`,
      //         data
      //       );
      //       if (response.data.data && response.data.data.length > 0) {
      //         setRowData(response.data.data);
      //       } else {
      //         NotifyUser(appLables.generic.labels.warn, "No matching leaves");
      //       }
      //     } catch (error) {
      //       console.log(error);
      //     }
    
    
      // };

      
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
          height={window.innerHeight - 250}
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
          getSelectedRows={handleSelectedRows}
        />
        <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
          <div className="leaveButton">
            <Button
              class="approvalLeaveButton"
              onClick={handleAddOptionalHoliday}
            >
              Create
            </Button>
          </div>
        </Row>
      </Card.Body>
    </Card>
  </div>
  )
}

export default UserOptionalHolidaySelection
