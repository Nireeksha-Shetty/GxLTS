import React, { useState } from "react";
import ReactDatePicker from "react-datepicker";
import { FaCalendarAlt } from "react-icons/fa";
import "react-datepicker/dist/react-datepicker.css";
import { useEffect } from "react";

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
    setIsDatePickerOpen(!isDatePickerOpen);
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
      className="custom-datepicker"
      isClearable={isClearable}
      autoComplete="off"
      open={isDatePickerOpen}
      onClickOutside={toggleDatePicker}
      disabled={disabled}
      minDate={minDate}
      customInput={
        <div>
          <input
            className="form-control calendar-icon-div"
            placeholder={
              selected ? selected.toLocaleDateString("en-GB") : "dd/mm/yyyy"
            }
            onClick={toggleDatePicker}
            readOnly
          />
          {showCalendarIcon && (
            <FaCalendarAlt
              className="calendar-icon"
              onClick={toggleDatePicker}
            />
          )}
        </div>
      }
    />
  );
}

export default CustomReactDatePicker;
