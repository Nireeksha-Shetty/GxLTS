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

  // Range function
  const range = (start, end, step) => {
    const result = [];
    for (let i = start; i < end; i += step) {
      result.push(i);
    }
    return result;
  };

  // Get year from date
  const getYear = (date) => {
    return date.getFullYear();
  };

  // Get month from date
  const getMonth = (date) => {
    return date.getMonth();
  };

  const CustomHeader = ({
    date,
    changeYear,
    changeMonth,
    decreaseMonth,
    increaseMonth,
    prevMonthButtonDisabled,
    nextMonthButtonDisabled,
  }) => (
    <div
      style={{
        margin: 5,
        display: "flex",
        justifyContent: "center",
      }}
    >
       
      <select
        value={getYear(date)}
        onChange={({ target: { value } }) => changeYear(value)}
      >
        {range(1950, new Date().getFullYear() + 1, 1).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      
      <select
        value={["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][getMonth(date)]}
        onChange={({ target: { value } }) =>
          changeMonth(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].indexOf(value))
        }
        style={{width:'150%'}}
      >
        {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

    </div>
  );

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
      renderCustomHeader={CustomHeader}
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
