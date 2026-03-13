import React, { useEffect, useRef, useState } from "react";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { Card, Col, Form, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import NotifyUser from "../Notification/NotifyUser";
import { appLables } from "../../LabelConfig";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import Spinner from "../Spinner/Spinner";

export default function AssignDelegate() {
  const [isLoading, setIsLoading] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [delegateName, setDelegateName] = useState("");
  const [delegateList, setDelegateList] = useState([]);
  const [selectedDelegate, setSelectedDelegate] = useState([]);
  const [isDelegateLoad, setIsDelegateLoad] = useState(false);
  const [allDelegateOfManagerList, setAllDelegateOfManagerList] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isDelegateEdit, setIsDelegateEdit] = useState(false);
  const [id, setId] = useState("")
  const gridRef = useRef();

  const { handleSubmit } = useForm({});

  const columnDefs = [
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate",
      defaultSort: "desc",
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate",
    },
    {
      headerName: "Delegate Name",
      field: "delegateName",
    },
    {
      headerName: "Status",
      field: "delegationStatus",
    },
    {
      headerName: "Action",
      cellRenderer: (rowData) => {
        
        if (rowData.data.status === 0) {
          return (
            <div>
              <i
                class="fa fa-pencil"
                aria-hidden="true"
                onClick={(e) => {
                  setExistingDataForEdit(e,rowData);
                }}
              ></i>
              &emsp;
              <i
                class="fa fa-trash"
                aria-hidden="true"
                onClick={(e) => {
                  removeDelegate(rowData.data.id);
                }}
              ></i>
            </div>
          );
        }
      },
    },
  ];

  useEffect(() => {
    const getAllDelegateName = async () => {
      await axios
        .get(
          `${END_POINT.ltsUserURL}/user/getEmployeesUnderManagerByUserName/rkumar@gmail.com`
        )
        .then((response) => {
          console.log(response.data, 82);
          setDelegateList(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllDelegateName();
  }, []);

  const getDelegateNameList = () => {
    let optionsSource = [];
    delegateList.map((delegate) =>
      optionsSource.push({
        key: delegate.id,
        value: delegate.firstName + " " + delegate.lastName,
        text: delegate.firstName + " " + delegate.lastName,
      })
    );
    return optionsSource;
  };

  const delegateNameHandler = (e, data) => {
    console.log(data,101)
    if (data.value) {
      setDelegateName(data.value);
      console.log(data.options,104)
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedDelegate(item);
        }
      });
    } else {
      setDelegateName("");
    }
  };

  const selectDelegateNameData = (e, result) => {
    console.log(result,118);
    const data = {
      value: result,
      options: getDelegateNameList(),
    };
    delegateNameHandler(e, data);
    return data;
  };

  const handleAddDelegate = async () => {
    if (validateForm()) {
      const data = {
        approverId: 2,
        delegateId: selectedDelegate.key,
        fromDate: fromDate,
        toDate: toDate,
      };
      console.log(data);
      await axios
        .post(`${END_POINT.ltsDelegateURL}/delegate/add-delegate`, data)
        .then((response) => {
          console.log(response.data);
          if (response.data.message === "Delegate added successfully") {
            NotifyUser(appLables.generic.labels.success, response.data.message);
          }
          setIsDelegateLoad(!isDelegateLoad);
          resetForm();
        })
        .catch((error) => console.log(error));
    }
  };

  const resetForm = () => {
    setDelegateName("");
    setFromDate("");
    setToDate("");
  };

  const getToday = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // Adding 1 because months are zero-indexed
    const day = date.getDate();
    const today = `${year}-${month}-${day}`;
    return today;
  };

  const validateForm = () => {
    let isValid = true;
    if (delegateName === " " || fromDate === "" || toDate === "") {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
    }
    return isValid;
  };

  useEffect(() => {
    const getAllDelegateForManager = async () => {
      await axios
        .get(
          `${END_POINT.ltsDelegateURL}/delegate/get-all-delegates-by-approver-id/2`
        )
        .then((response) => {
          setAllDelegateOfManagerList(response.data.data.reverse());
        })
        .catch((error) => console.log(error));
    };
    getAllDelegateForManager();
  }, [isDelegateLoad]);

  
  const setExistingDataForEdit=(e,rowData)=>{
    console.log(rowData.data,193)
    setFromDate(rowData.data.fromDate);
    setToDate(rowData.data.toDate);
    console.log(rowData.data.delegateName,210)
    selectDelegateNameData(e,rowData.data.delegateName);
    setId(rowData.data.id);
    setIsDelegateEdit(true);
  }

  const editDelegate = async () => {
    console.log(selectedDelegate.key,219)
    const data = {
      id: id,
      approverId: 2,
      delegateId: selectedDelegate.key,
      fromDate: fromDate,
      toDate: toDate,
    };
    await axios
      .put(`${END_POINT.ltsDelegateURL}/delegate/update-delegate`, data)
      .then((response) => {
        console.log(response.data);
        if (response.data.message === "Delegate updated successfully") {
          NotifyUser(appLables.generic.labels.success, response.data.message);
        }
        resetForm();
        setIsDelegateLoad(!isDelegateLoad);
        setIsDelegateEdit(false);
      })
      .catch((error) => console.log(error));
  };

  const removeDelegate = async (id) => {
    await axios
      .post(`${END_POINT.ltsDelegateURL}/delegate/remove-delegate-by-id/${id}`)
      .then((response) => {
        console.log(response.data);
        if (response.data.message === "Delegate removed successfully") {
          NotifyUser(appLables.generic.labels.success, response.data.message);
        }
        resetForm();
        setIsDelegateLoad(!isDelegateLoad);
      })
      .catch((error) => console.log(error));
  };


  const handleSelectedRows = (selectedRows) => {
    console.log(selectedRows, 194);
    setSelectedRows(selectedRows);
  };

  return (
    <div>
      <Card className="me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">Assign Delegates</div>
        </Card.Header>
        <Card.Body>
          <Card.Text className="px-2">
            <Form>
              <Row className="mb-4">
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.generic.labels.fromDate}
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="date"
                        id="fromDate"
                        class="form-control form-control-sm"
                        name="fromDate"
                        value={fromDate}
                        onChange={(e) => {
                          setFromDate(e.target.value);
                        }}
                        min={getToday()}
                      />
                    </Col>
                  </Row>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        {appLables.generic.labels.toDate}
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <input
                        type="date"
                        id="toDate"
                        class="form-control form-control-sm"
                        placeholder="Enter to date"
                        name="toDate"
                        value={toDate}
                        onChange={(e) => {
                          setToDate(e.target.value);
                        }}
                        min={fromDate}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Row>
                    <Col md={5}>
                      <label>
                        Delegate Name:
                        <span className="classification_star">*</span>
                      </label>
                    </Col>
                    <Col md={6}>
                      <SearchableDropDown
                        name="delegateName"
                        value={delegateName}
                        options={getDelegateNameList()}
                        onChange={delegateNameHandler}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
              <Row className="mb-1" style={{ textAlign: "right" }}>
                <div>
                {!isDelegateEdit && 
                  <button
                    class="compoffApplyButton"
                    type="button"
                    onClick={() => {
                      handleAddDelegate();
                    }}
                  >
                    Save
                  </button>
                }{
                  isDelegateEdit && 
                  <button
                    class="compoffApplyButton"
                    type="button"
                    onClick={() => {
                      editDelegate();
                    }}
                  >
                    Update
                  </button>
                }
                  &emsp;
                  <button
                    class="compoffApplyButton"
                    type="button"
                    onClick={() => {
                      resetForm();
                    }}
                  >
                    {appLables.generic.buttons.reset}
                  </button>
                </div>
              </Row>
              <hr />
              <div className="applyLeaveTable">
                <Card className="mt-3 me-2 mb-2">
                  <Card.Header className="cardHeader">
                    <div className="cardHeading">Delegate List</div>
                  </Card.Header>
                  <Card.Body>
                    <AgGrid
                      ref={gridRef}
                      height={window.innerHeight - 370}
                      rows={allDelegateOfManagerList}
                      columns={columnDefs}
                      rowHeight={35}
                      headerHeight={40}
                      // pagination={true}
                      // pageSize={5}
                      // showPageSize={true}
                      // showSearch={true}
                      defaultColDef={{
                        filter: true,
                        sortable: true,
                        cellStyle: { wordBreak: "break-word" },
                        resizable: true,
                        flex: 1,
                        minWidth: 100,
                        wrapText: true,
                      }}
                      rowSelection="single"
                      getSelectedRows={handleSelectedRows}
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
