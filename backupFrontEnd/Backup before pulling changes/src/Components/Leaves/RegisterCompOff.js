import React, { useState } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";


function RegisterCompOff() {
  const [extraEffort, setExtraEffot] = useState();
  const [date, setDate] = useState();
  const [compOffDescription, setCompOffDescription] = useState();
  const [approvalManager, setApprovalManager] = useState();


  const columnDefs = [
    { headerName: "Date", field: "date" },
    { headerName: "Status", field: "status" },
  ];

  const rowData = [
    {
      date: "12/02/2023",
      status: "Comp-Off Approved By Account Head",
    },
    {
      date: "04/04/2022",
      status: "Comp-Off Rejected By Account Head",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
    {
      date: "05/10/2012",
      status: "Comp-Off Approval Pending",
    },
  ];
  const getAprrovingAuthorityList = () => {
    let optionsSource = [
      { key: "1", value: "JayKumar JayaRaman", text: "JayKumar" },
      { key: "2", value: "Rajhans Kumar", text: "Rajhans Kumar" },
      { key: "3", value: "Sonu Gupta", text: "Sonu Gupta" },
    ];
    return optionsSource;
  };
  const aprrovingAuthorityHandler = (e, data) => {
    setApprovalManager(data.value);
    console.log(data.value);
  };
  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
        <div className="cardHeading">Register Comp-Off</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            // onSubmit={handleSubmit(handleSBU)}
            >
              {/* <div className="registerCompOffFormContainer">
                <div className="registerCompOffFormContent"> */}
                  <Row className="mb-3">
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            <b>
                              Extra Effort (Hours):
                              <span className="classification_star">*</span>
                            </b>
                          </label>
                        </Col>
                        <Col md={6}>
                          <input
                            type="number"
                            class="form-control"
                            id="effortsInput"
                          />
                        </Col>
                      </Row>
                    </Col>
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            <b>
                              Date:
                              <span className="classification_star">*</span>
                            </b>
                          </label>
                        </Col>
                        <Col md={6}>
                          <input
                            type="date"
                            id="date"
                            class="form-control form-control-sm"
                            placeholder="Enter from date"
                            name="date"
                            value={date}
                            onChange={(e) => {
                              // setCloneEndDate(e.target.value);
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
                          {/* <select id="authorities" name="authorities">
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
                  <Row className="mb-3">
                    <Col md={6}>
                      <Row>
                        <Col md={5}>
                          <label>
                            <b>
                              Comp-Off Description:
                              <span className="classification_star">*</span>
                            </b>
                          </label>
                        </Col>
                        <Col md={6}>
                          <textarea
                            className="h-100 description rows={4}"
                            placeholder="Max 300 Characters Are Allowed"
                            id="details"
                            maxlength="300"
                            name="details"
                            value={compOffDescription}
                            onChange={(e) => {
                              // handleUserStoryDetails(e.target.value);
                            }}
                          ></textarea>
                        </Col>
                      </Row>
                    </Col>
                  </Row>
                  <Row className="mb-1" style={{ textAlign: "right" }}>
                  <div >
                      <button
                        class="compoffApplyButton"
                        onClick={() => {
                          // setCreateButtonClicked(true);
                        }}
                      >
                        Register Comp-Off
                      </button>
                      &emsp;
                      <button
                        // class="btn btn-primary btn-md "
                        class="compoffResetButton"
                        type="button"
                        onClick={() => {
                          // resetValues();
                        }}
                      >
                        Reset
                      </button>
                      &emsp;
                      </div>
                  </Row>
            
              <hr />
              <div className="compOffRegisteredTable">
                <Card className="mb-2">
                  <Card.Header className=" cardHeader">
                  <div className="cardHeading">Registered Comp-Off</div>
                  </Card.Header>
                  <Card.Body
                  >
                    <AgGrid
                      height={window.innerHeight - 395}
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
                        // wrapText: true,
                      }}
                    />
                  </Card.Body>
                </Card>

                {/* <h6> Registered Comp-Offs</h6>
                <div className="compOffRegisteredTableMain">
                  <table className="table table-striped table-bordered table-hover">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>21/12/2022</td>
                        <td>Comp-Off Approved By Account Head</td>
                      </tr>
                      <tr>
                        <td>02/04/2022</td>
                        <td>Comp-Off Declined By Account Head</td>
                      </tr>
                      <tr>
                        <td>02/04/2022</td>
                        <td>Comp-Off Approval Pending</td>
                      </tr>
                    </tbody>
                  </table>
                </div> */}
              </div>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
    </div>
  );
}
export default RegisterCompOff;
