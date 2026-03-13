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
                        {item.compLabel}:
                        {dataConfig[item.compDesc]?.required && (<span className="classification_star">*</span>)}
                      </label>
                    </Col>
                    <Col md={6}>

                        {item.compType === "SearchableDropDown" && 
                            <SearchableDropDown
                            name={item.compDesc}
                            id={item.compDesc}
                            value={formData[item.compDesc]}
                            options={dataConfig[item.compDesc]?.options}
                            onChange={dataConfig[item.compDesc]?.onChangeHandler}
                        />}

                        {item.compType === "DatePicker" &&
                            <ReactDatePicker
                            id={item.compDesc}
                            selected={formData[item.compDesc]}
                            onChange={dataConfig[item.compDesc]?.onChangeHandler}
                            filterDate={dataConfig[item.compDesc]?.filterDate}
                            className="custom-datepicker"
                            placeholderText="dd/mm/yyyy"
                            max="2100-12-31"
                            isClearable
                            autoComplete="off"
                        />}

                        {item.compType === "TextArea" &&
                            <textarea
                            placeholder="Enter leave description"
                            id={item.compDesc}
                            name={item.compDesc}
                            value={formData[item.compDesc]}
                            onChange={(e) => {
                                dataConfig[item.compDesc]?.onChangeHandler(e.target.value);
                            }}
                        />}

                        {item.compType === "MultiSelectDropDown" &&
                            <MultiSelectDropDown
                            className={
                              dataConfig[item.compDesc]?.error ? "error-border-multi-select" : ""
                            }
                            name={item.compDesc}
                            options={dataConfig[item.compDesc]?.options}
                            updateSelection={dataConfig[item.compDesc]?.updateSelection}
                            selectedValues={formData[item.compDesc] || []}
                            hasSelectAll={dataConfig[item.compDesc]?.hasSelectAll}
                            disableSearch={dataConfig[item.compDesc]?.disableSearch}
                        />}

                    </Col>
                  </Row>
                </Col>
                {dataObject.length > index+1 ? 
                <Col md={6}>
                <Row>
                    <Col md={5}>
                    <label>
                        {dataObject[index+1].compLabel}:
                        {dataConfig[dataObject[index+1].compDesc]?.required && (<span className="classification_star">*</span>)}
                    </label>
                    </Col>
                    <Col md={6}>

                        {dataObject[index+1].compType === "SearchableDropDown" && 
                        <SearchableDropDown
                        name={dataObject[index+1].compDesc}
                        id={dataObject[index+1].compDesc}
                        value={formData[dataObject[index+1].compDesc]}
                        options={dataConfig[dataObject[index+1].compDesc]?.options}
                        onChange={dataConfig[dataObject[index+1].compDesc]?.onChangeHandler}
                        />}
                        
                        {dataObject[index+1].compType === "DatePicker" &&
                            <ReactDatePicker
                            id={dataObject[index+1].compDesc}
                            selected={formData[dataObject[index+1].compDesc]}
                            onChange={dataConfig[dataObject[index+1].compDesc]?.onChangeHandler}
                            filterDate={dataConfig[dataObject[index+1].compDesc]?.filterDate}
                            className="custom-datepicker"
                            placeholderText="dd/mm/yyyy"
                            isClearable
                            autoComplete="off"
                        />}

                        {dataObject[index+1].compType === "TextArea" &&
                            <textarea
                            placeholder="Enter leave description"
                            id={dataObject[index+1].compDesc}
                            name={dataObject[index+1].compDesc}
                            value={formData[dataObject[index+1].compDesc]}
                            onChange={(e) => {
                                dataConfig[dataObject[index+1].compDesc].onChangeHandler(e.target.value);
                            }}
                        />}

                        {dataObject[index+1].compType === "MultiSelectDropDown" &&
                            <MultiSelectDropDown
                            className={
                              dataConfig[dataObject[index+1].compDesc]?.error ? "error-border-multi-select" : ""
                            }
                            name={dataObject[index+1].compDesc}
                            options={dataConfig[dataObject[index+1].compDesc]?.options}
                            updateSelection={dataConfig[dataObject[index+1].compDesc]?.updateSelection}
                            selectedValues={formData[dataObject[index+1].compDesc] || []}
                            hasSelectAll={dataConfig[dataObject[index+1].compDesc]?.hasSelectAll}
                            disableSearch={dataConfig[dataObject[index+1].compDesc]?.disableSearch}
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