import React, { useEffect, useState } from "react";
import { Card, Row, Modal,ModalHeader,ModalBody } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import { appLables } from "../../LabelConfig";
import END_POINT from "../../END_POINT";
import axios from "axios";
import NotifyUser from "../Notification/NotifyUser";
import { apiGet, apiPost } from "../Util/Api";
import Spinner from "../Spinner/Spinner";

function CancelWFH() {
  const [selectedRows, setSelectedRows] = useState([]);
  const [wfhList, setWfhList] = useState([]);
  const [load, setLoad] = useState(false);
  const [rowData, setRowData] = useState([]);
  const [isLoad, setIsLoad] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [workAccomplishedDetails, setWorkAccomplishedDetails] = useState("");
  const [workAccomplishedModal, setWorkAccomplishedModal] = useState(false);
  const [reasonDetails, setReasonDetails] = useState("");
  const [reasonModal, setReasonModal] = useState(false);

  const CustomCommentsRenderer = (params) => {
    const [originalComment, setOriginalComment] = useState(
      params.data.userComment
    );
    if (params.node.selected) {
      return (
        <input
          id={`userComment_${params.data.id}`}
          type="text"
          value={params.data.userComment || ""}
          autoComplete="off"
          onChange={(e) => {
            params.data.userComment = e.target.value;
            params.api.refreshCells({ rowNodes: [params.node], force: true });
            const element = document.getElementById(
              `userComment_${params.data.id}`
            );
            // element.classList.remove("error-border");
          }}
        />
      );
    } else {
      params.data.userComment = originalComment;
      return params.data.userComment || "";
    }
  };

  const columnDefs = [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      headerName: "",
    },
    {
      headerName: appLables.generic.labels.fromDate,
      field: "fromDate"
    },
    {
      headerName: appLables.generic.labels.toDate,
      field: "toDate"
    },
   /*  {
      headerName: appLables.cancelWFH.tableHeader.reasonForWFH,
      field: "reason",
    },
    {
      headerName: appLables.cancelWFH.tableHeader.workAccomplished,
      field: "workAccomplished",
    }, */
    {
      headerName: appLables.cancelWFH.tableHeader.reasonForWFH,
      cellRenderer: (params) => {
        const wfhReason = params.data.reason;

        const reason =
        wfhReason && wfhReason.length > 15
            ? `${wfhReason.substring(0, 15)}...`
            : wfhReason;

        const wfhReasonModal = () => {
          if (wfhReason && wfhReason.length > 15) {
            setReasonDetails(wfhReason);
            setReasonModal(true);
          } else {
            console.log("No modal needed. Displaying full text:", wfhReason);
          }
        };

        const handleClick = () => {
          wfhReasonModal();
        };

        return (
          <div>
            <div onClick={handleClick} style={{ cursor: "pointer" }}>
              {reason}
            </div>
          </div>
        );
      },
    },
    {
      headerName: appLables.cancelWFH.tableHeader.workAccomplished,
      cellRenderer: (params) => {
        const work = params.data.workAccomplished;

        const workAccomplished =
          work && work.length > 15
            ? `${work.substring(0, 15)}...`
            : work;

        const workAccomplishedModal = () => {
          if (work && work.length > 15) {
            setWorkAccomplishedDetails(work);
            setWorkAccomplishedModal(true);
          } else {
            console.log("No modal needed. Displaying full text:", work);
          }
        };

        const handleClick = () => {
          workAccomplishedModal();
        };

        return (
          <div>
            <div onClick={handleClick} style={{ cursor: "pointer" }}>
              {workAccomplished}
            </div>
          </div>
        );
      },
    },
    {
      headerName: appLables.generic.labels.status,
      field: "wfhStatus",
    },
    // {
    //   headerName: appLables.cancelWFH.tableHeader.approvalManager,
    //   field: "approverName",
    // },
    // {
    //   headerName: appLables.cancelWFH.tableHeader.managerComments,
    //   field: "managerComments",
    // },
    {
      headerName: appLables.cancelLeaves.tableHeader.userComment,
      field: "userComment",
      cellRenderer: CustomCommentsRenderer,
    },
  ];

  const handleSelectedRows = (selectedRows) => {
    console.log("Selected Rows:", selectedRows);
    setSelectedRows(selectedRows);
  };

  useEffect(() => {
    const getAllWFHRequests = async () => {
      try {
        const response = await apiGet(
          `${
            END_POINT.ltsWFHURL
          }/work-from-home/get-work-from-home-cancel-history/${localStorage.getItem(
            "empCode"
          )}`
        );
        const data = await response;
        setRowData(data.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    getAllWFHRequests();
  }, []);

  const cancelRequestForm = async () => {
    setIsLoading(true);
    try {
      if (selectedRows.length === 0) {
        NotifyUser(
          appLables.generic.labels.error,
          "Please select at least one row to cancel WFH."
        );
        setIsLoading(false);
        return;
      }
      const commentsToStore = selectedRows.map((row) => ({
        id: row.id,
        userComment: row.userComment,
      }));
      const errorsByRow = commentsToStore.reduce((errors, comment) => {
        if (!comment.userComment) {
          errors[comment.id] = true;
        }
        return errors;
      }, {});

      if (Object.keys(errorsByRow).length > 0) {
        console.log("inside notfication if");
        NotifyUser(
          appLables.generic.labels.error,
          "Please enter comments for all selected rows."
        );
        // setError(true);
        // console.log(selectedRows, 155);
        // selectedRows.forEach((row) => {
        //   const element = document.getElementById(`userComment_${row.id}`);
        //   console.log(element, 161);
        //   console.log(row.id, 58);
        //   if (element && errorsByRow[row.id]) {
        //     element.classList.add("error-border");
        //   } else if (element) {
        //     element.classList.remove("error-border");
        //   }
        // });
      } else {
        const response = await axios.post(
          `${
            END_POINT.ltsWFHURL
          }/work-from-home/cancel-work-from-home/${localStorage.getItem(
            "empCode"
          )}`,
          commentsToStore
        );
        if (
          response.data.message === "Work from home(s) cancelled successfully"
        ) {
          setRowData((prevData) => 
          prevData.filter((row) => !selectedRows.some((selectedRow) => selectedRow.id === row.id)));
          console.log(commentsToStore, "store");
          NotifyUser(appLables.generic.labels.success, response.data.message);
          // const updatedResponse = await apiGet(
          //   `${
          //     END_POINT.ltsWFHURL
          //   }/work-from-home/get-work-from-home-cancel-history/${localStorage.getItem(
          //     "empCode"
          //   )}`
          // );
          // const updatedData = await updatedResponse.data;
          // setRowData(updatedData);
          setIsLoad(!isLoad);
        } else if (
          response.data.data[0].message === "Work from home cannot be cancelled"
        ) {
          NotifyUser(appLables.generic.labels.warn, response.data.data.message);
        } else {
          NotifyUser(
            appLables.generic.labels.error,
            response.data.data.message
          );
        }
      }
    } catch (error) {
      NotifyUser(appLables.generic.labels.error, error);
      console.error("Cancel Request Error:", error);
    } finally {
    setIsLoading(false);
    }
  };

  return (
    <div>
      <Card className="mt-3 me-2 mb-2">
        <Card.Header className=" cardHeader">
          <div className="cardHeading">
            {appLables.cancelWFH.headings.cancelWFH}
          </div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 364}
            rows={rowData}
            columns={columnDefs}
            rowHeight={35}
            headerHeight={40}
            pagination={true}
            pageSize={5}
            showPageSize={true}
            showSearch={true}
            frameworkComponents={{ CustomCommentsRenderer }}
            defaultColDef={{
              filter: true,
              sortable: true,
              cellStyle: { wordBreak: "break-word" },
              resizable: true,
              flex: 1,
              minWidth: 100,
              wrapText: true,
            }}
            rowSelection="multiple"
            getSelectedRows={handleSelectedRows}
          />
          <Row className="mb-0 mt-3" style={{ textAlign: "right" }}>
            <div className="registerCompOffButton"style={{marginLeft: "11px"}}>
              <button
                class="btn btn-primary btn-md "
                onClick={(e) => {
                  cancelRequestForm(e);
                }}
              >
                {appLables.cancelWFH.buttons.cancelWFH}
              </button>
              &emsp;
            </div>
          </Row>
        </Card.Body>
      </Card>
      <Modal
        show={workAccomplishedModal}
        onHide={() => {
          setWorkAccomplishedModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Work Accomplished</ModalHeader>
        <ModalBody style={{ height: "100px", overflowY: "auto" }}>
          <span>{workAccomplishedDetails}</span>
        </ModalBody>
      </Modal>
      <Modal
        show={reasonModal}
        onHide={() => {
          setReasonModal(false);
        }}
        centered
      >
        <ModalHeader closeButton>Reason For WFH</ModalHeader>
        <ModalBody style={{ height: "100px", overflowY: "auto" }}>
          <span>{reasonDetails}</span>
        </ModalBody>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
  );
}

export default CancelWFH;
