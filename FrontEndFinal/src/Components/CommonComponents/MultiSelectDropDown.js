import React, { useState, useRef, useEffect } from "react";
import { MultiSelect } from "react-multi-select-component";

const MultiSelectDropDown = (props) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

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

  const handleClick = () => {
      setIsOpen(!isOpen);
  };

  const handleDocumentClick = (e) => {
    if (containerRef.current && !containerRef.current.contains(e.target)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleDocumentClick);

    return () => {
      document.removeEventListener("click", handleDocumentClick);
    };
  }, []);


  return (
    <div ref={containerRef} onClick={handleClick} tabIndex={0}>
      <MultiSelect
        className={props.className}
        options={props.options}
        value={props.selectedValues}
        onChange={handleCheckboxSelection}
        disableSearch={props.disableSearch}
        hasSelectAll={props.hasSelectAll}
        overrideStrings={overrideStrings}
        disabled={props.disabled}
        isOpen={isOpen}
      />
    </div>
  );
};

export default MultiSelectDropDown;
