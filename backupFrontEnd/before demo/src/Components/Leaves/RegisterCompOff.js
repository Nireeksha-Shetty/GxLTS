import React, { useEffect, useState } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import END_POINT from "../../END_POINT";
import NotifyUser from "../Notification/NotifyUser";
import { useForm } from "react-hook-form";
import Spinner from "../Spinner/Spinner";

function RegisterCompOff() {
  const [workedHours, setWorkedHours] = useState();
  const [workedOn, setWorkedOn] = useState();
  const [compOffDescription, setCompOffDescription] = useState("");
  const [approvalManager, setApprovalManager] = useState();
  const [approvingAuthorityList, setApprovingAuthorityList] = useState([]);
  const [approvingAuthority, setApprovingAuthority] = useState();
  const [selectedApprovingAuthority, setSelectedApprovingAuthority] = useState(
    {}
  );
  const [rowData, setRowData] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { handleSubmit } = useForm({});
  const maxLength = 5000;

  const columnDefs = [
    {
      headerName: appLables.registerCompOff.tableHeader.date,
      field: "workedOn",
    },
    {
      headerName: appLables.registerCompOff.tableHeader.status,
      field: "compOffStatus",
    },
  ];

  useEffect(() => {
    const getAllCompOffOfEmployee = async () => {
      setIsLoading(true);
      await axios
        .get(
          `${END_POINT.ltsLeaveURL}/comp-off/get-comp-off-request/sgupta@gmail.com`
        )
        .then((response) => {
          setRowData(response.data.data);
        })
        .catch((error) => console.log(error));
        setIsLoading(false);
    };
    getAllCompOffOfEmployee();
  }, [isLoad]);

  useEffect(() => {
    const getAllApprovingAuthorities = async () => {
      await axios
        .get(
          `${END_POINT.ltsUserURL}/user/getApprovingManagerByUserName/sgupta@gmail.com`
        )
        .then((response) => {
          setApprovingAuthorityList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllApprovingAuthorities();
  }, []);

  const getApprovingAuthorityOptionList = () => {
    let optionsSource = [];
    approvingAuthorityList.map((authority) =>
      optionsSource.push({
        key: authority.id,
        value: authority.id,
        text: authority.firstName + " " + authority.lastName,
      })
    );
    return optionsSource;
  };

  const approvingAuthorityHandler = (e, data) => {
    if (data.value) {
      setApprovingAuthority(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedApprovingAuthority(item);
        }
      });
    } else {
      setApprovingAuthority("");
    }
  };

  const resetForm = (e) => {
    setWorkedHours("");
    setWorkedOn("");
    setCompOffDescription("");
    setApprovingAuthority("");
  };

  const handleCompOff = async () => {
    if (validateForm()) {
      const data = {
        workedHours: workedHours,
        workedOn: workedOn,
        compOffDescription: compOffDescription,
        approverId: selectedApprovingAuthority.key,
        username: "sgupta@gmail.com",
        approverName: selectedApprovingAuthority.text,
      };
      await axios
        .post(`${END_POINT.ltsLeaveURL}/comp-off/add-comp-off`, data)
        .then((response) => {
          if (response.data.data.message === "Comp-Off added successfully") {
            NotifyUser(appLables.generic.labels.success, response.data.message);
          }
          setIsLoad(!isLoad);
          resetForm();
        })
        .catch((error) => console.log(error));
    }
  };

  const validateForm = () => {
    let isValid = true;
    if (
      workedHours === "" ||
      workedOn == "" ||
      compOffDescription == "" ||
      approvingAuthority.length == 0
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
    } else if (handleCompOffDescription(compOffDescription)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Leave description must have maximum 5000 charecters"
      );
      isValid = false;
    } else if (handleWorkedHoursChange(workedHours)) {
      NotifyUser(
        appLables.generic.labels.error,
        "Enter a valid time duration in the format hh:mm"
      );
      isValid = false;
    }
    return isValid;
  };

  const handleCompOffDescription = (text) => {
    let flag = false;
    if (text.length > maxLength) {
      flag = true;
    }
    setCompOffDescription(text);
    return flag;
  };

  const handleWorkedHoursChange = (time) => {
    let flag = false;
    const validTimeDuration = /^([0-9]{0,2}:[0-5][0-9])$/.test(time);
    if (validTimeDuration || time === "") {
      setWorkedHours(time);
    } else {
      flag = true;
    }
    return flag;
  };

  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">
            {appLables.registerCompOff.headings.registerCompOff}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(handleCompOff)}>
              <Row className="mb-3">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.registerCompOff.labels.extraEffort}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        value={workedHours}
                        placeholder="hh:mm"
                        onChange={(e) => {
                          setWorkedHours(e.target.value);
                        }}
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
                          {appLables.registerCompOff.tableHeader.date}:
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
                        value={workedOn}
                        onChange={(e) => {
                          setWorkedOn(e.target.value);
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
                          {appLables.registerCompOff.labels.approvalManager}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="approvalManager"
                        value={approvingAuthority}
                        options={getApprovingAuthorityOptionList()}
                        onChange={approvingAuthorityHandler}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        <b>
                        {appLables.registerCompOff.labels.compOffDesc}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <textarea
                        className="h-200 description rows={4}"
                        placeholder="Enter leave description"
                        id="details"
                        name="details"
                        value={compOffDescription}
                        onChange={(e) => {
                          handleCompOffDescription(e.target.value);
                        }}
                      ></textarea>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-1" style={{ textAlign: "right" }}>
                <div>
                  <button class="compoffApplyButton">{appLables.registerCompOff.buttons.registerCompOff}</button>
                  &emsp;
                  <button
                    class="compoffResetButton"
                    type="button"
                    onClick={() => {
                      resetForm();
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
                    <div className="cardHeading">
                      {appLables.registerCompOff.headings.registeredCompOff}
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      height={window.innerHeight - 395}
                      rows={rowData}
                      columns={columnDefs}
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
export default RegisterCompOff;
