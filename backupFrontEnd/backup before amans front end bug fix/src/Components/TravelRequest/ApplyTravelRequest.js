import React, { useState, useEffect } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import END_POINT from "../../END_POINT";
import { apiGet, apiPost } from "../Util/Api";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";
import { useForm } from "react-hook-form";


function ApplyTravelRequest() {
  const [fromDate, setFromDate] = useState();
  const [toDate, setToDate] = useState();
  const [travelReason, setTravelReason] = useState();
  const [travelReasonList, setTravelReasonList] = useState([]);
  const [travelMode, setTravelMode] = useState("");
  const [travelModeList, setTravelModeList] = useState([]);
  const [approvalAuthority, setApprovalAuthority] = useState();
  const [approvalAuthorityList, setApprovalAuthorityList] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [load,setLoad] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { handleSubmit } = useForm({});

  const applyForm = async (e) => {
    if (validateForm()) {
    try {
      const response = await apiPost(`${END_POINT.ltsURL}/travel/add-travel-request/123`, {
        fromDate: fromDate,
        toDate: toDate,
        travelModeName: travelMode,
        travelReasonName: travelReason,
        approverId: approvalAuthority,
      }
      );
      if (response.message === "Travel request created successfully") {
        NotifyUser(appLables.generic.labels.success, "Travel Request Created");
      }
      setLoad(!load);
      resetForm();


    } catch (error) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      console.error(error);
    }
  }
};
  useEffect(() => {
    const getAllTravelRequests = async () => {
      setIsLoading(true);
      try {
        const response = await apiGet(
          `${END_POINT.ltsURL}/travel/get-travel-request/123`
        );
        if (response != null) {
          response.data.map((data)=>{
            if(data.status=="REQUESTCANCELLATION"){
              data.status="REQUEST FOR CANCELLATION"
            }
          })
          setRowData(response.data);
        }
      } catch (error) {
        console.error(error);
      }
      setIsLoading(false);
    };

    const getAllTravelReason = async () => {
      
      try {
        const response = await apiGet(
          `${END_POINT.ltsURL}/travel/get-all-travel-reasons`
        );
        if (response != null) {
          const formattedReasonList = response.data.filter((reason) => reason.enabled);
          setTravelReasonList(formattedReasonList);
        }
      } catch (error) {
        console.error(error);
      }
    };

    const getAllTravelModes = async () => {
      try {
        const response = await apiGet(
          `${END_POINT.ltsURL}/travel/get-all-travel-modes`
        );
        if (response != null) {
        const formattedModeList = response.data.filter((mode) => mode.enabled);
          setTravelModeList(formattedModeList);
        }
      } catch (error) {
        console.error(error);
      }
    };
    const getAllApprovingAutorities = async () =>{
      try{
        const response = await apiGet(
          `${END_POINT.ltsURL}/user/getApprovingManagerByUserName/sgupta@gmail.com`
        );
        if (response != null) {
          setApprovalAuthorityList(response.data);
        }
      }
      catch(error){
        console.error(error);
      }
    };
    getAllTravelReason();
    getAllTravelModes();
    getAllTravelRequests();
    getAllApprovingAutorities();
  }, [load]);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",tooltipField:"fromDate",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",tooltipField:"toDate",
    },
    {
      headerName: appLables.generic.labels.noOfDays,
      field: "noOfDays",tooltipField:"noOfDays",
    },
    {
      headerName: appLables.generic.labels.status,
      field: "status",tooltipField:"status",
    },
  ];

  const getTravelReasonOptionList = () => {
    let optionsSource = [];
    travelReasonList.map((reasons) => {
      optionsSource.push({
        key: reasons.id,
        value: reasons.travelReason,
        text: reasons.travelReason,
      });
    });
    return optionsSource;
  };

  const getTravelModeOptionList = () => {
    let optionsSource = [];
    travelModeList.map((modes) => {
      optionsSource.push({
        key: modes.id,
        value: modes.travelMode,
        text: modes.travelMode,
      });
    });
    return optionsSource;
  };
  const getAprrovingAuthorityList = () => {
    let optionsSource = [];
    approvalAuthorityList.map((authority)=>{
      optionsSource.push({
        key: authority.id,
        value: authority.id,
        text: authority.firstName+' '+authority.lastName,
      });
    }
    );
    return optionsSource;
  };
  const travelReasonHandler = (e, data) => {
    setTravelReason(data.value);
  };
  const travelModeHandler = (e, data) => {
    setTravelMode(data.value);
  };
  const aprrovingAuthorityHandler = (e, data) => {
    setApprovalAuthority(data.value);
  };

  const validateForm = () => {
    let isValid = true;
    if (
      travelMode.length == 0 ||
      travelReason.length == 0 ||
      fromDate == "" ||
      toDate == "" ||
      approvalAuthority.length == 0
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
    }
    if (new Date(fromDate) > new Date(toDate)) {
      NotifyUser(appLables.generic.labels.error, "From date must be before the to date");
      isValid = false;
    }
    return isValid;
  };

  const resetForm = (e) => {
    setApprovalAuthority("");
    setTravelMode("");
    setTravelReason("");
    setFromDate("");
    setToDate("");
    document.getElementById("toDate").disabled=true;
  };

  return (
    <div className="mainContainer">
      <Card className="me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.applyTravelRequest.headings.applyTravelRequest}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            onSubmit={handleSubmit(applyForm)}
            >
              <div className="mainFormContainer">
                <div className="mainFormContent">
                  <Row className="mb-4">
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            
                              {appLables.generic.labels.fromDate}:
                              <span className="classification_star">*</span>
                            
                          </label>
                        </Col>
                        <Col md={6}>
                          <input
                            type="date"
                            id="fromDate"
                            class="form-control form-control-sm"
                            placeholder="Enter from date"
                            name="fromDate"
                            value={fromDate}
                            onChange={(e) => {
                              setFromDate(e.target.value);
                              if(e.target.value){
                                document.getElementById("toDate").disabled=false;
                              }
                              else{
                                document.getElementById("toDate").disabled=true;
                              }
                            }}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            
                              {appLables.generic.labels.toDate}:
                              <span className="classification_star">*</span>
                            
                          </label>
                        </Col>
                        <Col md={6}>
                          <input
                            type="date"
                            id="toDate"
                            class="form-control form-control-sm"
                            placeholder="Enter to date"
                            name="toDate"
                            value={toDate}
                            onChange={(e) => {
                              setToDate(e.target.value);
                            }}
                            min={fromDate}
                            disabled
                          />
                        </Col>
                      </Row>
                    </Col>
                  </Row>

                  <Row className="mb-4">
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            
                              {appLables.generic.labels.travelReason}:
                              <span className="classification_star">*</span>
                            
                          </label>
                        </Col>
                        <Col md={6}>
                          <SearchableDropDown
                            name="travelReason"
                            value={travelReason}
                            options={getTravelReasonOptionList()}
                            onChange={travelReasonHandler}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            
                              {appLables.generic.labels.travelMode}:
                              <span className="classification_star">*</span>
                            
                          </label>
                        </Col>
                        <Col md={6}>
                          <SearchableDropDown
                            name="travelMode"
                            value={travelMode}
                            options={getTravelModeOptionList()}
                            onChange={travelModeHandler}
                          />
                        </Col>
                      </Row>
                    </Col>
                  </Row>
                  <Row className="mb-4">
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            
                              {appLables.applyTravelRequest.labels.approvingAuth}:
                              <span className="classification_star">*</span>
                            
                          </label>
                        </Col>
                        <Col md={6}>
                          <SearchableDropDown
                            name="approvalAuthority"
                            value={approvalAuthority}
                            options={getAprrovingAuthorityList()}
                            onChange={aprrovingAuthorityHandler}
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Col md={6}>
                      {/* <Row>
                        <Col md={5}>
                          <label>
                            <b>
                              {appLables.applyTravelRequest.labels.selectedAuth}:
                              <span className="classification_star">*</span>
                            </b>
                          </label>
                        </Col>
                        <Col md={6}>
                          <div>{approvalAuthority}</div>
                        </Col>
                      </Row> */}
                    </Col>
                  </Row>
                  <Row className="mb-2" style={{ textAlign: "right" }}>
                    <div className="registerCompOffButton">
                      <button
                        class="compoffApplyButton"
                        // onClick={(e) => {
                        //   e.preventDefault();
                        //   applyForm(e);
                        //   resetForm();
                        // }}
                      >
                        {appLables.generic.buttons.apply}
                      </button>
                      &emsp;
                      <button
                        class="compoffResetButton "
                        type="button"
                        onClick={resetForm}
                      >
                        {appLables.generic.buttons.reset}
                      </button>
                      &emsp;
                    </div>
                  </Row>
                </div>
              </div>
              <hr className="horizontalLine" />
              <div className="compOffRegisteredTable">
                <Card className="mb-2">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">
                      {appLables.applyTravelRequest.headings.travelRequests}
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 365}
                      rows={rowData}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      pagination={true}
                      pageSize={5}
                      showPageSize={true}
                      showSearch={true}
                      defaultColDef={{
                        //   filter: true,
                        // sortable: true,
                        cellStyle: { wordBreak: "break-word" },
                        resizable: true,
                        flex: 1,
                        minWidth: 100,
                        // wrapText: true,
                      }}
                    />
                  </Card.Body>
                </Card>
              </div>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
      <Spinner loading={isLoading} />
    </div>
  );
}
export default ApplyTravelRequest;
