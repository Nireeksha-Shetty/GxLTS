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

function TravelApproval(){
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [isTravelSectionCollapsed, setIsTravelSectionCollapsed] =
    useState(true);
    const [isLoad, setIsLoad] = useState(false);
    const [travelData, setTravelData] = useState([]);

    const [isLoading, setIsLoading] = useState(false);

    const loggedInRole = localStorage.getItem("loggedInRole");
    const empCode = localStorage.getItem("empCode");
    const loggedInUser = localStorage.getItem("loggedInUser");

    const [selectedTravelRow, setSelectedTravelRow] = useState([]);
    const CustomCommentsRendererForTravel = (params) => {
        const isSelected = selectedTravelRow.some(
          (row) => row.id === params.data.id
        );
        return isSelected ? (
          <input
            type="text"
            value={params.value || ""}
            onChange={(e) => {
              params.data.managerComment = e.target.value;
              params.api.refreshCells({ rowNodes: [params.node], force: true });
            }}
          />
        ) : (
          params.value
        );
      };
    const travelColumn = [
        {
          headerCheckboxSelection: true,
          checkboxSelection: true,
          width: 20,
          flex: 0.2,
          headerName: "",
        },
        { headerName: "Name", field: "empName" },
        { headerName: "From Date", field: "fromDate" },
        { headerName: "To Date", field: "toDate" },
        { headerName: "No Of Days", field: "noOfDays" },
        { headerName: "Travel Mode", field: "travelModeName" },
        { headerName: "Travel Reason", field: "travelReasonName" },
        { headerName: "Travel Status", field: "status" },
        { headerName: "Employee Comments", field: "empComments" },
        {
          headerName: "Manager Comments",
          field: "managerComments",
          cellRenderer: CustomCommentsRendererForTravel,
        },
      ];
    
    const handleTravelSelectedRows = (selectedTravelRow) => {
        setSelectedTravelRow(selectedTravelRow);
        console.log(selectedTravelRow);
      };
    const toggleTravelSection = () => {
        setIsTravelSectionCollapsed(!isTravelSectionCollapsed);
      };
      useEffect(() => {
        const getAllTravelRequests = async () => {
          const selectedRole = localStorage.getItem("loggedInRole");
          console.log(selectedRole);
          if (selectedRole === "MANAGER") {
            var url = `${END_POINT.ltsURL}/travel/get-travel-request-manager-approval/456`;
          }
          if (selectedRole === "ACCOUNT HEAD") {
            var url = `${END_POINT.ltsURL}/travel/get-travel-request-account-head-approval/789`;
          }
          console.log(url);
          await axios
            .get(url)
            .then((response) => {
              setTravelData(response.data.data);
            })
            .catch((error) => console.log(error));
        };
        getAllTravelRequests();
      }, [isLoad]);
    const handleTravelApprove = async () => {
        console.log(selectedTravelRow);
        const selectedRole = localStorage.getItem("loggedInRole");
        console.log(selectedRole);
        if (selectedRole === "MANAGER") {
          var url = `${END_POINT.ltsURL}/travel/approve-travel-requests-manager`;
        }
        if (selectedRole === "ACCOUNT HEAD") {
          var url = `${END_POINT.ltsURL}/travel/approve-travel-requests-account-head`;
        }
        console.log(url);
        await axios
          .put(url, selectedTravelRow)
          .then((response) => {
            console.log(response.data[0].message);
            if (
              response.data[0].message === "Travel requests approved successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                "Travel Request(s) Approved Successfully"
              );
              setIsLoad(!isLoad);
            }
          })
          .catch((error) => console.log(error));
      };
    
      const handleTravelReject = async () => {
        console.log(selectedTravelRow);
        const selectedRole = localStorage.getItem("loggedInRole");
        console.log(selectedRole);
        if (selectedRole === "MANAGER") {
          var url = `${END_POINT.ltsURL}/travel/reject-travel-requests-manager`;
        }
        if (selectedRole === "ACCOUNT HEAD") {
          var url = `${END_POINT.ltsURL}/travel/reject-travel-requests-account-head`;
        }
        console.log(url);
        await axios
          .put(url, selectedTravelRow)
          .then((response) => {
            console.log(response.data[0].message);
            if (
              response.data[0].message === "Travel requests rejected successfully"
            ) {
              NotifyUser(
                appLables.generic.labels.success,
                "Travel Request(s) Rejected Successfully"
              );
              setIsLoad(!isLoad);
            }
          })
          .catch((error) => console.log(error));
      };
    return(
        <div>
            <Card className="mt-1 me-3 mb-1 ms-3">
              <Card.Header
                className="cardHeader d-flex justify-content-between align-items-center"
                style={{ maxHeight: "45px" }}
                onClick={toggleTravelSection}
              >
                <div className="cardHeading">Approve/Reject Travel Request</div>
              </Card.Header>
              <Card.Body>
                <AgGrid
                  height={window.innerHeight - 305}
                  rows={travelData}
                  columns={travelColumn}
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
                  getSelectedRows={handleTravelSelectedRows}
                />
                <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
                  <div className="leaveButton">
                    <Button
                      className="approvalLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleTravelApprove}
                    >
                      Approve
                    </Button>
                    &emsp;
                    <Button
                      className="rejectLeaveButton"
                      // disabled={selectedRows.length === 0}
                      onClick={handleTravelReject}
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
export default TravelApproval