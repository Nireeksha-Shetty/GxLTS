import React from "react";
import { useEffect, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import {
  Button,
  Card,
  Col,
  Form,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Table,
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notifications/NotifyUser";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import Spinner from "../Spinner/Spinner";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import { format, parseISO } from "date-fns";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";

function UploadHoliday() {
  const [holidayYear, setHolidayYear] = useState("");
  const [selectedFile, setSelectedFile] = useState("");
  const [errorFields, setErrorFields] = useState({});

  const { handleSubmit } = useForm({});

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const fileName = file.name.toLowerCase();
      if (fileName.endsWith(".xls") || fileName.endsWith(".xlsx")) {
        setSelectedFile(file);
      } else {
        NotifyUser(appLables.generic.labels.error, "Please upload a valid Excel file (.xls or .xlsx).");
        e.target.value = null;
      }
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    // Optionally, you can clear the file input
    const fileInput = document.getElementById("fileInput");
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleHolidayYear = (e) => {
    const inputYear = e.target.value;
    // Check if the length is greater than 4, and truncate the input
    const truncatedYear =
      inputYear.length <= 4 ? inputYear : inputYear.slice(0, 4);
    // Validate the truncated year
    if (/^[0-9]{0,4}$/.test(truncatedYear)) {
      setHolidayYear(truncatedYear);
      setErrorFields({ ...errorFields, holidayYear: false });

      const element = document.getElementById("holidayYear");
      if (element) {
        element.classList.remove("error-border");
      }
    }
  };

  const resetForm = () => {
    setHolidayYear("");
    setSelectedFile("");
    const fileInput = document.getElementById("fileInput");
    if (fileInput) {
      fileInput.value = "";
    }
    resetFormErrors();
  };

  const resetFormErrors = (e) => {
    setErrorFields({
      holidayYear: false,
      selectedFile: false,
    });
    const fields = ["holidayYear", "selectedFile"];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  const handleHolidaySubmit = async () => {
    if (validateForm()) {
      const formData = new FormData();
      //   data.append("year", holidayYear);
      formData.append("file", selectedFile);
      formData.forEach((value, key) => {
        console.log(`${key}: ${value}`);
      });

      try {
        const response = await axios.post(
          `${END_POINT.holidayURL}/holiday/upload/${localStorage.getItem(
            "empCode"
          )}/${holidayYear}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
        console.log(response.data)
        if (response.data.message == "Holidays added successfully.") {
          NotifyUser(appLables.generic.labels.success, response.data.message);
          resetForm();
        } else {
          NotifyUser(appLables.generic.labels.warn, response.data.message);
        }
      } catch (error) {
        console.error(error);
      }
    }
  };

  const validateForm = () => {
    const errorFields = {
      holidayYear: false,
      selectedFile: false,
    };
    let errorMessage = "";

    if (!holidayYear || !selectedFile) {
      errorMessage = "Please fill mandatory fields.";
      Object.assign(errorFields, {
        holidayYear: !holidayYear,
        selectedFile: !selectedFile,
      });
    } else {
      if (!/^[0-9]{4}$/.test(holidayYear)) {
        errorMessage = "Please enter a valid 4-digit year.";
        errorFields.holidayYear = true;
      }

      if (!selectedFile) {
        errorMessage = "Please select a valid Excel file (.xls or .xlsx).";
        errorFields.selectedFile = true;
      }
    }

    if (errorMessage) {
      NotifyUser(appLables.generic.labels.error, errorMessage);
    }

    Object.keys(errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.toggle("error-border", errorFields[fieldName]);
      }
    });

    return !errorMessage;
  };

  const onlyNumbers = (e) => {
    const charCode = e.which || e.keyCode;
    if (!(charCode >= 48 && charCode <= 57) && charCode !== 8) {
      e.preventDefault();
    }
  };

  return (
    <div>
      <Card className="me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">
            {appLables.holiday.headings.uploadHoliday}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(handleHolidaySubmit)}>
              <Row className="mb-3">
                <Col md={6}>
                  <Row className="align-items-center">
                    <Col md={3}>
                      <label>
                        {appLables.holiday.labels.year}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={8}>
                      <input
                        type="text"
                        id="holidayYear"
                        name="holidayYear"
                        placeholder="Enter a 4-digit numeric year"
                        // onKeyPress={(e) => onlyNumbers(e)}
                        // length={4}
                        value={holidayYear}
                        onChange={handleHolidayYear}
                        // pattern="[0-9]{0,4}"
                        title="Please enter a valid 4-digit year"
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row className="align-items-center">
                    <Col md={3}>
                      <label>
                        {appLables.applyTravelRequest.labels.uploadFile}:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={8}>
                      <div className="d-flex align-items-center">
                        <input
                          id="fileInput"
                          className="custom-file-input"
                          type="file"
                          accept=".xls, .xlsx"
                          onChange={handleFileChange}
                          multiple={false}
                        />
                        {selectedFile && (
                          <button
                            type="button"
                            style={{
                              fontSize: "9px",
                              border: "0.5px solid lightgrey",
                            }}
                            class="btn-close btn-close-black"
                            aria-label="Close"
                            onClick={handleRemoveFile}
                          ></button>
                        )}
                      </div>
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row style={{ textAlign: "right" }}>
                <div>
                  <button
                    class="compoffApplyButton"
                    onClick={() => {
                      // setCreateButtonClicked(true);
                    }}
                  >
                    {appLables.generic.buttons.upload}
                  </button>
                  &emsp;
                  <button
                    class="compoffResetButton "
                    type="button"
                    onClick={() => {
                      resetForm();
                    }}
                  >
                    {appLables.generic.buttons.reset}
                  </button>
                  &emsp;
                </div>
              </Row>
            </Form>
          </Card.Text>
        </Card.Body>
      </Card>
    </div>
  );
}

export default UploadHoliday;
