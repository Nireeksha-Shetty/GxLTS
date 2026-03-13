import React, { useEffect } from 'react'
import { Card } from 'react-bootstrap';
import AgGrid from '../AgGrid/AgGrid';
import axios from 'axios';
import END_POINT from '../../END_POINT';

const Home = ()=>{

  // useEffect(() => {
  //   const fetchUserDetails = async () => {
  //     //   setIsLoading(true);
  //     await axios
  //       .get(`${END_POINT.URL}/menu/getAllMenuDetails`)
  //       .then((response) => {
  //         console.log(response.data)
  //       });
  //     //   setIsLoading(false);

  //   };
  //   fetchUserDetails();
  // }, []);

    const columnDefs = [
        { headerName: "Leave Type", field: "leaveType" },
        { headerName: "Leave Allocated", field: "leaveAllocated" },
        { headerName: "Leave Balance", field: "leaveBalance" },
      ];

      const rowData = [
        {
            leaveType: "Earned Leave",
            leaveAllocated: 14,
            leaveBalance: 14,
        },
        {
            leaveType: "Medical Leave",
            leaveAllocated: 6,
            leaveBalance: 6,
        },
        {
            leaveType: "Casual Leave",
            leaveAllocated: 6,
            leaveBalance: 6,
        },
      ];

    return (
        <div>
            <section class="Banner">
            <h1>Hi, Sonu Gupta</h1>
            <p>Welcome to LTS</p>
        </section>
        <Card className="mt-3 me-2 mb-2">
        <Card.Header  className="cardHeader">
        <div className="cardHeading">Leave Balance</div>
        </Card.Header>
        <Card.Body >
          <AgGrid
            height={window.innerHeight - 305}
            rows={rowData}
            columns={columnDefs}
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
    )

    
}
export default Home;
