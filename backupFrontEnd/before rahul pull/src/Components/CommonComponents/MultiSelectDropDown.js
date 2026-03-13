import React from "react";
import { MultiSelect } from "react-multi-select-component";

const MultiSelectDropDown = (props) => {
  const handleCheckboxSelection = (selection) => {
    props.updateSelection(selection);
  };

  const selectedValuesCount = props.selectedValues.length;
  const totalOptionsCount = props.options.length;

  const overrideStrings = {
    selectAll: selectedValuesCount === totalOptionsCount
      ? `All items are selected`
      : "Select All",
    allItemsAreSelected: selectedValuesCount === totalOptionsCount
      ? props.selectedValues.map((item) => item.label).join(", ")
      : "All items are selected",
    search: "Search",
  };

  return (
    <MultiSelect
      className={props.className}
      options={props.options}
      value={props.selectedValues}
      onChange={handleCheckboxSelection}
      disableSearch={props.disableSearch}
      hasSelectAll={props.hasSelectAll}
      overrideStrings={overrideStrings}
      disabled={props.disabled}
    />
  );
};

export default MultiSelectDropDown;
