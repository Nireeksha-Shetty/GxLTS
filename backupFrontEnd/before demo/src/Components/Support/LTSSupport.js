import React, { useState } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import END_POINT from "../../END_POINT";
import { apiPost } from "../Util/Api";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";

function LTSSupport() {
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");

  const applyForm = async (e) => {
    try{
      const response = await apiPost(`${END_POINT.ltsSupportURL}/support/add-support-details/123`, {
        subject: subject,
        details: details,
      });
      if (response.message === "Support Request Created Successfully") {
        NotifyUser(appLables.generic.labels.success, "Support Request Created");
      }
    }
    catch(error) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      console.error(error);
    }
  };

  const resetForm = () => {
    setDetails("");
    setSubject("");
  }
  return (
    <div className="registerCompOffContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">LTS Support</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            // onSubmit={handleSubmit(handleSBU)}
            >
              <div className="registerCompOffFormContainer">
                <div className="registerCompOffFormContent">
                  <Row className="mb-3">
                    <Col md={5}>
                      <label>
                        <b>
                          Subject:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="subject"
                        class="form-control form-control-sm"
                        name="subject"
                        value={subject}
                        onChange={(e) => {
                          setSubject(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>

                  <Row className="mb-0">
                    <Col md={5}>
                      <label>
                        <b>
                          Details:
                          <span className="classification_star">*</span>
                        </b>
                      </label>
                    </Col>
                    <Col md={6}>
                      <textarea
                        className="h-200 description rows={4}"
                        id="details"
                        name="details"
                        value={details}
                        onChange={(e) => {
                          setDetails(e.target.value);
                        }}
                      ></textarea>
                    </Col>
                  </Row>

                  <Row className="mb-4">
                    <Col md={3}>
                    </Col>
                    <Col md={6}>
                      <span className="characters-allowed-span">Max 300 characters are allowed</span>
                    </Col>
                  </Row>

                  <Row className="mb-2" style={{ textAlign: "right", marginRight:"7%" }}>
                    <div className="registerCompOffButton">
                      <button
                        class="compoffApplyButton"
                        onClick={(e) => {
                          e.preventDefault();
                          applyForm();
                          resetForm();
                        }}
                      >
                        Submit
                      </button>
                      &emsp;
                      <button
                        class="compoffResetButton "
                        type="button"
                          onClick={resetForm}
                      >
                        Cancel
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

export default LTSSupport;
