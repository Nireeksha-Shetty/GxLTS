import React from "react";
import { MultiSelect } from "react-multi-select-component";

const MultiSelectDropDown = (props) => {
  const handleCheckboxSelection = (selection) => {
    props.updateSelection(selection);
  };

  return (
    <MultiSelect
      className={props.className}
      options={props.options}
      value={props.selectedValues}
      onChange={handleCheckboxSelection}
      disableSearch={props.disableSearch}
      hasSelectAll={props.hasSelectAll}
      overrideStrings={props.overrideStrings}
    />
  );
};

export default MultiSelectDropDown;
