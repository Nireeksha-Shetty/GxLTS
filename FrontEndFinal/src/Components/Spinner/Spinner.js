import React from "react";

function Spinner(props) {
  const isLoading = props.loading !== undefined ? props.loading : true;
  if (!isLoading) return "";
  return <div className="custom-spinner"></div>;
}

export default Spinner;
