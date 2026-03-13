import { appLables } from "../.././LabelConfig";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const staticLabels = window.appLabels;
const NotifyUser = (type, message, time) => {
  const options = {
    autoClose: typeof undefined == time ? 5000 : time,
  };

  switch (type) {
    case appLables.generic.labels.info:
      toast.info(message, options);
      break;
    case appLables.generic.labels.success:
      toast.success(message, options);
      break;
    case appLables.generic.labels.warn:
      toast.warn(message, options);
      break;
    case appLables.generic.labels.error:
      toast.error(message, options);
      break;
    default:
      toast.error(message, options);
  }
};

export default NotifyUser;
