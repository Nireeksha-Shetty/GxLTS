import React from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { Button } from "react-bootstrap";
const staticLabels = window.appLabels;

class AgGrid extends React.Component {
  constructor(props) {
    super(props);
    this.gridRef = React.createRef();
    this.state = {
      pageSize: props.pageSize ? props.pageSize : 5,
      height: props.height,
      headerHeight: 38,
      rowHeight: 34,
      pageSizeOptions: [5, 10, 15, 25, 50, 100],
    };
  }

  componentDidMount() {
    if (typeof undefined == typeof this.props.height) {
      this.setState({ height: this.getGridHeight() });
    }
  }

  componentWillReceiveProps(props) {
    if (props && props.pageSize) {
      this.setState({ pageSize: props.pageSize });
    } else {
      if (this.state.height) {
        let pageSize = parseInt(
          (this.state.height - this.state.headerHeight) / this.state.rowHeight
        );
        this.setCalculatedPageSize(pageSize);
      }
    }
    if (props && props.height) {
      this.setState({ height: props.height });
    }
  }

  nullFormatter = (params) => {
    if (params.value === "null" || null === params.value) {
      return "NA";
    }
    return params.value;
  };

  onGridReady = (params) => {
    this.gridApi = params.api;
    this.gridColumnApi = params.columnApi;
  };

  onFilterTextBoxChanged = (e) => {
    this.gridApi.setQuickFilter(e.target.value);
  };

  // onSelectionChanged = (e) => {
  //   let selectedRecords = this.gridApi.getSelectedNodes();
  //   let selectedRows = [];
  //   for (let i = 0; i < selectedRecords.length; i++) {
  //     selectedRows.push(selectedRecords[i].data);
  //   }
  //   this.props.getSelectedRows(selectedRows);
  // };
  onSelectionChanged = (event) => {
    const selectedNodes = this.gridApi.getSelectedNodes();
    const selectedRows = selectedNodes.map(node => node.data);
  
    this.props.getSelectedRows(selectedRows);
    const pageSizeDropdown = document.getElementById("page-size");
    if (pageSizeDropdown && pageSizeDropdown.value != this.state.pageSize.toString()) {
      pageSizeDropdown.value = this.state.pageSize;
    }
  };

  // onPageSizeChanged = (e) => {
  //   const currentSelectedRows = this.gridApi.getSelectedNodes().map(node => node.data);
  //   const currentPage = this.gridApi.paginatonGetCurrentPage();
  //   this.gridApi.paginationSetPageSize(Number(e.target.value));
  //   this.setState({ pageSize: e.target.value });
  //   setTimeout(() => {
  //     this.gridApi.paginationGoToPage(currentPage);
  //     this.gridApi.deselectAll();
  //     currentSelectedRows.forEach(row => this.gridApi.forEachNode(node => {
  //       if (node.data === row) node.setSelected(true);
  //     }));
  //   });
  // };
  // onPageSizeChanged = (event) => {
  //   const newSize = Number(event.target.value);
  //   const currentPage = this.gridApi.paginationGetCurrentPage();
    
  //   this.gridApi.paginationSetPageSize(newSize);
  
  //   // Restore selected rows and page
  //   setTimeout(() => {
  //     this.gridApi.paginationGoToPage(currentPage);
  //   });
  // };
  onPageSizeChanged = (event) => {
    const newSize = Number(event.target.value);
    const currentPage = this.gridApi.paginationGetCurrentPage();
  
    this.gridApi.paginationSetPageSize(newSize);
  
    // Defer the actual update to allow state to be set first
    setTimeout(() => {
      this.gridApi.paginationGoToPage(currentPage);
      const pageSizeDropdown = document.getElementById("page-size");
    if (pageSizeDropdown) {
      pageSizeDropdown.value = newSize;
    }
    });
  
    // Manually update the displayed value
    
  };

  setCalculatedPageSize = (pageSize) => {
    this.gridApi && this.gridApi.paginationSetPageSize(pageSize);
    let pageSizeOptions = [...this.state.pageSizeOptions];
    if (!pageSizeOptions.includes(pageSize)) pageSizeOptions.push(pageSize);
    pageSizeOptions.sort((a, b) => a - b);
    this.setState({ pageSize: pageSize, pageSizeOptions: pageSizeOptions });
  };

  getGridHeight = () => {
    let page = document.getElementsByClassName("page-content");
    let pageHeight = page && page.length > 0 ? page[0].clientHeight : 0;
    let cards = document.getElementsByClassName("card");
    let staticHeight = 0;
    let defaultGridHeight = 0;
    let gridHeight = pageHeight;
    let gridHeadersHeight = this.state.headerHeight;
    let additionalSpacesInPage = 8;

    switch (cards.length) {
      case 1:
        staticHeight = cards[0].clientHeight;
        defaultGridHeight =
          cards[0].querySelectorAll(".aggrid-wrap").length > 0
            ? cards[0].querySelectorAll(".aggrid-wrap")[0].clientHeight
            : 0;
        gridHeight = pageHeight - (staticHeight - defaultGridHeight);
        break;
      case 2:
        staticHeight = cards[0].clientHeight + cards[1].clientHeight;
        defaultGridHeight =
          cards[1].querySelectorAll(".aggrid-wrap").length > 0
            ? cards[1].querySelectorAll(".aggrid-wrap")[0].clientHeight
            : 0;
        gridHeight = pageHeight - (staticHeight - defaultGridHeight);
        break;
    }

    if (typeof undefined == typeof this.props.pagination) {
      gridHeight += 24;
    }
    return gridHeight - gridHeadersHeight - additionalSpacesInPage;
  };

  render() {
    const gridStyle = { height: "100%", width: "100%" };
    return (
      <div className="aggrid-wrap">
        <div
          className={"w-100 text-end grid-obj"}
          style={{ clear: "both", textAlign: "right" }}
        >
          {this.props.showPageSize ? (
            <div className="position-absolute">
              <label style={{ marginLeft: "6px" }}> Page Size : </label>
              <select
                onChange={this.onPageSizeChanged}
                id="page-size"
                value={this.state.pageSize}
              >
                {this.state.pageSizeOptions.map((pageSizeOption) => (
                  <option value={pageSizeOption}>{pageSizeOption}</option>
                ))}
              </select>
            </div>
          ) : null}
          {this.props.showSearch ? (
            <>
              <label> Search : </label>
              <input type="search" onChange={this.onFilterTextBoxChanged} />
            </>
          ) : null}
          {this.props.showExport ? (
            <Button
              className="mx-2 export"
              size="xs"
              onClick={this.props.handleExport}
            >
              <i className="ace-icon fa fa-share"></i>
              {staticLabels.generic.buttons.export}
            </Button>
          ) : null}
        </div>
        <div
          style={{
            height:
              this.state.height != undefined ? this.state.height : "400px",
            width: this.state.width != undefined ? this.state.width : "100%",
          }}
        >
          <div style={gridStyle} className="ag-theme-alpine">
            <AgGridReact
              ref={this.gridRef}
              headerHeight={this.state.headerHeight}
              rowHeight={this.state.rowHeight}
              getRowHeight={this.props.getRowHeight}
              defaultColDef={{
                ...this.props.defaultColDef,
                cellStyle: { wordBreak: "break-word" },
              }}
              pagination={this.props.pagination}
              rowData={this.props.rows}
              columnDefs={this.props.columns}
              onGridReady={this.onGridReady}
              rowSelection={"multiple"}
              // onSelectionChanged={this.props.getSelectedRows}
              onSelectionChanged={this.onSelectionChanged}
              onPaginationChanged={this.props.onPaginationChanged}
              paginationPageSize={this.state.pageSize}
              suppressRowClickSelection={true}
              rowClassRules={this.props.rowClassRules}
              getRowStyle={this.props.getRowStyle}
              onRowClicked ={this.props.onRowClicked}
            ></AgGridReact>
          </div>
        </div>
      </div>
    );
  }
}

export default AgGrid;
