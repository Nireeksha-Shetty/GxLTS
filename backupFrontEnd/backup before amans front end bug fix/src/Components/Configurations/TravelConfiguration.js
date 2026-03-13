import React, { useEffect, useState } from "react";
import {
  Card,
  Col,
  Form,
  Modal,
  OverlayTrigger,
  Row,
  Tab,
  Tabs,
  Tooltip,
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import AgGrid from "../AgGrid/AgGrid";
import END_POINT from "../../END_POINT";
import NotifyUser from "../Notification/NotifyUser";
import { apiGet, apiPost, apiPut } from "../Util/Api";
import { appLables } from "../../LabelConfig";
import Spinner from "../Spinner/Spinner";

function TravelConfiguration() {
  const [travelMode, setTravelMode] = useState("");
  const [travelReason, setTravelReason] = useState("");
  const [isTravelModeLoad, setIsTravelModeLoad] = useState(false);
  const [isTravelReasonLoad, setIsTravelReasonLoad] = useState(false);
  const [travelReasonData, setTravelReasonData] = useState([]);
  const [travelModeData, setTravelModeData] = useState([]);
  const [showAddModeDetails, setShowAddModeDetails] = useState(false);
  const [showEditModeDetails, setShowEditModeDetails] = useState(false);
  const [showAddReasonDetails, setShowAddReasonDetails] = useState(false);
  const [showEditReasonDetails, setShowEditReasonDetails] = useState(false);
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [showEnabledModeOnly, setShowEnabledModeOnly] = useState(true);
  const [showEnabledReasonOnly, setShowEnabledReasonOnly] = useState(true);
  const [isEditModeEnabled, setIsEditModeEnabled] = useState(true);
  const [isEditReasonEnabled, setIsEditReasonEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [modeConfirmationModal,setModeConfirmationModal] = useState(false);
  const [reasonConfirmationModal,setReasonConfirmationModal] = useState(false);
  const { handleSubmit } = useForm({});

  const travelModeColumnDefs = [
    {
      headerName: "#",
      field: "rowNumber",
      valueGetter: "node.rowIndex + 1",
      maxWidth: 140,
    },
    {
      headerName: "Travel Mode",
      field: "travelMode",
      tooltipField: "travelMode",
    },
    {
      headerName: "Action",
      maxWidth: 120,
      cellRenderer: (rowData) => {
        return (
          <div>
            <i
              class="fa fa-trash"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                e.preventDefault();
                // deleteTravelModeForm(rowData);
                setSelectedRowData(rowData);
                setModeConfirmationModal(true);
              }}
            ></i>
            <i
              class="fa fa-edit"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                e.preventDefault();
                handleShowEditModeDetails(rowData);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const travelReasonColumnDefs = [
    {
      headerName: "#",
      field: "rowNumber",
      valueGetter: "node.rowIndex + 1",
      maxWidth: 140,
    },
    {
      headerName: "Travel Reason",
      field: "travelReason",
      tooltipField: "travelReason",
    },
    {
      headerName: "Action",
      maxWidth: 140,
      cellRenderer: (rowData) => {
        return (
          <div>
            <i
              class="fa fa-trash"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                e.preventDefault();
                setReasonConfirmationModal(true);
                // deleteTravelReasonForm(rowData);
              }}
            ></i>
            <i
              class="fa fa-edit"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                e.preventDefault();
                handleShowEditReasonDetails(rowData);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

  const applyTravelModeForm = async () => {
    try {
      setIsLoading(true);
      const response = await apiPost(
        `${END_POINT.ltsURL}/travel/add-travel-mode`,
        {
          travelMode: travelMode,
        }
      );
      setIsLoading(false);
      if (response.message === "Travel mode created successfully") {
        NotifyUser(appLables.generic.labels.success, "Travel Mode Created");
      }
      setIsTravelModeLoad(!isTravelModeLoad);
      resetForm();
    } catch (error) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      console.error(error);
      resetForm();
    }
  };

  const updateTravelModeForm = async () => {
    try {
      setIsLoading(true);
      const response = await apiPut(
        `${END_POINT.ltsURL}/travel/update-travel-mode`,
        {
          id: selectedRowData.id,
          travelMode: travelMode,
          enabled: isEditModeEnabled,
        }
      );
      setIsLoading(false);
      if (response.message === "Travel mode updated successfully") {
        NotifyUser(appLables.generic.labels.success, "Travel Mode Updated");
      }
      setIsTravelModeLoad(!isTravelModeLoad);
      resetForm();
    } catch (error) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      console.error(error);
      resetForm();
    }
  };

  const deleteTravelModeForm = async (rowData) => {
    try {
      setIsLoading(true);
      const response = await apiPut(
        `${END_POINT.ltsURL}/travel/delete-travel-mode`,
        {
          id: rowData.data.id,
        }
      );
      setIsLoading(false);
      if (response.message === "Travel mode deleted successfully") {
        NotifyUser(appLables.generic.labels.success, "Travel Mode Deleted");
      }
      setIsTravelModeLoad(!isTravelModeLoad);
      setModeConfirmationModal(false);
      resetForm();
    } catch (error) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      console.error(error);
      resetForm();
    }
  };

  const applyTravelReasonForm = async () => {
    try {
      setIsLoading(true);
      const response = await apiPost(
        `${END_POINT.ltsURL}/travel/add-travel-reason`,
        {
          travelReason: travelReason,
        }
      );
      setIsLoading(false);
      if (response.message === "Travel reason created successfully") {
        NotifyUser(appLables.generic.labels.success, "Travel Reason Created");
      }
      setIsTravelReasonLoad(!isTravelReasonLoad);
      resetForm();
    } catch (error) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      console.error(error);
      resetForm();
    }
  };

  const updateTravelReasonForm = async () => {
    try {
      setIsLoading(true);
      const response = await apiPut(
        `${END_POINT.ltsURL}/travel/update-travel-reason`,
        {
          id: selectedRowData.id,
          travelReason: travelReason,
          enabled: isEditReasonEnabled,
        }
      );
      setIsLoading(false);
      if (response.message === "Travel reason updated successfully") {
        NotifyUser(appLables.generic.labels.success, "Travel Reason Updated");
      }
      setIsTravelReasonLoad(!isTravelReasonLoad);
      resetForm();
    } catch (error) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      console.error(error);
      resetForm();
    }
  };

  const deleteTravelReasonForm = async (rowData) => {
    try {
      setIsLoading(true);
      const response = await apiPut(
        `${END_POINT.ltsURL}/travel/delete-travel-reason`,
        {
          id: rowData.data.id,
        }
      );
      setIsLoading(false);
      setReasonConfirmationModal(false);
      if (response.message === "Travel reason deleted successfully") {
        NotifyUser(appLables.generic.labels.success, "Travel Reason Deleted");
      }
      setIsTravelReasonLoad(!isTravelReasonLoad);
      resetForm();
    } catch (error) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      console.error(error);
      resetForm();
    }
  };

  useEffect(() => {
    const travelModeData = async () => {
      try {
        setIsLoading(true);
        const response = await apiGet(
          `${END_POINT.ltsURL}/travel/get-all-travel-modes`
        );
        setIsLoading(false);
        setTravelModeData(response.data);
      } catch (error) {
        NotifyUser(appLables.generic.labels.error, "Failed to get Modes");
        console.error(error);
      }
    };
    travelModeData();
  }, [isTravelModeLoad]);

  useEffect(() => {
    const travelReasonData = async () => {
      try {
        setIsLoading(true);
        const response = await apiGet(
          `${END_POINT.ltsURL}/travel/get-all-travel-reasons`
        );
        setIsLoading(false);
        setTravelReasonData(response.data);
      } catch (error) {
        NotifyUser(appLables.generic.labels.error, "Failed to get Reasons");
        console.error(error);
      }
    };
    travelReasonData();
  }, [isTravelReasonLoad]);

  const resetForm = () => {
    setTravelMode("");
    setTravelReason("");
  };

  const handleShowAddModeDetails = () => {
    setShowAddModeDetails(true);
  };

  const handleCloseAddModeDetails = () => {
    setShowAddModeDetails(false);
  };
  const handleShowEditModeDetails = (rowData) => {
    setSelectedRowData(rowData.data);
    setTravelMode(rowData.data.travelMode);
    setShowEditModeDetails(true);
    setIsEditModeEnabled(rowData.data.enabled);
  };

  const handleCloseModeEditDetails = () => {
    setShowEditModeDetails(false);
    setSelectedRowData(null);
  };

  const handleShowAddReasonDetails = () => {
    setShowAddReasonDetails(true);
  };

  const handleCloseAddReasonDetails = () => {
    setShowAddReasonDetails(false);
  };
  const handleShowEditReasonDetails = (rowData) => {
    setSelectedRowData(rowData.data);
    setTravelReason(rowData.data.travelReason);
    setShowEditReasonDetails(true);
    setIsEditReasonEnabled(rowData.data.enabled);
  };

  const handleCloseReasonEditDetails = () => {
    setShowEditReasonDetails(false);
    setSelectedRowData(null);
  };
  const filteredTravelModeData = showEnabledModeOnly
    ? travelModeData.filter((mode) => mode.enabled)
    : travelModeData.filter((mode) => !mode.enabled);
  const handleSwitchChange = () => {
    setShowEnabledModeOnly((prev) => !prev);
  };
  const filteredTravelReasonData = showEnabledReasonOnly
    ? travelReasonData.filter((reason) => reason.enabled)
    : travelReasonData.filter((reason) => !reason.enabled);
  const handleSwitchReasonChange = () => {
    setShowEnabledReasonOnly((prev) => !prev);
  };
  const editModeSwitchHandler = () => {
    setIsEditModeEnabled((prev) => !prev);
  };
  const editReasonSwitchHandler = () => {
    setIsEditReasonEnabled((prev) => !prev);
  };
  return (
    <div>
      <Tabs
        defaultActiveKey="home"
        id="fill-tab-example"
        className="mb-2 tabs"
        fill
      >
        <Tab eventKey="home" title="Travel Mode">
          <Card className="mt-4 me-2 mb-2">
            <Card.Header
              className="cardHeader"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div className="cardHeading">Travel Mode Configuration</div>

              <div
                className="d-flex "
                style={{
                  // display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                //   style={{ marginRight: "5%" ,backgroundColor:"green"}}
              >
                <Form.Check
                  type="switch"
                  id="custom-switch"
                  label={
                    showEnabledModeOnly ? "Active Modes" : "Inactive Modes"
                  }
                  checked={showEnabledModeOnly}
                  onChange={handleSwitchChange}
                />
                &emsp;
                <button
                  className="compoffApplyButton"
                  // style={{ display: "inline", marginLeft: "84%" }}
                  onClick={(e) => {
                    e.preventDefault();
                    handleShowAddModeDetails();
                  }}
                >
                  Add Travel Mode
                </button>
              </div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 364}
                rows={filteredTravelModeData}
                columns={travelModeColumnDefs}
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
        </Tab>
        <Tab eventKey="profile" title="Travel Reason">
          <Card className="mt-4 me-2 mb-2">
            <Card.Header
              className=" cardHeader"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div className="cardHeading">Travel Reason Configuration</div>
              <div
                className="d-flex "
                style={{
                  // display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                //   style={{ marginRight: "5%" ,backgroundColor:"green"}}
              >
                <Form.Check
                  type="switch"
                  id="custom-switch"
                  label={
                    showEnabledReasonOnly
                      ? "Active Reasons"
                      : "Inactive Reasons"
                  }
                  checked={showEnabledReasonOnly}
                  onChange={handleSwitchReasonChange}
                />
                &emsp;
                <button
                  className="compoffApplyButton"
                  // style={{ display: "inline", marginLeft: "84%" }}
                  onClick={(e) => {
                    e.preventDefault();
                    handleShowAddReasonDetails();
                  }}
                >
                  Add Travel Reason
                </button>
              </div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 364}
                rows={filteredTravelReasonData}
                columns={travelReasonColumnDefs}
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
        </Tab>
      </Tabs>
      <Modal
        show={showAddModeDetails}
        onHide={handleCloseAddModeDetails}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Add Travel Mode</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form
          //   onSubmit={handleSubmit(handleAddHoliday)}
          >
            <Form.Group controlId="travelMode">
              <Form.Label>Mode of Travel</Form.Label>
              <Form.Control
                name="travelMode"
                type="text"
                placeholder="Enter Travel Mode"
                value={travelMode}
                onChange={(e) => setTravelMode(e.target.value)}
              />
            </Form.Group>

            <Row className="mt-4" style={{ textAlign: "right" }}>
              <div>
                <button
                  type="submit"
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    applyTravelModeForm();
                    handleCloseAddModeDetails();
                  }}
                >
                  Save
                </button>
                &emsp;
                <button
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    resetForm();
                    handleCloseAddModeDetails();
                  }}
                >
                  Cancel
                </button>
              </div>
            </Row>
          </Form>
        </Modal.Body>
      </Modal>
      <Modal
        show={showEditModeDetails}
        onHide={handleCloseModeEditDetails}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Update Travel Mode</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form
          //   onSubmit={handleSubmit(handleAddHoliday)}
          >
            <Form.Group controlId="travelMode">
              <Form.Label>Mode of Travel</Form.Label>
              <Form.Control
                name="travelMode"
                type="text"
                placeholder="Enter Travel Mode"
                value={travelMode}
                onChange={(e) => setTravelMode(e.target.value)}
                disabled={!isEditModeEnabled}
              />
            </Form.Group>
            <br></br>
            <Form.Group controlId="editModeSwitch">
              <Form.Label>Active/Inactive Travel Mode</Form.Label>

              <Form.Check
                type="switch"
                id="edit-mode-switch"
                label={isEditModeEnabled ? "Active" : "Inactive"}
                checked={isEditModeEnabled}
                onChange={editModeSwitchHandler}
              />
            </Form.Group>
            <Row className="mt-4" style={{ textAlign: "right" }}>
              <div>
                <button
                  type="submit"
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    updateTravelModeForm();
                    handleCloseModeEditDetails();
                    resetForm();
                  }}
                >
                  Update
                </button>
                &emsp;
                <button
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    handleCloseModeEditDetails();
                    resetForm();
                  }}
                >
                  Cancel
                </button>
              </div>
            </Row>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal
        show={showAddReasonDetails}
        onHide={handleCloseAddReasonDetails}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Add Travel Reason</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form
          //   onSubmit={handleSubmit(handleAddHoliday)}
          >
            <Form.Group controlId="travelReason">
              <Form.Label>Reason of Travel</Form.Label>
              <Form.Control
                name="travelReason"
                type="text"
                placeholder="Enter Travel Reason"
                value={travelReason}
                onChange={(e) => setTravelReason(e.target.value)}
                disabled={!isEditReasonEnabled}
              />
            </Form.Group>

            <Row className="mt-4" style={{ textAlign: "right" }}>
              <div>
                <button
                  type="submit"
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    applyTravelReasonForm();
                    handleCloseAddReasonDetails();
                  }}
                >
                  Save
                </button>
                &emsp;
                <button
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    resetForm();
                    handleCloseAddReasonDetails();
                  }}
                >
                  Cancel
                </button>
              </div>
            </Row>
          </Form>
        </Modal.Body>
      </Modal>
      <Modal
        show={showEditReasonDetails}
        onHide={handleCloseReasonEditDetails}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Update Travel Reason</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form
          //   onSubmit={handleSubmit(handleAddHoliday)}
          >
            <Form.Group controlId="travelReason">
              <Form.Label>Reason of Travel</Form.Label>
              <Form.Control
                name="travelReason"
                type="text"
                placeholder="Enter Travel Reason"
                value={travelReason}
                onChange={(e) => setTravelReason(e.target.value)}
              />
            </Form.Group>

            <br></br>
            <Form.Group controlId="editReasonSwitch">
              <Form.Label>Active/Inactive Travel Reason</Form.Label>

              <Form.Check
                type="switch"
                id="edit-reason-switch"
                label={isEditReasonEnabled ? "Active" : "Inactive"}
                checked={isEditReasonEnabled}
                onChange={editReasonSwitchHandler}
              />
            </Form.Group>
            <Row className="mt-4" style={{ textAlign: "right" }}>
              <div>
                <button
                  type="submit"
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    updateTravelReasonForm();
                    handleCloseReasonEditDetails();
                    resetForm();
                  }}
                >
                  Update
                </button>
                &emsp;
                <button
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    handleCloseReasonEditDetails();
                    resetForm();
                  }}
                >
                  Cancel
                </button>
              </div>
            </Row>
          </Form>
        </Modal.Body>
      </Modal>
      <Modal
        show={modeConfirmationModal}
        onHide={() => setModeConfirmationModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Delete Travel Mode</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form
          //   onSubmit={handleSubmit(handleAddHoliday)}
          >
            <Form.Group controlId="deleteTravelMode">
              {/* <Form.Label>Reason of Travel</Form.Label> */}
              <Form.Label>Do you want to permanently delete this Travel Mode?</Form.Label>
            </Form.Group>
            <Row className="mt-4" style={{ textAlign: "right" }}>
              <div>
                <button
                  type="submit"
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    console.log(selectedRowData);
                   deleteTravelModeForm(selectedRowData);

                  }}
                >
                  Yes
                </button>
                &emsp;
                <button
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    setModeConfirmationModal(false);
                  }}
                >
                  No
                </button>
              </div>
            </Row>
          </Form>
        </Modal.Body>
      </Modal>
      <Modal
        show={reasonConfirmationModal}
        onHide={() => setReasonConfirmationModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Delete Travel Reason</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form
          //   onSubmit={handleSubmit(handleAddHoliday)}
          >
            <Form.Group controlId="deleteTravelReason">
              <Form.Label>Do you want to permanently delete this Travel Reason?</Form.Label>
            </Form.Group>
            <Row className="mt-4" style={{ textAlign: "right" }}>
              <div>
                <button
                  type="submit"
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                   deleteTravelReasonForm(selectedRowData);
                  }}
                >
                  Yes
                </button>
                &emsp;
                <button
                  class="compoffApplyButton"
                  onClick={(e) => {
                    e.preventDefault();
                    setReasonConfirmationModal(false);
                  }}
                >
                  No
                </button>
              </div>
            </Row>
          </Form>
        </Modal.Body>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default TravelConfiguration;
