import React, { Component } from "react";
import { appLables } from "../../LabelConfig";

class Footer extends Component {
  render() {
    return (
      <div className="footer">
        <div
          className="footer-content text-center"
        >
          <span className="text-white">
            {appLables.footer.message.footerMesaage}
          </span>
        </div>
      </div>
    );
  }
}

export default Footer;
