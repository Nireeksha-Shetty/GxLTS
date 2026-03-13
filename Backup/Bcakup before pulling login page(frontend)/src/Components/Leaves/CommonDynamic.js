import React from 'react';
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Button, Card, Col, Form, Modal, ModalBody, ModalFooter, ModalHeader, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { appLables } from "../../LabelConfig";
import ReactDatePicker from "react-datepicker";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";


function CommonDynamic({dataObject, dataConfig, formData, setFormData, submitHandler, resetForm, reload}) {

  const { handleSubmit } = useForm({});

    return (
      <div>
        <Card className="me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">
            {appLables.applyLeaves.headings.applyLeaves}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form onSubmit={handleSubmit(submitHandler)}>
            {dataObject?.map((item, index) => (
                index % 2 === 0 && (
                <Row className="mb-3" >
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {item.COMP_LABEL}:
                        {dataConfig[item.COMP_DESC].required && (<span className="classification_star">*</span>)}
                      </label>
                    </Col>
                    <Col md={6}>

                        {item.COMP_TYPE === "SearchableDropDown" && 
                            <SearchableDropDown
                            name={item.COMP_DESC}
                            id={item.COMP_DESC}
                            value={formData[item.COMP_DESC]}
                            options={dataConfig[item.COMP_DESC].options}
                            onChange={dataConfig[item.COMP_DESC].onChangeHandler}
                        />}

                        {item.COMP_TYPE === "DatePicker" &&
                            <ReactDatePicker
                            id={item.COMP_DESC}
                            selected={formData[item.COMP_DESC]}
                            onChange={dataConfig[item.COMP_DESC].onChangeHandler}
                            filterDate={dataConfig[item.COMP_DESC].filterDate}
                            className="custom-datepicker"
                            placeholderText="dd/mm/yyyy"
                            max="2100-12-31"
                            isClearable
                            autoComplete="off"
                        />}

                        {item.COMP_TYPE === "TextArea" &&
                            <textarea
                            placeholder="Enter leave description"
                            id={item.COMP_DESC}
                            name={item.COMP_DESC}
                            value={formData[item.COMP_DESC]}
                            onChange={(e) => {
                                dataConfig[item.COMP_DESC].onChangeHandler(e.target.value);
                            }}
                        />}

                        {item.COMP_TYPE === "MultiSelectDropDown" &&
                            <MultiSelectDropDown
                            className={
                              dataConfig[item.COMP_DESC].error ? "error-border-multi-select" : ""
                            }
                            name={item.COMP_DESC}
                            options={dataConfig[item.COMP_DESC].options}
                            updateSelection={dataConfig[item.COMP_DESC].updateSelection}
                            selectedValues={formData[item.COMP_DESC] || []}
                            hasSelectAll={dataConfig[item.COMP_DESC].hasSelectAll}
                            disableSearch={dataConfig[item.COMP_DESC].disableSearch}
                        />}

                    </Col>
                  </Row>
                </Col>
                {dataObject.length > index+1 ? 
                <Col md={6}>
                <Row>
                    <Col md={5}>
                    <label>
                        {dataObject[index+1].COMP_LABEL}:
                        {dataConfig[dataObject[index+1].COMP_DESC].required && (<span className="classification_star">*</span>)}
                    </label>
                    </Col>
                    <Col md={6}>

                        {dataObject[index+1].COMP_TYPE === "SearchableDropDown" && 
                        <SearchableDropDown
                        name={dataObject[index+1].COMP_DESC}
                        id={dataObject[index+1].COMP_DESC}
                        value={formData[dataObject[index+1].COMP_DESC]}
                        options={dataConfig[dataObject[index+1].COMP_DESC].options}
                        onChange={dataConfig[dataObject[index+1].COMP_DESC].onChangeHandler}
                        />}
                        
                        {dataObject[index+1].COMP_TYPE === "DatePicker" &&
                            <ReactDatePicker
                            id={dataObject[index+1].COMP_DESC}
                            selected={formData[dataObject[index+1].COMP_DESC]}
                            onChange={dataConfig[dataObject[index+1].COMP_DESC].onChangeHandler}
                            filterDate={dataConfig[dataObject[index+1].COMP_DESC].filterDate}
                            className="custom-datepicker"
                            placeholderText="dd/mm/yyyy"
                            isClearable
                            autoComplete="off"
                        />}

                        {dataObject[index+1].COMP_TYPE === "TextArea" &&
                            <textarea
                            placeholder="Enter leave description"
                            id={dataObject[index+1].COMP_DESC}
                            name={dataObject[index+1].COMP_DESC}
                            value={formData[dataObject[index+1].COMP_DESC]}
                            onChange={(e) => {
                                dataConfig[dataObject[index+1].COMP_DESC].onChangeHandler(e.target.value);
                            }}
                        />}

                        {dataObject[index+1].COMP_TYPE === "MultiSelectDropDown" &&
                            <MultiSelectDropDown
                            className={
                              dataConfig[dataObject[index+1].COMP_DESC].error ? "error-border-multi-select" : ""
                            }
                            name={dataObject[index+1].COMP_DESC}
                            options={dataConfig[dataObject[index+1].COMP_DESC].options}
                            updateSelection={dataConfig[dataObject[index+1].COMP_DESC].updateSelection}
                            selectedValues={formData[dataObject[index+1].COMP_DESC] || []}
                            hasSelectAll={dataConfig[dataObject[index+1].COMP_DESC].hasSelectAll}
                            disableSearch={dataConfig[dataObject[index+1].COMP_DESC].disableSearch}
                        />}

                    </Col>
                </Row>
                </Col> 
                : ""}
              </Row>
                )
            ))}
            <Row className="mb-1" style={{ textAlign: "right" }}>
                <div>
                  <button class="compoffApplyButton">
                    {appLables.generic.buttons.apply}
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

export default CommonDynamic;