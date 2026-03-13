import React, { useEffect, useState } from "react";
import { Modal, Form, Button } from "react-bootstrap";
import END_POINT from "../../END_POINT";
import { apiPut } from "../Util/Api";
import axios from "axios";
import { appLables } from "../../LabelConfig";

function DisplayTheme({ show, displayTheme }) {
  const [mode, setMode] = useState(displayTheme);

  useEffect(() => {
    setMode(displayTheme);
  }, [displayTheme]);

  const setDisplayMode = async (displaymode) => {
    await axios
      .put(`${END_POINT.ltsUserURL}/displayMode/updateDisplayMode/sgupta@gmail.com`, {
        displayModeValue: displaymode,
      })
      .catch((error) => console.log(error));
  };

  const handleApplyClick = () => {
    setDisplayMode(mode);
    show(false);
    window.setTimeout(function () {
      window.location.reload();
    }, 200);
  };

  const handleClose = () => {
    show(false);
  };
  useEffect(() => {
    const body = document.body;

    if (displayTheme === "DARK") {
      body.classList.add("dark-mode");
      body.classList.remove("light-mode");
    } else if (displayTheme === "LIGHT") {
      body.classList.add("light-mode");
      body.classList.remove("dark-mode");
    } else if (displayTheme === "DEFAULT") {
      body.classList.remove("dark-mode");
      body.classList.remove("light-mode");
    }
  }, [displayTheme]);
  return (
    <Modal show={show} centered onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title>{appLables.displayTheme.headings.changeAppearance}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Check
            type="radio"
            name="displayMode"
            label="Default"
            id="flexRadioDefault1"
            value="DEFAULT"
            onChange={(e) => {
              setMode(e.target.value);
            }}
            checked={mode === "DEFAULT"}
          />
          <Form.Check
            type="radio"
            label="Dark"
            name="displayMode"
            id="flexRadioDark"
            value="DARK"
            onChange={(e) => {
              setMode(e.target.value);
            }}
            checked={mode === "DARK"}
          />
          <Form.Check
            type="radio"
            label="Light"
            name="displayMode"
            id="flexRadioLight"
            value="LIGHT"
            onChange={(e) => {
              console.log(e.target.value);
              setMode(e.target.value);
            }}
            checked={mode === "LIGHT"}
          />
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <button class="compoffResetButton" onClick={handleClose}>
          {appLables.displayTheme.buttons.close}
        </button>
        <button class="compoffApplyButton" onClick={handleApplyClick}>
          {appLables.generic.buttons.apply}
        </button>
      </Modal.Footer>
    </Modal>
  );
}

export default DisplayTheme;
