import React from "react";
import { Dropdown } from "semantic-ui-react";
import "semantic-ui-css/semantic.min.css";

function SearchableDropDown(props) {
  return (
    <Dropdown
      // id="semantic"
      className="semantic"
      id={props.id}
      clearable={
        typeof props.clearable != typeof undefined ? props.clearable : true
      }
      options={typeof props.options == typeof undefined ? [] : props.options}
      selection={
        typeof props.selection != typeof undefined ? props.selection : true
      }
      placeholder="Select"
      search
      multiple={props.multiple ? props.multiple : false}
      onChange={props.onChange}
      value={props.value}
      disabled={props.disabled}
    />
  );
}

export default SearchableDropDown;
