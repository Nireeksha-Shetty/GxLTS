import React, { useEffect } from "react";
import { Card } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import END_POINT from "../../END_POINT";
import { appLables } from "../../LabelConfig";
import { useState } from "react";
import Spinner from "../Spinner/Spinner";

const Home = () => {

  const [rowData, setRowData] = useState();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchUserDetails = async () => {
        setIsLoading(true);
      await axios
        .get(`${END_POINT.ltsUserURL}/user/getLeaveBalanceByUsername/sgupta@gmail.com`)
        .then((response) => {
          console.log(response.data)
          setRowData(response.data.data)
        });
        setIsLoading(false);

    };
    fetchUserDetails();
  }, []);

  const columnDefs = [
    {
      headerName: appLables.generic.labels.leaveType,
      field: "leaveType",
    },
    // {
    //   headerName: appLables.home.labels.leaveAllocated,
    //   field: "leaveAllocated",
    // },
    {
      headerName: appLables.home.labels.leaveBalance,
      field: "balance",
    },
  ];


  return (
    <div className='page-content-home'>
      <section class="Banner">
        <h1>Hi, Sonu Gupta</h1>
        <p>{appLables.home.message.welcomeMessage}</p>
      </section>
      <Card className="me-2 mb-2">
        <Card.Header className="cardHeader">
          <div className="cardHeading">{appLables.home.headings.leaveBalance}</div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 350}
            rows={rowData}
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
          />
        </Card.Body>
      </Card>
      <Spinner loading={isLoading} />
    </div>
  );
};
export default Home;
