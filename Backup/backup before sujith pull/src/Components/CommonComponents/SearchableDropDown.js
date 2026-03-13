import React from "react";
import { Dropdown } from "semantic-ui-react";
import "semantic-ui-css/semantic.min.css";

function SearchableDropDown(props) {

  const optionsWithSelect = [
    { key: "select", value: "select", text: "Select" },
    ...(props.options || []),
  ];

  const handleSelectChange = (e, { value }) => {
    console.log(value)
    if (value === "select") {
      props.onChange(e, { name: props.name, value: null });
    } else {
      props.onChange(e, { name: props.name, value, options: props.options });
    }
  };

  const isClearable = props.value && props.value.length > 0;

  return (
    <Dropdown
      id={props.id}
      className="semantic"
      clearable={isClearable}
      options={optionsWithSelect}
      selection={
        typeof props.selection != typeof undefined ? props.selection : true
      }
      placeholder="Select"
      search
      multiple={props.multiple ? props.multiple : false}
      onChange={handleSelectChange}
      value={props.value}
      disabled={props.disabled}
    />
  );
}

export default SearchableDropDown;
