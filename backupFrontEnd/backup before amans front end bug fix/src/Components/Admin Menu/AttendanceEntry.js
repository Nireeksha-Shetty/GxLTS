import React, { useState, useEffect } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import axios from "axios";
import END_POINT from "../../END_POINT";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { appLables } from "../../LabelConfig";

function AttendanceEntry() {
  const [resourceName, setResourceName] = useState();
  const [attendanceDate, setAttendanceDate] = useState();
  const [attendanceReason, setAttendanceReason] = useState();
  const [comments, setComments] = useState();
  const [resourceNameList, setResourceNameList] = useState();
  const [attendanceReasonList, setAttendanceReasonList] = useState();

  const resourceNameHandler = (e, data) => {
    setResourceName(data.value);
  };

  const attendanceReasonHandler = (e, data) => {
    setAttendanceReason(data.value);
  };

  useEffect(() => {
    const getAllResources = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/getResource`) // get resource name api
        .then((respose) => {
          setResourceNameList(respose.data);
        })
        .catch((error) => console.log(error));
    };

    const getAttendanceReason = async () => {
      await axios
        .get(`${END_POINT.ltsURL}/getAttendanceReasons`) //get all attendance reasons api
        .then((respose) => {
          setAttendanceReasonList(respose.data);
        })
        .catch((error) => console.log(error));
    };

    getAllResources();
    getAttendanceReason();
  }, []);

  const getResourceNameList = () => {
    let optionsSource = [];
    resourceNameList.map((resource) => {
      optionsSource.push({
        key: resource.id,
        value: resource.id,
        text: resource.resourceName,
      });
    });
    return optionsSource;
  };
  const getAttendanceReasonsList = () => {
    let optionsSource = [];
    attendanceReasonList.map((reasons) => {
      optionsSource.push({
        key: reasons.id,
        value: reasons.id,
        text: reasons.attendanceReason,
      });
    });
    return optionsSource;
  };

  const applyForm = (e) => {
    console.log(resourceName, attendanceDate, attendanceReason, comments);
    axios
      .post(`${END_POINT.ltsURL}/support/addLTSSupportDetails/Sonu Gupta`, {
        resourceName: resourceName,
        date: attendanceDate,
        reason: attendanceReason,
        comments: comments,
      })
      .catch((error) => console.log(error));
    // e.prevent.default();
    console.log("Posted");
  };

  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">{appLables.attendanceEntry.headings.attendanceEntry}</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form>
              <div className="registerCompOffFormContainer">
                <div className="registerCompOffFormContent">
                  <Row className="mb-4">
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.generic.labels.resourceName}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="resourceName"
                        value={resourceName}
                        // options={getResourceNameList()}
                        onChange={resourceNameHandler}
                      />
                    </Col>
                  </Row>

                  <Row className="mb-4">
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.attendanceEntry.labels.date}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="date"
                        id="attendanceDate"
                        class="form-control form-control-sm"
                        name="attendanceDate"
                        value={attendanceDate}
                        onChange={(e) => {
                          setAttendanceDate(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>

                  <Row className="mb-4">
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.attendanceEntry.labels.reason}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="attendanceReason"
                        value={attendanceReason}
                        // options={getAttendanceReasonsList()}
                        onChange={attendanceReasonHandler}
                      />
                    </Col>
                  </Row>

                  <Row className="mb-0">
                    <Col md={5}>
                      <label>
                        <b>
                          {appLables.attendanceEntry.labels.comments}:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <textarea
                        className="h-200 description rows={4}"
                        id="comments"
                        name="comments"
                        value={comments}
                        onChange={(e) => {
                          setComments(e.target.value);
                        }}
                      ></textarea>
                    </Col>
                  </Row>

                  <Row className="mt-0 mb-4">
                    <Col md={5}></Col>
                    <Col md={6}>
                      <span className="characters-allowed-span">
                        {appLables.attendanceEntry.message.maxNumOfCharacter}
                      </span>
                    </Col>
                  </Row>

                  <Row
                    className="mb-2"
                    style={{ textAlign: "right", marginRight: "7%" }}
                  >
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
                        {appLables.attendanceEntry.buttons.markAsPresent}
                      </button>
                      &emsp;
                      <button
                        class="compoffResetButton "
                        type="button"
                        //   onClick={resetForm}
                      >
                        {appLables.generic.buttons.cancel}
                      </button>
                      &emsp;
                    </div>
                  </Row>
                </div>
              </div>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
    </div>
  );
}

export default AttendanceEntry;
