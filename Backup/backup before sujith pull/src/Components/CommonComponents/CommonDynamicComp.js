import React, { useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Card, Col, Form, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { appLables } from "../../LabelConfig";
import ReactDatePicker from "react-datepicker";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import CustomReactDatePicker from "./CustomReactDatePicker";
import { useEffect } from "react";

function CommonDynamicComp({
  screenType,
  showLeaveBalance,
  showLeaveLimit,
  leaveBalanceCount,
  leaveLimitCount,
  applyForOthersCheckBox,
  header,
  dataObject,
  dataConfig,
  formData,
  setFormData,
  submitHandler,
  resetForm,
  reload,
}) {
  const { handleSubmit } = useForm({});

  const [buttonType, setButtonType] = useState("");

  useEffect(() => {
    if (screenType === "historyScreen") {
      setButtonType(appLables.generic.labels.search);
    } else if (screenType === "addScreen") {
      setButtonType(appLables.generic.buttons.add);
    } else {
      setButtonType(appLables.generic.buttons.apply);
    }
  }, [screenType]);

  return (
    <div>
      <Card className="me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="leaveBalanceDiv">
            <div className="cardHeading">{header}</div>
            {showLeaveBalance && (
              <div style={{ marginLeft: "auto" }}>
                <label
                  className={
                    leaveBalanceCount > 0
                      ? "positiveLeaveBalance"
                      : "negativeLeaveBalance"
                  }
                >
                  Your leave balance: {leaveBalanceCount}
                </label>
              </div>
            )}
            {showLeaveLimit && (
              <div style={{ marginLeft: "auto" }}>
                <label
                  className={
                    leaveLimitCount > 0
                      ? "positiveLeaveBalance"
                      : "negativeLeaveBalance"
                  }
                >
                  Limit allowed: {leaveLimitCount}
                </label>
              </div>
            )}
          </div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <div>
              {applyForOthersCheckBox && (
                <div className="allowApplyingForOthers">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    value="applyForOthersCheckBox"
                    id="applyFor"
                    onChange={
                      dataConfig["applyForOthersCheckBox"]?.onChangeHandler
                    }
                  />{" "}
                  <label className="checkBoxLabel">Apply for Others</label>
                </div>
              )}
            </div>

            <Form onSubmit={handleSubmit(submitHandler)}>
              {dataObject?.map(
                (item, index) =>
                  index % 2 === 0 && (
                    <Row className="mb-3">
                      <Col md={6}>
                        <Row>
                          <Col md={5}>
                            <label>
                              {item.compLabel}:
                              {item.required && (
                                <span className="classification_star">*</span>
                              )}
                            </label>
                          </Col>

                          <Col md={6}>
                            {item.compType === "SearchableDropDown" && (
                              <SearchableDropDown
                                name={item.compDesc}
                                id={item.compDesc}
                                value={formData[item.compDesc]}
                                options={dataConfig[item.compDesc]?.options}
                                onChange={
                                  dataConfig[item.compDesc]?.onChangeHandler
                                }
                                disabled={
                                  dataConfig[item.compDesc]?.disabled || false
                                }
                              />
                            )}

                            {item.compType === "DatePicker" && (
                              <CustomReactDatePicker
                                id={item.compDesc}
                                selected={formData[item.compDesc]}
                                onChange={
                                  dataConfig[item.compDesc]?.onChangeHandler
                                }
                                filterDate={
                                  dataConfig[item.compDesc]?.filterDate
                                }
                                className="custom-datepicker"
                                max="2100-12-31"
                                isClearable={
                                  formData[item.compDesc] ? true : false
                                }
                                autoComplete="off"
                                disabled={
                                  dataConfig[item.compDesc]?.disabled || false
                                }
                                showCalendarIcon={
                                  dataConfig[item.compDesc]?.showCalendarIcon
                                }
                              />
                            )}

                            {item.compType === "TextArea" && (
                              <>
                                <textarea
                                  className={
                                    dataConfig[item.compDesc]?.className
                                  }
                                  placeholder={
                                    dataConfig[item.compDesc]?.placeholder
                                  }
                                  id={item.compDesc}
                                  name={item.compDesc}
                                  value={formData[item.compDesc]}
                                  onChange={(e) => {
                                    dataConfig[item.compDesc]?.onChangeHandler(
                                      e.target.value
                                    );
                                  }}
                                />
                                <p
                                  style={{
                                    fontSize: "x-small",
                                    float: "right",
                                    marginRight: "5px",
                                  }}
                                >{`${
                                  dataConfig[item.compDesc]?.maxLength
                                } characters allowed`}</p>
                              </>
                            )}

                            {item.compType === "Text" && (
                              <>
                                <input
                                  type="text"
                                  id={item.compDesc}
                                  class="form-control form-control-sm"
                                  name={item.compDesc}
                                  value={
                                    item.compDesc === "assignedStatus"
                                      ? "Non Billable"
                                      : formData[item.compDesc]
                                  }
                                  placeholder={
                                    dataConfig[item.compDesc]?.placeholder
                                  }
                                  onChange={(e) => {
                                    dataConfig[item.compDesc]?.onChangeHandler(
                                      e.target.value
                                    );
                                  }}
                                  disabled={dataConfig[item.compDesc]?.disabled}
                                />
                                {dataConfig[item.compDesc]?.maxLength && (
                                  <p
                                    style={{
                                      fontSize: "x-small",
                                      float: "right",
                                      marginRight: "5px",
                                    }}
                                  >{`${
                                    dataConfig[item.compDesc]?.maxLength
                                  } characters allowed`}</p>
                                )}
                              </>
                            )}

                            {item.compType === "MultiSelectDropDown" && (
                              <MultiSelectDropDown
                                className={`${
                                  dataConfig[item.compDesc]?.error
                                    ? "error-border-multi-select"
                                    : ""
                                } multi-select rmsc`}
                                id={item.compDesc}
                                name={item.compDesc}
                                options={dataConfig[item.compDesc]?.options}
                                updateSelection={
                                  dataConfig[item.compDesc]?.updateSelection
                                }
                                selectedValues={formData[item.compDesc] || []}
                                hasSelectAll={
                                  dataConfig[item.compDesc]?.hasSelectAll
                                }
                                disableSearch={
                                  dataConfig[item.compDesc]?.disableSearch
                                }
                                disabled={dataConfig[item.compDesc]?.disabled}
                              />
                            )}
                          </Col>
                        </Row>
                      </Col>
                      {dataObject.length > index + 1 ? (
                        <Col md={6}>
                          <Row>
                            <Col md={5}>
                              <label>
                                {dataObject[index + 1].compLabel}:
                                {dataObject[index + 1].required && (
                                  <span className="classification_star">*</span>
                                )}
                              </label>
                            </Col>
                            <Col md={6}>
                              {dataObject[index + 1].compType ===
                                "SearchableDropDown" && (
                                <SearchableDropDown
                                  name={dataObject[index + 1].compDesc}
                                  id={dataObject[index + 1].compDesc}
                                  value={
                                    formData[dataObject[index + 1].compDesc]
                                  }
                                  options={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.options
                                  }
                                  onChange={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.onChangeHandler
                                  }
                                  disabled={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.disabled || false
                                  }
                                />
                              )}

                              {dataObject[index + 1].compType ===
                                "DatePicker" && (
                                <CustomReactDatePicker
                                  id={dataObject[index + 1].compDesc}
                                  selected={
                                    formData[dataObject[index + 1].compDesc]
                                  }
                                  onChange={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.onChangeHandler
                                  }
                                  filterDate={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.filterDate
                                  }
                                  className="custom-datepicker"
                                  // placeholderText="mm/dd/yyyy"
                                  isClearable={
                                    formData[dataObject[index + 1].compDesc]
                                      ? true
                                      : false
                                  }
                                  autoComplete="off"
                                  disabled={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.disabled || false
                                  }
                                  showCalendarIcon={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.showCalendarIcon
                                  }
                                />
                              )}

                              {dataObject[index + 1].compType === "Text" && (
                                <input
                                  type="text"
                                  id={dataObject[index + 1].compDesc}
                                  class="form-control form-control-sm"
                                  name={dataObject[index + 1].compDesc}
                                  value={
                                    dataObject[index + 1].compDesc ===
                                    "assignedStatus"
                                      ? "Non Billable"
                                      : formData[dataObject[index + 1].compDesc]
                                  }
                                  placeholder={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.placeholder
                                  }
                                  onChange={(e) => {
                                    dataConfig[
                                      dataObject[index + 1].compDesc
                                    ]?.onChangeHandler(e.target.value);
                                  }}
                                  disabled={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.disabled
                                  }
                                />
                              )}

                              {dataObject[index + 1].compType ===
                                "TextArea" && (
                                <textarea
                                  className={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.className
                                  }
                                  placeholder={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.placeholder
                                  }
                                  id={dataObject[index + 1].compDesc}
                                  name={dataObject[index + 1].compDesc}
                                  value={
                                    formData[dataObject[index + 1].compDesc]
                                  }
                                  onChange={(e) => {
                                    dataConfig[
                                      dataObject[index + 1].compDesc
                                    ].onChangeHandler(e.target.value);
                                  }}
                                />
                              )}

                              {dataObject[index + 1].compType ===
                                "MultiSelectDropDown" && (
                                <MultiSelectDropDown
                                  className={`${
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.error
                                      ? "error-border-multi-select"
                                      : ""
                                  } multi-select rmsc`}
                                  id={dataObject[index + 1].compDesc}
                                  name={dataObject[index + 1].compDesc}
                                  options={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.options
                                  }
                                  updateSelection={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.updateSelection
                                  }
                                  selectedValues={
                                    formData[dataObject[index + 1].compDesc] ||
                                    []
                                  }
                                  hasSelectAll={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.hasSelectAll
                                  }
                                  disableSearch={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.disableSearch
                                  }
                                  disabled={
                                    dataConfig[dataObject[index + 1].compDesc]
                                      ?.disabled
                                  }
                                />
                              )}
                            </Col>
                          </Row>
                        </Col>
                      ) : (
                        ""
                      )}
                    </Row>
                  )
              )}
              <Row className="mb-1" style={{ textAlign: "right" }}>
                <div>
                  <button class="compoffApplyButton">
                    {buttonType}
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

export default CommonDynamicComp;
