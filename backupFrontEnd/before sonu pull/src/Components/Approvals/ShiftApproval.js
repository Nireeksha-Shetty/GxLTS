import React, { useEffect, useState } from "react";
import {
  Card,
  Row,
  Button,
  Form,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Table,
} from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import END_POINT from "../../END_POINT";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";

function ShiftApproval(){
    const [isShiftSwapSectionCollapsed, setIsShiftSwapSectionCollapsed] =
    useState(true);
    const [selectedRows, setSelectedRows] = useState([]);
    const [isLoad, setIsLoad] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const shiftSwapColumn = [
        {
          headerCheckboxSelection: true,
          checkboxSelection: true,
          width: 20,
          flex: 0.2,
          headerName: "",
        },
        { headerName: "Name", field: "name" },
        { headerName: "Week Off", field: "weekOff" },
        { headerName: "Swap Week Off", field: "swapWeekOff" },
        { headerName: "Swap Resource", field: "swapResource" },
        { headerName: "Swap Status", field: "swapStatus" },
        { headerName: "Comments", field: "comments" },
        { headerName: "Manager Comments", field: "managerComments" },
      ];
      const shiftSwapData = [
        {
          name: "Suresh",
          weekOff: "2023-09-15",
          swapWeekOff: "2023-09-20",
          swapResource: "Swami",
          swapStatus: "Pending",
          comments: "Testing",
          managerComments: "LTS Testing",
        },
      ];
      const handleApprove = async () => {
        console.log(selectedRows);
        await axios
          .put(`${END_POINT.ltsLeaveURL}/leave/approveLeave`, selectedRows)
          .then((response) => {
            console.log(response.data[0].message);
            if (response.data[0].message === "Leave Approved successfully") {
              NotifyUser(
                appLables.generic.labels.success,
                response.data[0].message
              );
              setIsLoad(!isLoad);
            }
          })
          .catch((error) => console.log(error));
      };
    
      const handleReject = async () => {
        await axios
          .put(`${END_POINT.ltsLeaveURL}/leave/rejectLeave`, selectedRows)
          .then((response) => {
            console.log(response.data[0].message);
            if (response.data[0].message === "Leave rejected successfully") {
              NotifyUser(
                appLables.generic.labels.success,
                response.data[0].message
              );
              setIsLoad(!isLoad);
            }
          })
          .catch((error) => console.log(error));
      };
      const toggleShiftSwapSection = () => {
        setIsShiftSwapSectionCollapsed(!isShiftSwapSectionCollapsed);
      };    
      
  const handleSelectedRows = (selectedRows) => {
    setSelectedRows(selectedRows);
    console.log(selectedRows);
  };
    return(
        <div>
            <Card className="mt-1 me-3 mb-3 ms-3">
              <Card.Header
                className="cardHeader d-flex justify-content-between align-items-center"
                style={{ maxHeight: "45px" }}
                onClick={toggleShiftSwapSection}
              >
                <div className="cardHeading">Approve/Reject Shift Swap</div>
              </Card.Header>
              <Card.Body>
                <AgGrid
                  height={window.innerHeight - 305}
                  rows={shiftSwapData}
                  columns={shiftSwapColumn}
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
                      className="approvalLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleApprove}
                    >
                      Approve
                    </Button>
                    &emsp;
                    <Button
                      className="rejectLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleReject}
                    >
                      Reject
                    </Button>
                    &emsp;
                  </div>
                </Row>
              </Card.Body>
            </Card>
            <Spinner loading={isLoading} />

        </div>
    )
}
export default ShiftApproval