import React, { useState, useEffect } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import axios from "axios";
import END_POINT from "../../END_POINT";

function ApplyTravelRequest() {
  const [fromDate, setFromDate] = useState();
  const [toDate, setToDate] = useState();
  const [travelRequest, setTravelRequest] = useState();
  const [travelRequestList, setTravelRequestList] = useState([]);
  const [travelReason, setTravelReason] = useState();
  const [travelReasonList, setTravelReasonList] = useState([]);
  const [travelMode, setTravelMode] = useState();
  const [travelModeList, setTravelModeList] = useState([]);
  const [approvalManager, setApprovalManager] = useState();
  const [rowData, setRowData] = useState([]);

  const applyForm = (e) => {
    console.log(fromDate, toDate, travelMode, travelReason, approvalManager);
    axios
      .post(`${END_POINT.ltsURL}/travel/addTravelRequest/Sonu Gupta`, {
        fromDate: fromDate,
        toDate: toDate,
        travelMode: { id: travelMode },
        travelReason: { id: travelReason },
        approvalManager: approvalManager,
      })
      .catch((error) => console.log(error));
    // e.prevent.default();
    console.log("Posted");
  };
  useEffect(() => {
    const getAllTravelRequests = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/travel/getTravelRequestByID/Sonu Gupta`)
        .then((respose) => {
          setTravelRequestList(respose.data);
          setRowData(respose.data);
        })
        .catch((error) => console.log(error));
    };

    const getAllTravelReason = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/travel/getAllTravelReasons`)
        .then((respose) => {
          setTravelReasonList(respose.data);
        })
        .catch((error) => console.log(error));
    };

    const getAllTravelModes = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/travel/getAllTravelModes`)
        .then((respose) => {
          setTravelModeList(respose.data);
        })
        .catch((error) => console.log(error));
    };
    getAllTravelReason();
    getAllTravelModes();
    getAllTravelRequests();
  }, []);

  const columnDefs = [
    { headerName: "From Date", field: "fromDate" },
    { headerName: "To Date", field: "toDate" },
    { headerName: "No Of Days", field: "noOfDays" },
    { headerName: "Status", field: "status" },
  ];

  // const rowData = {travelRequestList}
  // [
  //   {
  //     fromDate: "02/12/2023",
  //     toDate: "04/12/2023",
  //     noOfDays: "2",
  //     status: "Approved",
  //   },
  //   {
  //     fromDate: "12/12/2023",
  //     toDate: "22/12/2023",
  //     noOfDays: "10",
  //     status: "Pending",
  //   },
  //   {
  //     fromDate: "01/12/2023",
  //     toDate: "02/12/2023",
  //     noOfDays: "1",
  //     status: "Rejected",
  //   },
  //   {
  //     fromDate: "01/11/2023",
  //     toDate: "01/12/2023",
  //     noOfDays: "30",
  //     status: "Approved",
  //   },
  //   {
  //     fromDate: "12/12/2023",
  //     toDate: "22/12/2023",
  //     noOfDays: "10",
  //     status: "Pending",
  //   },
  //   {
  //     fromDate: "01/12/2023",
  //     toDate: "02/12/2023",
  //     noOfDays: "1",
  //     status: "Rejected",
  //   },
  //   {
  //     fromDate: "01/11/2023",
  //     toDate: "01/12/2023",
  //     noOfDays: "30",
  //     status: "Approved",
  //   },
  // ];

  const getTravelReasonOptionList = () => {
    let optionsSource = [];
    travelReasonList.map((reasons) => {
      optionsSource.push({
        key: reasons.id,
        value: reasons.id,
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
        value: modes.id,
        text: modes.travelMode,
      });
    });
    return optionsSource;
  };
  const getAprrovingAuthorityList = () => {
    let optionsSource = [
      { key: "1", value: "JayKumar JayaRaman", text: "JayKumar" },
      { key: "2", value: "Rajhans Kumar", text: "Rajhans Kumar" },
      { key: "3", value: "Sonu Gupta", text: "Sonu Gupta" },
    ];
    return optionsSource;
  };
  const travelReasonHandler = (e, data) => {
    setTravelReason(data.value);
    console.log(data.value);
  };
  const travelModeHandler = (e, data) => {
    setTravelMode(data.value);
    console.log(data.value);
  };
  const aprrovingAuthorityHandler = (e, data) => {
    setApprovalManager(data.value);
    console.log(data.value);
  };
  // const applyForm = () => {
  //   postTravelRequest();
  // };
  const resetForm = (e) => {
    // e.preventDefault();
    // window.location.reload(false);
    setApprovalManager("");
    setTravelMode("");
    setTravelReason("");
    setFromDate("");
    setToDate("");
    console.log(fromDate);
    console.log(travelRequestList);
  };

  return (
    
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header  className="cardHeader">
        <div className="cardHeading">Apply Travel Request</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            // onSubmit={handleSubmit(handleSBU)}
            >
              <div className="registerCompOffFormContainer">
                <div className="registerCompOffFormContent">
                  <Row className="mb-4">
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            <b>
                              From Date:
                              <span className="classification_star">*</span>
                            </b>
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
                              To Date:
                              <span className="classification_star">*</span>
                            </b>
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
                            <b>
                              Travel Reason:
                              <span className="classification_star">*</span>
                            </b>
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
                            <b>
                              Mode Of Travel:
                              <span className="classification_star">*</span>
                            </b>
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
                            <b>
                              Approving Authorities:
                              <span className="classification_star">*</span>
                            </b>
                          </label>
                        </Col>
                        <Col md={6}>
                          <SearchableDropDown
                            name="approvalManager"
                            value={approvalManager}
                            options={getAprrovingAuthorityList()}
                            onChange={aprrovingAuthorityHandler}
                          />
                          {/* <select id="approvalManager" name="approvalManager">
                            <option value="Jaykumar">JayRaman Jaykumar</option>
                            <option value="Rajhans">Rajhans Kumar</option>
                            <option value="Senthil">Senthil</option>
                          </select> */}
                          {/* <MultiSelectDropDown
                    //   options={scopes}
                    //   updateSelection={handleScopeSelect}
                    //   selectedValues={selectedScopes}
                      hasSelectAll={true}
                      disableSearch={true}
                    /> */}
                        </Col>
                      </Row>
                    </Col>
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            <b>
                              Selected Authority:
                              <span className="classification_star">*</span>
                            </b>
                          </label>
                        </Col>
                        <Col md={6}>
                          <div>{approvalManager}</div>
                        </Col>
                      </Row>
                    </Col>
                  </Row>
                  <Row className="mb-2" style={{ textAlign: "right" }}>
                    <div className="registerCompOffButton">
                      <button
                        class="compoffApplyButton"
                        onClick={() => {
                          applyForm();
                          // passSign(false);
                          // window.setTimeout(function () {
                          //   window.location.reload();
                          // }, 2000);
                        }}
                      >
                        Apply
                      </button>
                      &emsp;
                      <button
                        class="compoffResetButton "
                        type="button"
                        onClick={resetForm}
                      >
                        Reset
                      </button>
                      &emsp;
                    </div>
                  </Row>
                </div>
              </div>
              <hr className="horizontalLine"/>
              <div className="compOffRegisteredTable">
                <Card className="mb-2">
                  <Card.Header  className="cardHeader">
                  <div className="cardHeading">Travel Request(s)</div>
                  </Card.Header>
                  <Card.Body
                    
                  >
                    <AgGrid
                      height={window.innerHeight - 405}
                      rows={rowData}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      // pagination={true}
                      pageSize={5}
                      // showPageSize={true}
                      // showSearch={true}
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
    </div>
  );
}
export default ApplyTravelRequest;
