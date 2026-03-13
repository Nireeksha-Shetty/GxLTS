import React, { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";
import axios from "axios";
import END_POINT from "../../END_POINT";
import AgGrid from "../AgGrid/AgGrid";
import "../../../src/assets/css/custom-styles.css";
import { appLables } from "../../LabelConfig";

function SwipeDetails({ show }) {
  const [swipeDetails, setSwipeDetails] = useState([]);
  const columnDefs = [
    {
      headerName: appLables.generic.labels.empCode,
      field: "empCode",
    },
    {
      headerName: appLables.swipeDetails.tableHeader.swipeDate,
      field: "swipeDate",
    },
    {
      headerName: appLables.swipeDetails.tableHeader.swipeIn,
      field: "swipeIn",
    },
    {
      headerName: appLables.swipeDetails.tableHeader.swipeOut,
      field: "swipeOut",
    },
    {
      headerName: appLables.swipeDetails.tableHeader.inTimeHours,
      field: "inTimeHours",
    },
  ];

  useEffect(() => {
    // Simulated data for demonstration purposes
    const swipeDetails = [
      {
        empCode: "3988",
        swipeDate: "2023-09-12",
        swipeIn: "2023-09-12",
        swipeOut: "2023-09-12",
        inTimeHours: "7 Hrs 52 Mns",
      },
    ];
    setSwipeDetails(swipeDetails);
  }, []);
  const handleClose = () => {
    show(false);
  };
  console.log(show, 47);
  return (
    <Modal
      show={show}
      onHide={handleClose}
      style={{ width: "93%" }}
      className="custom-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>{appLables.swipeDetails.headings.swipeDetails}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <AgGrid
          height={window.innerHeight - 235}
          rows={swipeDetails}
          columns={columnDefs}
          defaultColDef={{
            //   filter: true,
            sortable: true,
            cellStyle: { wordBreak: "break-word" },
            resizable: true,
            flex: 1,
            minWidth: 100,
            //   wrapText: true,
          }}
        />
      </Modal.Body>
    </Modal>
  );
}

export default SwipeDetails;
