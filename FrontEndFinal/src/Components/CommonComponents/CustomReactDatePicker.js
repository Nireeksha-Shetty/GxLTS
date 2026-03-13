import React, { useState, useEffect } from "react";
import ReactDatePicker from "react-datepicker";
import { FaCalendarAlt } from "react-icons/fa";
import "react-datepicker/dist/react-datepicker.css";

function CustomReactDatePicker({
  id,
  selected,
  onChange,
  filterDate,
  isClearable,
  showCalendarIcon,
  disabled,
  minDate
}) {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  const toggleDatePicker = () => {
    if (!disabled) {
      setIsDatePickerOpen(!isDatePickerOpen);
    }
  };

  useEffect(() => {
    if (selected !== "") {
      setIsDatePickerOpen(false);
    }
  }, [selected]);

  return (
    <ReactDatePicker
      id={id}
      selected={selected}
      onChange={onChange}
      filterDate={filterDate}
      className={`custom-datepicker ${disabled ? "disabled" : ""}`}
      isClearable={!disabled && isClearable} 
      autoComplete="off"
      open={isDatePickerOpen}
      onClickOutside={toggleDatePicker}
      disabled={disabled}
      minDate={minDate}
      customInput={
        <div>
          <input
            className={`form-control calendar-icon-div ${disabled ? "disabled" : ""}`}
            placeholder={
              selected ? selected.toLocaleDateString("en-GB") : "dd/mm/yyyy"
            }
            onClick={toggleDatePicker}
            readOnly
            disabled={disabled}
          />
          {showCalendarIcon && (
            <FaCalendarAlt
              className={`calendar-icon ${disabled ? "disabled" : ""}`}
              onClick={toggleDatePicker}
            />
          )}
        </div>
      }
    />
  );
}

export default CustomReactDatePicker;
