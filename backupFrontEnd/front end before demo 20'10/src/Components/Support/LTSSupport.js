import React, { useEffect, useState } from "react";
import { Card, Col, Form, Row } from "react-bootstrap";
import END_POINT from "../../END_POINT";
import { apiPost } from "../Util/Api";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import { useForm } from "react-hook-form";
import axios from "axios";
import AgGrid from "../AgGrid/AgGrid";

function LTSSupport() {
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [supportData, setSupportData] = useState("");
  const [editSupportModal, setEditSupportModal] = useState(false);
  const [isSupportLoad, setIsSupportLoad] = useState(false);
  const [supportDetails, setSupportDetails] = useState([]);
  const { handleSubmit } = useForm({});

  const supportColumnDefs = [
    {
      headerName: "Subject",
      field: "subject",
    },
    {
      headerName: "Details",
      field: "details",
    },
    {
      headerName: "Status",
      field: "status",
    },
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
                console.log(params.data);
                setEditSupportModal(true);
                setSupportDetails(params.data);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    const supportData = async () => {
      await axios
        .get(`${END_POINT.ltsSupportURL}/support/get-all-support-info`)
        .then((response) => {
          console.log(response.data);
          setSupportData(response.data);
        })
        .catch((error) => console.log(error));
    };
    supportData();
  }, [isSupportLoad]);

  const applyForm = async (e) => {
    if(validateForm()){
      try{
        const response = await apiPost(`${END_POINT.ltsURL}/support/add-support-details/123`, {
          subject: subject,
          details: details,
        });
        resetForm();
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
    }
  };

  const validateForm = () => {
    let isValid = true;
    if (
      subject.length == 0 ||
      details.length == 0
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please Fill Mandatory Fields"
      );
      isValid = false;
    }
    return isValid;
  };

  const resetForm = () => {
    setDetails("");
    setSubject("");
  }
  return (
    <div className="mainContainer">
      <Card className="mt-2 me-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">{appLables.ltsSupport.headings.ltsSupport}</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form
            onSubmit={handleSubmit(applyForm)}
            >
              <div className="mainContainer">
                <div className="mainFormContent">
                  <Row className="mb-4 mt-3">
                    <Col md={5}>
                      <label>
                          {appLables.ltsSupport.labels.subject}:
                          <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="text"
                        id="subject"
                        class="form-control form-control-sm"
                        placeholder="Enter Subject"
                        name="subject"
                        value={subject}
                        onChange={(e) => {
                          setSubject(e.target.value);
                        }}
                      />
                    </Col>
                  </Row>

                  <Row className="mb-4 mt-3">
                    <Col md={5}>
                      <label>
                          {appLables.ltsSupport.labels.details}:
                          <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <textarea
                        className="h-200 description rows={4}"
                        id="details"
                        name="details"
                        value={details}
                        placeholder="Enter Details (Max 300 Characters)"
                        onChange={(e) => {
                          setDetails(e.target.value);
                        }}
                      ></textarea>
                    </Col>
                  </Row>

                  {/* <Row className="mb-4">
                    <Col md={3}>
                    </Col>
                    <Col md={6}>
                      <span className="characters-allowed-span">{appLables.ltsSupport.message.maxNumOfCharacter}</span>
                    </Col>
                  </Row> */}

                  <Row className="mb-2" style={{ textAlign: "right", marginRight:"2%" }}>
                    <div className="registerCompOffButton">
                      <button
                        class="compoffApplyButton"
                      >
                       {appLables.ltsSupport.buttons.submit}
                      </button>
                      &emsp;
                      <button
                        class="compoffResetButton "
                        type="button"
                          onClick={resetForm}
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
      <Card className="mt-3 me-2 mb-2">
            <Card.Header className="cardHeader">
              <div className="cardHeading">Leave Category</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 400}
                rows={supportData}
                columns={supportColumnDefs}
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
              />
            </Card.Body>
          </Card>
    </div>
  );
}

export default LTSSupport;
