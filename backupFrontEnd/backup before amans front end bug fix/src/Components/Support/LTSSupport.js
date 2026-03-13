import React, { useState } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import END_POINT from "../../END_POINT";
import { apiGet, apiPost, apiPut } from "../Util/Api";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
// import SupportDetails from "./SupportDetails";
import { Divider } from "semantic-ui-react";
import { useEffect } from "react";
import AgGrid from "../AgGrid/AgGrid";
import Spinner from "../Spinner/Spinner";
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  // OverlayTrigger,
  // Tab,
  // Tabs,
  // Tooltip

} from "react-bootstrap";

function LTSSupport() {
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [email, setEmail] = useState("");
  const [supportDetails, setSupportDetails] = useState([]);
  const [isLoading, setIsLoading] = useState(false)
  const [load, setLoad] = useState(false);
  const [supportModal, setSupportModal] = useState(false);
  const [modalSubject, setModalSubject] = useState("");
  const [modalDetails, setModalDetails] = useState("");
  const [modalStatus, setModalStatus] = useState("");
  const [statusId, setStatusId] = useState("")

  const [columnDefs] = useState([
    // { headerName: "#", field: "id" },
    {
      headerName: "#",
      field: "rowNumber",
      valueGetter: "node.rowIndex + 1",
      maxWidth: 170,
    },
    { headerName: "Subject", field: "subject" },
    { headerName: "Details", field: "details" },
    { headerName: "Status", field: "status" },

    {
      headerName: "Action",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-edit"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                console.log("kk", params.data);
                setSupportModal(true);
                setModalSubject(params.data.subject);
                setModalDetails(params.data.details);
                setModalStatus(params.data.status);
                setStatusId(params.data.id);
              }}
            ></i>
          </div>
        );
      },
    },
  ]);

  // const onUpdateDataSource = () => {
  //   console.log(1);
  // }

  useEffect(() => {
    const getSupportDetails = async () => {
      setIsLoading(true);
      try {
        const response = await apiGet(`${END_POINT.ltsURL}/support/get-support-info/123`
        );
        if (response != null) {
          response.data.map((data) => {
            if (data.status === "NOT_RESOLVED") {
              data.status = "NOT RESOLVED"
            }
          })
          setSupportDetails(response.data);
        }
      } catch (error) {
        console.error(error);
      }
      setIsLoading(false);
    };
    getSupportDetails();
  }, [load])


  const applyForm = async (e) => {
    if (subject && details) {
      try {
        const response = await apiPost(`${END_POINT.ltsURL}/support/add-support-details/123`, {
          subject: subject,
          details: details,
        });
        if (response.message === "Support Request Created Successfully") {
          NotifyUser(appLables.generic.labels.success, "Support Request Created");
        }
        setLoad(!load)
      }
      catch (error) {
        NotifyUser(
          appLables.generic.labels.error,
          "Please fill mandatory fields"
        );
        console.error(error);
      }
    }
    else {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
    }
  };

  const updateForm = async (e) => {
    console.log(statusId);
    console.log(modalStatus);
    try {
      const response = await apiPut(`${END_POINT.ltsURL}/support/update-support-details/123`, {
        id: statusId,
        statusId: modalStatus,
      });
      if (response.message === "Support status updated successfull") {
        NotifyUser(appLables.generic.labels.success, "Support Status Updated Created");
      }
      setLoad(!load)
      setSupportModal(false);
    }
    catch (error) {
      // console.log(error,4)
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
    setEmail("");
  }
  return (
    <>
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

                    <Row className="mb-3">
                      <Col md={5}>
                        <label>
                          <b>
                            Email:
                            {/* <span className="classification_star">*</span> */}
                          </b>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="email"
                          class="form-control form-control-sm"
                          name="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                          }}
                        />
                      </Col>
                    </Row>
                    <Row className="mb-2" style={{ textAlign: "right", marginRight: "7%" }}>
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
          <div style={{ marginLeft: 20 }}>
            <Divider style={{ width: "98%" }} />
            <Card>
              <Card.Header className="cardHeader" style={{ width: "98%" }}>
                <div className="cardHeading">
                  Support Details
                </div>
              </Card.Header>
              <Card.Body>
                <div className="ag-theme-alpine" style={{ width: "98%" }}>
                  <AgGrid rows={supportDetails} columns={columnDefs} rowHeight={35} height={242}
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
                      // wrapText: true,
                    }}
                  />
                  <Spinner loading={isLoading} />
                </div>
              </Card.Body>
            </Card>

          </div>

        </Card>
        <Modal
          id="delete"
          show={supportModal}
          onHide={() => setSupportModal(false)}
          centered
        >
          <ModalHeader>Edit Support Status</ModalHeader>
          <ModalBody className="p-3">
            <form>
              <div className="form-group mb-2">
                <label htmlFor="supportType">Subject</label>
                <input
                  type="text"
                  className="form-control"
                  id="supportType"
                  name="supportType"
                  value={modalSubject}
                  disabled={true}
                // Add appropriate state and event handlers
                />
              </div>
              <div className="form-group  mb-2">
                <label htmlFor="supportTypeLimitAllocated">
                  Details
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="supportTypeLimitAllocated"
                  name="supportTypeLimitAllocated"
                  value={modalDetails}
                  disabled={true}
                // Add appropriate state and event handlers
                />
              </div>
              <div className="form-group  mb-2">
                <label htmlFor="newLimitAllocated">Status</label>
                <select value={modalStatus} onChange={(e) => {
                  setModalStatus(e.target.value)
                }}>
                  <option value="0">OPEN</option>
                  <option value="1">NOT RESOLVED</option>
                  <option value="2">PENDING</option>
                  <option value="3">RESOLVED</option>
                  <option value="4">CLOSED</option>
                </select>
              </div>
            </form>
          </ModalBody>
          <ModalFooter>
            <Button
              variant="primary"
              className="mr-1 btn-xs"
              onClick={(e) => {
                e.preventDefault();
                updateForm(e);
                // handleLeaveLimitUpdate();
                // setLeaveLimitModal(false);
              }}
            >
              Update
            </Button>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => setSupportModal(false)}
            >
              Cancel
            </Button>
          </ModalFooter>
        </Modal>
      </div>
    </>

  );
}

export default LTSSupport;
