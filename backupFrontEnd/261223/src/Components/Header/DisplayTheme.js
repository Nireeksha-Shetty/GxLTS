import React, { useEffect, useState } from "react";
import { Modal, Form, Button } from "react-bootstrap";
import END_POINT from "../../END_POINT";
import { apiPost, apiPut } from "../Util/Api";
import { appLables } from "../../LabelConfig";

function DisplayTheme({show, displayTheme, setDisplayTheme  }) {
  const [mode, setMode] = useState(displayTheme);

  const setDisplayMode = async (displaymode) => {
    try {
      const response = await apiPut(
        `${END_POINT.ltsUserURL}/api/user/update-display-theme/${localStorage.getItem("empCode")}`,
        {
          displayThemeEnum: displaymode,
        }
      );
      console.log(response)
      if (response.statusCode === 200) {
        setDisplayTheme(displaymode);
        localStorage.setItem("displayTheme",displaymode)
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleApplyClick = () => {
    setDisplayMode(mode);
    show(false);
  };

  const handleClose = () => {
    show(false);
  };
  console.log("display theme",mode)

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
