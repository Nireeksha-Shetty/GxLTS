import React, { useEffect, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Card, Col, Form, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import { apiGet, apiPost, apiPostH } from "../Util/Api";

function ApplyWFH() {
  const [wfhDate, setWfhDate] = useState("");
  const [reason, setReason] = useState("");
  const [assignedStatus, setAssignedStatus] = useState("");
  const [workAccomplished, setWorkAccomplished] = useState("");
  const [reportingManager, setReportingManager] = useState("");
  const [departmentHead, setDepartmentHead] = useState("");
  const [reportingManagerList, setReportingManagerList] = useState([])
  const [departmentHeadList, setDepartmentHeadList] = useState([])
  const [load,setLoad] = useState(false);
  const [rowData, setRowData] = useState([]);

  const columnDefs = [
    { headerName: appLables.applyWFH.tableHeader.date, field: "wfhDate" },
    { headerName: appLables.applyWFH.tableHeader.status, field: "status" },
  ];

  /*const rowData = [
    {
      wfhDate: "2023-08-15",
      status: "Approved",
    },
    {
      wfhDate: "2023-08-15",
      status: "Pending",
    },
    {
      wfhDate: "2023-08-15",
      status: "Approved",
    },
  ];*/

    const applyForm = async () => {
        try {
            const data = {
                wfhDate: wfhDate,
                reason: reason,
                status: assignedStatus,
                workaccomplished: workAccomplished,
                manager: "123shaffy123@gmail.com",
                departmenthead: departmentHead,
                employeeEmail: "sgupta@gmail.com",
                employeeId: "1",
            };
            await axios.post(`${END_POINT.ltsWFHURL}/wfh/apply-wfh-request`, data)
                .then((response) => {
                    if (response.data.message === "WFH Request Applied Successfully") {
            NotifyUser(appLables.generic.labels.success, response.data.message);
        }
    }) ;
      // window.location.reload();
      setLoad(!load);

} catch (error) {
      /*NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );*/
      console.error(error);
  }
};

useEffect(() => {
  const getAllWFHRequests = async () => {
    try {
      const response = await apiGet(
          `${END_POINT.ltsWFHURL}/wfh/getAllWFHRequestByUserId/sgupta@gmail.com`
        );

      if (response != null) {
       /* response.data.map((data)=>{
          if(data.status=="REQUESTCANCELLATION"){
            data.status="REQUEST FOR CANCELLATION"
          }
        })*/
          setRowData(response);
      }
    } catch (error) {
      console.error(error);
    }
    };

  const getAllReportingManagers = async () =>{
    try{
      const response = await apiGet(
        `${END_POINT.ltsUserURL}/user/getApprovingManagerByUserName/sgupta@gmail.com`
      );
      if (response != null) {
          setReportingManagerList(response.data);
         
      }
    }
    catch(error){
      console.error(error);
    }
  };

  const getAllDepartmentHeads = async () =>{
    try{
      const response = await apiGet(
          `${END_POINT.ltsUserURL}/user/getApprovingDepartmentHeadByUserName/sgupta@gmail.com`
      );
      if (response != null) {
          setDepartmentHeadList(response.data);
          
      }
    }
    catch(error){
      console.error(error);
    }
  };
  getAllWFHRequests();
  getAllReportingManagers();
  getAllDepartmentHeads();
}, [load]);


  const getReportingManagerOptionList = () => {
    let optionsSource = [];
    reportingManagerList.map((authority) =>
      optionsSource.push({
        key: authority.id,
          value: authority.firstName + ' ' + authority.lastName,
          text: authority.firstName + ' ' + authority.lastName,
      })
    );
    return optionsSource;
  };

  const getDepartmentHeadOptionList = () => {
    let optionsSource = [];
    departmentHeadList.map((authority) =>
      optionsSource.push({
        key: authority.id,
          value: authority.firstName + ' ' + authority.lastName,
          text: authority.firstName + ' ' + authority.lastName,
      })
    );
    return optionsSource;
  };

  const reportingManagerHandler = (e, data) => {
    setReportingManager(data.value);
  };

  const departmentHeadHandler = (e, data) => {
    setDepartmentHead(data.value);
  };

  return (
    <div>
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.applyWFH.headings.applyWFH}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            // onSubmit={handleSubmit(handleLeaveSubmit)}
            >
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.applyWFH.labels.wfhDate}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="date"
                        id="wfhDate"
                        class="form-control form-control-sm"
                        name="wfhDate"
                        value={wfhDate}
                        onChange={(e) => {
                          setWfhDate(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.applyWFH.labels.reason}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="reason"
                        class="form-control form-control-sm"
                        placeholder="Enter reason"
                        name="reason"
                        value={reason}
                        onChange={(e) => {
                          setReason(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.applyWFH.labels.assignedStatus}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="assignedStatus"
                        class="form-control form-control-sm"
                        name="assignedStatus"
                         value={assignedStatus}
                         onChange={(e) => {
                         setAssignedStatus(e.target.value);
                         }}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.applyWFH.labels.workAccomplished}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <textarea
                        className="h-200 description rows={4}"
                        id="workAccomplished"
                        name="workAccomplished"
                        value={workAccomplished}
                        onChange={(e) => {
                          setWorkAccomplished(e.target.value);
                        }}
                      ></textarea>
                    </Col>
                  </Row>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.applyWFH.labels.reportingManager}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="reportingManager"
                        value={reportingManager}
                        options={getReportingManagerOptionList()}
                        onChange={reportingManagerHandler}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.applyWFH.labels.sbuDepartment}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="departmentHead"
                        value={departmentHead}
                        options={getDepartmentHeadOptionList()}
                        onChange={departmentHeadHandler}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-1" style={{ textAlign: "right" }}>
                <div>
                  <button
                    class="compoffApplyButton"
                    onClick={(e) => {
                    e.preventDefault();
                      applyForm(e);
                      // setCreateButtonClicked(true);
                    }}
                  >
                    {appLables.generic.buttons.apply}
                  </button>
                  &emsp;
                  <button
                    class="compoffResetButton "
                    type="button"
                    onClick={() => {
                      // resetValues();
                    }}
                  >
                    {appLables.generic.buttons.reset}
                  </button>
                  &emsp;
                </div>
              </Row>
              <hr />
              <div className="compOffRegisteredTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header className=" cardHeader">
                    <div className="cardHeading">
                      {appLables.applyWFH.headings.wfhStatus}{" "}
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 400}
                      rows={rowData}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      pagination={true}
                      pageSize={5}
                      // showPageSize={true}
                      // showSearch={true}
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
              </div>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
    </div>
  );
}

export default ApplyWFH;
