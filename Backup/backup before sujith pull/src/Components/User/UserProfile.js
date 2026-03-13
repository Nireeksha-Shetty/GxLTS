import React, { useEffect, useState, useRef } from "react";
import {
  Button,
  Card,
  Col,
  Form,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Tab,
  Tabs,
} from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import { apiGet } from "../Util/Api";
import NotifyUser from "../Notifications/NotifyUser";
import { appLables } from "../../LabelConfig";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { useForm } from "react-hook-form";
import Spinner from "../Spinner/Spinner";
import END_POINT from "../../END_POINT";
import MultiSelectDropDown from "../CommonComponents/MultiSelectDropDown";
import CustomReactDatePicker from "../CommonComponents/CustomReactDatePicker";

function UserContactDetails() {
  const [contactNo, setContactNo] = useState("");
  const [contactType, setContactType] = useState("");
  const [emailType, setEmailType] = useState("");
  const [email, setEmail] = useState("");
  const [addressType, setAddressType] = useState("");
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [landmark, setLandmark] = useState("");
  const [address, setAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [load, setLoad] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [selectedTitle, setSelectedTitle] = useState({});
  const [selectedType, setSelectedType] = useState({});
  const [title, setTitle] = useState("");
  const [firstName, setFirstName] = useState("");
  const [filterFirstName, setFilterFirstName] = useState();
  const [lastName, setLastName] = useState("");
  const [filterLastName, setFilterLastName] = useState();
  const [empCode, setEmpCode] = useState("");
  const [username, setUsername] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [multiSelectRoleError, setMultiSelectRoleError] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [location, setLocation] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState({});
  const [locationList, setLocationList] = useState([]);

  const [department, setDepartment] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState({});
  const [departmentList, setDepartmentList] = useState([]);
  const [shiftTime, setShiftTime] = useState([]);
  const [selectedShiftTime, setSelectedShiftTime] = useState({});
  const [shiftTimeList, setShiftTimeList] = useState([]);
  const [roleId, setRoleId] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState({});
  const [roleIdList, setRoleIdList] = useState([]);
  const [multiSelectRoleIdList, setMultiSelectRoleIdList] = useState([]);

  const [multiSelectRoleList, setMultiSelectRoleList] = useState([]);
  const [multiSelectRoleId, setMultiSelectRoleId] = useState([]);
  const [showCalendarIconJoiningDate, setShowCalendarIconJoiningDate] =
  useState(true);
  const [showCalendarIconDob, setShowCalendarIconDob] =
    useState(true);
  const [gender, setGender] = useState("");
  const [dob, setDob] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [userId, setUserId] = useState("");
  const [newUserId, setNewUserId] = useState("");
  const [contactId, setContactId] = useState("");
  const [addressId, setAddressId] = useState("");
  const [contactEditbuttonClicked, setContactEditbuttonClicked] =
    useState(false);
  const [contactSavebuttonClicked, setContactSavebuttonClicked] =
    useState(false);

  const [filterGetDetails, setFilterGetDetails] = useState(false);

  const [addressEditbuttonClicked, setAddressEditbuttonClicked] =
    useState(false);
  const [addressSavebuttonClicked, setAddressSavebuttonClicked] =
    useState(false);
  const [userProfileSubmitButtonClicked, setUserProfileSubmitButtonClicked] =
    useState(false);
  const [userProfileEditButtonClicked, setUserProfileEditButtonClicked] =
    useState(false);

  const [typeOptions, setTypeOptions] = useState([
    { id: 1, title: "ONSHORE" },
    { id: 2, title: "OFFSHORE" },
  ]);
  const [titleList, setTitleList] = useState([
    { id: 1, title: "Mr." },
    { id: 2, title: "Mrs." },
    { id: 3, title: "Miss" },
  ]);
  const [userInfoData, setUserInfoData] = useState([]);
  const [userAddressData, setUserAddressData] = useState([]);
  const [userContactData, setUserContactData] = useState([]);
  const [selectedRow, setSelectedRow] = useState([]);
  const [isUserActive, setIsUserActive] = useState(true);
  const [userProfileEditMode, setUserProfileEditMode] = useState(false);
  const [enabledUser, setEnabledUser] = useState();
  const [showPopup, setShowPopup] = useState(false);
  const [stateTypeOptions, setStateTypeOptions] = useState([]);
  const [countryStateList, setCountryStateList] = useState({});
  const [countryTypeOptions, setCountryTypeOptions] = useState([]);
  const [stateCityOptions, setStateCityOptions] = useState({});
  const [cityTypeOptions, setCityTypeOptions] = useState([]);
  const [userProfileTabOpen, setUserProfileTabOpen] = useState(false);
  const [userContactTabOpen, setUserContactTabOpen] = useState(false);
  const [userAddressTabOpen, setUserAddressTabOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("ProfileGrid");
  const [isContactDeatilsLoading, setIsContacDetailsLoading] = useState(false);
  const [isFilterGetDetails, setIsFilterGetDetails] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isAddressDeatilsLoading, setIsAddressDeatilsLoading] = useState(false);

  const [multiselectRole, setMultiSelectRole] = useState([]);
  const [validation, setValidation] = useState({
    isValid: true,
    errorFields: {},
  });

  const [filteredRowData, setFilteredRowData] = useState([]);

  const [filterflag, setFilterFlag] = useState(false);

  const { handleSubmit } = useForm({});

  const [firstNamesOptions, setFirstNamesOptions] = useState([]);
  const [lastNamesOptions, setLastNamesOptions] = useState([]);
  const [cityGridData, setCityGridData] = useState([]);
  const [editableRowId, setEditableRowId] = useState(0);
  const [editableContact, setEditableContact] = useState(0);
  const gridRef = useRef();

  const [userEmail, setUserEmail] = useState("");
  const [type, setType] = useState("");
  const [focus, setFocus] = useState("");

  const resetUserProfileForm = () => {  
    if (
      `${localStorage.getItem("loggedInRole")}` === "Admin 1" ||
      `${localStorage.getItem("loggedInRole")}` === "Admin 2"
    ) {
      if (userProfileEditButtonClicked) {
        setLocation("");
        setDepartment("");
        setShiftTime("");
        setMultiSelectRoleList([]);
        setMaritalStatus("");
        // setGender("");
        setType("");
        validateUserProfileForm("reset");
        setUserProfileEditButtonClicked(false);
      } else {
        setUserProfileEditMode(false);
        setFirstName("");
        setLastName("");
        setUsername("");
        setTitle("");
        setEmpCode("");
        setJoiningDate("");
        setLocation("");
        setDepartment("");
        setUserEmail("");
        setType("");
        setShiftTime("");
        setMultiSelectRoleList([]);
        setDob("");
        setMaritalStatus("");
        setGender("");
        resetUserForm();
        validateUserProfileForm("reset");
      }
    } else {
      if (userProfileEditButtonClicked) {
        console.log("Resetting for non-Admin and Edit mode");
        setMaritalStatus("");
        validateUserProfileForm("reset");
      } else {
        console.log("Resetting for non-Admin and Save mode");
        setUserProfileEditMode(false);
        setFirstName("");
        setLastName("");
        setUsername("");
        setTitle("");
        setEmpCode("");
        setJoiningDate("");
        setLocation("");
        setDepartment("");
        setUserEmail("");
        setType("");
        setShiftTime("");
        setMultiSelectRoleList([]);
        setDob("");
        setMaritalStatus("");
        setGender("");
        resetUserForm();
        validateUserProfileForm("reset");
      }
    }
  };
  
  const resetUserForm = () => {
    setFirstName("");
    setLastName("");
    setUsername("");
    setTitle("");
    setEmpCode("");
    setJoiningDate("");
    setLocation("");
    setDepartment("");
    setUserEmail("");
    setType("");
    setShiftTime("");
    setMultiSelectRoleList([]);
    setDob("");
    setMaritalStatus("");
    setGender("");
  };
  
  const resetEditUserProfileForm = () => {
    setUserProfileEditMode(false);
    setLocation("");
    setDepartment("");
    setShiftTime("");
    setMultiSelectRoleList([]);
    setDob("");
    setMaritalStatus("");
    setGender("");
    validateUserProfileForm("reset");
  };
  const resetContactForm = () => {
    setContactEditbuttonClicked(false);
    setContactNo("");
    setContactType("");
    setEmailType("");
    setEmail("");
    resetContactFormErrors();
  };

  const resetFilterForm = () => {
    setFilterFirstName("");
    setFilterLastName("");
    setMultiSelectRole([]);
  };

  useEffect(() => {
    const getAllFirstNames = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-first-names`)
        .then((response) => {
          setFirstNamesOptions(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllFirstNames();
  }, [load]);

  const getFirstNamesOptions = () => {
    let optionSource = [];
    firstNamesOptions.map((firstName) => {
      optionSource.push({
        key: firstName,
        value: firstName,
        text: firstName,
      });
    });
    return optionSource;
  };

  const handleFilterFirstNameChange = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, firstName: false });
      setFilterFirstName(data.value);
    } else {
      setFilterFirstName(undefined);
    }
  };

  const handleFilterLastNameChange = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, lastName: false });
      setFilterLastName(data.value);
    } else {
      setFilterLastName(undefined);
    }
  };

  useEffect(() => {
    const getAllLastNames = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-last-names`)
        .then((response) => {
          setLastNamesOptions(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllLastNames();
  }, [load]);

  const getAllLastNamesOption = () => {
    let optionSource = [];
    lastNamesOptions.map((lastName) => {
      optionSource.push({
        key: lastName,
        value: lastName,
        text: lastName,
      });
    });
    return optionSource;
  };

  const resetContactFormErrors = () => {
    setErrorFields({
      contactNo: false,
      contactType: false,
      email: false,
      emailType: false,
    });
    const fields = ["contactNo", "contactType", "email", "emailType"];
    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };
  const resetAddressForm = () => {
    setAddressEditbuttonClicked(false);
    setAddressType("");
    setCountry("");
    setState("");
    setCity("");
    setLandmark("");
    setAddress("");
    resetAddressFormErrors();
  };
  const resetAddressFormErrors = () => {
    setErrorFields({
      addressType: false,
      country: false,
      state: false,
      city: false,
      landmark: false,
      address: false,
    });
    const fields = [
      "addressType",
      "country",
      "state",
      "city",
      "landmark",
      "address",
    ];
    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };

  function capitalizeInitialCase(str) {
    return str.replace(/\b\w/g, (match) => match.toUpperCase());
  }

  const handleUserProfileSubmit = async () => {
    if (validateUserProfileForm()) {
      if (userProfileSubmitButtonClicked) {
        const data = {
          title: selectedTitle.value,
          firstName: capitalizeInitialCase(firstName),
          lastName: capitalizeInitialCase(lastName),
          empCode: empCode,
          username: username,
          joiningDate: joiningDate,
          email: userEmail,
          type: selectedType.value,
          gender: gender,
          dob: dob,
          maritalStatusValue: maritalStatus,
          enabled: isUserActive,
          officeLocation: {
            id: selectedLocation.value,
          },
          userDept: {
            id: selectedDepartment.value,
          },
          userRole: multiSelectRoleList.map((role) => ({ id: role.value })),
          userShift: {
            id: selectedShiftTime.value,
          },
        };

        try {
          const response = await axios.post(
            `${END_POINT.ltsUserURL}/api/user/add-user/123`,
            data
          );
          console.log(data);

          if (
            response &&
            response.data &&
            response.data.message === "User created successfully"
          ) {
            setTimeout(() => {
            NotifyUser(appLables.generic.labels.success, response.data.message);
          }, 500);
            resetUserForm();
            resetUserProfileForm();
            setUserContactTabOpen(true);
            setUserAddressTabOpen(true);
            setNewUserId(response.data.id);
            setLoad(!load);
            setUserProfileSubmitButtonClicked(false);
            setUserProfileEditButtonClicked(false);
          }
        } catch (error) {
          console.error("Error in handleUserProfileSubmit:", error);

          if (error.response) {
            console.log("Response data:", error.response.data);
            const errorMessage =
              error.response.data && error.response.data.message
                ? error.response.data.message
                : "An unexpected error occurred. Please try again later.";

            NotifyUser(appLables.generic.labels.error, errorMessage);
          } else {
            NotifyUser(
              appLables.generic.labels.error,
              "An error occurred. Please try again later."
            );
          }
        }
      } else if (userProfileEditButtonClicked) {
        const data = {
          title: title,
          firstName: firstName,
          lastName: lastName,
          empCode: empCode,
          username: username,
          email: email,
          type: type,
          joiningDate: joiningDate,
          gender: gender,
          dob: dob,
          maritalStatusValue: maritalStatus,
          enabled: isUserActive,
          officeLocation: {
            id: location,
          },

          userDept: {
            id: department,
          },

          userRole: multiSelectRoleList
            .filter((role) => role.value !== undefined)
            .map((role) => ({ id: role.value })),

          userShift: {
            id: shiftTime,
          },
          updatedBy: "123",
        };
        await axios
          .put(`${END_POINT.ltsUserURL}/api/user/update-user/${userId}`, data)
          .then((response) => {
            console.log(data, "success");
            if (
              response &&
              response.data &&
              response.data.message === "User Profile updated successfully"
            ) {
              setTimeout(() => {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
            }, 500);
              setLoad(!load);
              setActiveTab("Contact");
            }
          })
          // .catch((error) => {
          //   console.log(data, "success");

          //   NotifyUser(
          //     appLables.generic.labels.error,
          //     error.response.data.message
          //   );
          // });

          .catch((error) => {
            if (error.response) {
              console.log("Response data:", error.response.data);
              const errorMessage =
                error.response.data && error.response.data.message
                  ? error.response.data.message
                  : "An unexpected error occurred. Please try again later.";

              NotifyUser(appLables.generic.labels.error, errorMessage);
            }
          });
      }
    }
  };

  const handleSubmitButtonClick = () => {
    setUserProfileSubmitButtonClicked(true);
    setUserProfileEditButtonClicked(false);
  };

  // Set userProfileEditButtonClicked to true when the edit button is clicked
  const handleEditButtonClick = () => {
    setUserProfileSubmitButtonClicked(false);
    setUserProfileEditButtonClicked(true);
  };

  const handleFilterDetails = async () => {
    if (validateFilterDetails()) {
      try {
      setIsLoading(true);
    let roleIdList = multiselectRole.map((item) => item.label);
    const data = {
      firstName: filterFirstName,
      lastName: filterLastName,
      userRoles: roleIdList.map((roleName) => ({ roleName })),
    };
    console.log(data, "hello");
      const response = await axios.post(
        `${END_POINT.ltsUserURL}/api/user/filter`,
        data
      );
      if (response.data.data && response.data.data.length > 0) {
        console.log(response.data.data && response.data.data.length > 0,'123456');
        setFilterFlag(true);
        let filteredData = response.data.data.map((item) => {
          return {
            userId: item.id,
            title: item.title,
            firstName: item.firstName,
            lastName: item.lastName,
            fullName: item.firstName + " " + item.lastName,
            empCode: item.empCode,
            username: item.username,
            joiningDate: item.joiningDate,
            location: item.location,
            department: item.department,
            roles: item.roles.map((role) => role.roleName),
            shiftTime: item.shiftTime,
            gender: item.gender,
            dob: item.dob,
            item: item.type,
            userEmail: item.email,
            maritalStatus: item.maritalStatusValue,
            enabled: item.enabled,
          };
        });
        setFilteredRowData(filteredData);
        setIsLoading(false);
      } else {
        console.log('123456666666');
        setFilteredRowData([]);
        NotifyUser(
          appLables.generic.labels.warn,
             "No matching data"
        );
        // resetFilterForm();
      }
    } catch (error) {
      console.log("Error:", error);
    }finally {
      setIsLoading(false);
    }
    setFilterGetDetails(false);
    setIsFilterGetDetails(!isFilterGetDetails);
  }
  };

  const validateContacts = (data) => {
    let isValid = true;

    //mandatory fields validation
    if (
      data.contactNo === "" ||
      data.contactType === "" ||
      data.email === "" ||
      data.emailType === ""
    ) {
      isValid = false;
      NotifyUser(appLables.generic.labels.error, "Please fill all fields");
    }

    //email validation
    let emailRegex = /[a-z0-9]+@[a-z]+\.[a-z]{2,3}/;
    if (!emailRegex.test(data.email) && data.email !== "") {
      isValid = false;
      NotifyUser(appLables.generic.labels.error, "Please enter valid email");
    }

    //contact number validation
    let phoneRegex1 = /^(\+91[\-\s]?)?[0]?(91)?[6789]\d{9}$/;
    let phoneRegex2 = /\d{5}([- ]*)\d{6}/;
    let phoneRegex3 = /\d{3}([- ]*)\d{8}/;
    if (data.contactType === "Mobile" && data.contactNo !== "") {
      if (!phoneRegex1.test(data.contactNo)) {
        isValid = false;
        NotifyUser(
          appLables.generic.labels.error,
          "Please enter valid contact number"
        );
      }
    } else {
      if (
        !(
          phoneRegex2.test(data.contactNo) || phoneRegex3.test(data.contactNo)
        ) &&
        data.contactNo !== ""
      ) {
        isValid = false;
        NotifyUser(
          appLables.generic.labels.error,
          "Please enter valid contact number"
        );
      }
    }

    return isValid;
  };

  const addContactDetails = async (params) => {
    setFocus("");
    if (validateContacts(params)) {
      const data = {
        contactNo: params.contactNo,
        contactType: params.contactType,
        email: params.email,
        emailType: params.emailType,
        userId: newUserId ? newUserId : userId,
      };
      await axios
        .post(`${END_POINT.ltsUserURL}/api/user/add-contact-details/123`, data)
        .then((response) => {
          setTimeout(() => {
          NotifyUser(appLables.generic.labels.success, response.data.message);
        }, 500);
          resetContactForm();
          setLoad(!load);
        })
        .catch((error) => {
          NotifyUser(
            appLables.generic.labels.error,
            error.response.data.message
          );
        });
      setContactSavebuttonClicked(false);
      setIsContacDetailsLoading(!isContactDeatilsLoading);
      setEditableContact(0);
    }
  };

  const validateAddress = (data) => {
    if (
      data.address === "" ||
      data.addressType === "" ||
      data.addressType === "0" ||
      data.cityId === "" ||
      data.countryId === "" ||
      data.landmark === "" ||
      data.stateId === ""
    ) {
      return false;
    } else return true;
  };

  const addAddressDetails = async (params) => {
    setFocus("");
    if (validateAddress(params)) {
      const data = {
        addressType: params.addressType,
        country: params.countryId,
        state: params.stateId,
        city: params.cityId,
        landmark: params.landmark,
        address: params.address,
        userId: newUserId ? newUserId : userId,
      };
      await axios
        .post(`${END_POINT.ltsUserURL}/api/user/add-address-details/456`, data)
        .then((response) => {
          setTimeout(() => {
          NotifyUser(appLables.generic.labels.success, response.data.message);
        }, 500);
          resetAddressForm();
          setLoad(!load);
        })
        .catch((error) => {
          NotifyUser(
            appLables.generic.labels.error,
            error.response.data.message
          );
        });
      setAddressSavebuttonClicked(false);
      setIsAddressDeatilsLoading(!isAddressDeatilsLoading);
      setEditableRowId(0);
    } else {
      NotifyUser(appLables.generic.labels.error, "Please fill all fields");
    }
  };

  const updateAddressDetails = async (paramData) => {
    setFocus("");
    if (validateAddress(paramData)) {
      const data = {
        addressType: paramData.addressType,
        country: paramData.countryId,
        state: paramData.stateId,
        city: paramData.cityId,
        landmark: paramData.landmark,
        address: paramData.address,
        updatedBy: "123",
      };
      await axios
        .put(
          `${END_POINT.ltsUserURL}/api/user/update-address-details/${addressId}`,
          data
        )
        .then((response) => {
          setTimeout(() => {
          {
            NotifyUser(appLables.generic.labels.success, response.data.message);
          }
        }, 500);
          resetAddressForm();
          setAddressEditbuttonClicked(false);
          setIsAddressDeatilsLoading(!isAddressDeatilsLoading);
        })
        .catch((error) => {
          NotifyUser(
            appLables.generic.labels.error,
            error.response?.data.message
          );
        });
      setEditableRowId(0);
    } else {
      NotifyUser(appLables.generic.labels.error, "Please fill all fields");
    }
  };

  const getRowNodeId = (data) => {
    return data.id;
  };

  const isRowSelectable = (rowNode) => {
    return rowNode.id === editableRowId;
  };

  const onSelectionChange = () => {
    const selectedRows = this.gridApi.getSelectedRows();
    document.querySelector("#selectedRows").innerHTML =
      selectedRows.length === 1 ? selectedRows[0].athlete : "";
  };

  const handleAddAddress = async () => {
    if (addressSavebuttonClicked) {
      if (validateAddAddressForm()) {
        const data = {
          addressType: addressType,
          country: country,
          state: state,
          city: city,
          landmark: landmark,
          address: address,
          userId: newUserId ? newUserId : userId,
        };
        await axios
          .post(
            `${END_POINT.ltsUserURL}/api/user/add-address-details/456`,
            data
          )
          .then((response) => {
            NotifyUser(appLables.generic.labels.success, response.data.message);
            resetAddressForm();
            setLoad(!load);
          })
          .catch((error) => {
            NotifyUser(
              appLables.generic.labels.error,
              error.response.data.message
            );
          });
        setAddressEditbuttonClicked(false);
        setIsAddressDeatilsLoading(!isAddressDeatilsLoading);
      }
    }
    if (addressEditbuttonClicked) {
      const data = {
        addressType: addressType,
        country: country,
        state: state,
        city: city,
        landmark: landmark,
        address: address,
        updatedBy: "123",
      };
      await axios
        .put(
          `${END_POINT.ltsUserURL}/api/user/update-address-details/${addressId}`,
          data
        )
        .then((response) => {
          setTimeout(() => {
          {
            NotifyUser(appLables.generic.labels.success, response.data.message);
          }
        }, 500);
          resetAddressForm();
        })
        .catch((error) => {
          NotifyUser(
            appLables.generic.labels.error,
            error.response.data.message
          );
        });
      setAddressSavebuttonClicked(false);
      setIsAddressDeatilsLoading(!isAddressDeatilsLoading);
    }
  };

  const updateContactDetails = async (paramData) => {
    setFocus("");
    if (validateContacts(paramData)) {
      const data = {
        contactNo: paramData.contactNo,
        contactType: paramData.contactType,
        email: paramData.email,
        emailType: paramData.emailType,
        updatedBy: "123",
      };
      await axios
        .put(
          `${END_POINT.ltsUserURL}/api/user/update-contact-details/${
            contactId == "" ? paramData.contactId : contactId
          }`,
          data
        )
        .then((response) => {
          setTimeout(() => {
          NotifyUser(appLables.generic.labels.success, response.data.message);
        }, 500);
          resetContactForm();
          setContactEditbuttonClicked(false);
          setIsContacDetailsLoading(!isContactDeatilsLoading);
          setEditableContact(0);
        })
        .catch((error) => {
          NotifyUser(
            appLables.generic.labels.error,
            error.response.data.message
          );
        });
    }
  };

  const validateUserProfileForm = (status) => {
    let isValid = true;
    let roleValidation = multiSelectRoleValidation();
    if (status === "reset") {
      setErrorFields({
        title: false,
        firstName: false,
        lastName: false,
        userEmail: false,
        type: false,
        empCode: false,
        username: false,
        joiningDate: false,
        location: false,
        department: false,
        shiftTime: false,
        multiSelectRoleList: false,
        gender: false,
        dob: false,
        maritalStatus: false,
      });
      setMultiSelectRoleError(false);
      Object.keys(errorFields).forEach((fieldName) => {
        const element = document.getElementById(fieldName);
        if (element) {
          element.classList.remove("error-border");
        }
      });
      return isValid;
    }
    if (
      title === "" ||
      firstName === "" ||
      lastName === "" ||
      empCode === "" ||
      username === "" ||
      joiningDate === "" ||
      userEmail === "" ||
      type === "" ||
      location === "" ||
      department === "" ||
      locationList === "" ||
      shiftTime === "" ||
      multiSelectRoleList.length === 0 ||
      gender === "" ||
      dob === "" ||
      maritalStatus === ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
      if (title === "") {
        errorFields.title = true;
        console.log("title has an error");
      }
      if (firstName === "") {
        errorFields.firstName = true;
        console.log("firstName has an error");
      }
      if (lastName === "") {
        errorFields.lastName = true;
        console.log("lastName has an error");
      }
      if (empCode === "") {
        errorFields.empCode = true;
        console.log("empCode has an error");
      }
      if (username === "") {
        errorFields.username = true;
        console.log("username has an error");
      }
      if (userEmail === "") {
        errorFields.userEmail = true;
        console.log("userEmail has an error");
      }
      if (type === "") {
        errorFields.type = true;
        console.log("type has an error");
      }
      if (joiningDate === "") {
        errorFields.joiningDate = true;
        console.log("joiningDate has an error");
      }
      if (joiningDate === "") {
        errorFields.joiningDate = true;
        console.log("joiningDate has an error");
      }
      if (location === "") {
        errorFields.location = true;
        console.log("location has an error");
      }
      if (department === "") {
        errorFields.department = true;
        console.log("department has an error");
      }
      if (shiftTime === "") {
        errorFields.shiftTime = true;
        console.log("shiftTime has an error");
      }
      if (roleValidation === false) {
        multiSelectRoleErrorHandler();
      }
      if (gender === "") {
        errorFields.gender = true;
        console.log("gender has an error");
      }
      if (dob === "") {
        errorFields.dob = true;
        console.log("dob has an error");
      }
      if (maritalStatus === "") {
        errorFields.maritalStatus = true;
        console.log("maritalStatus has an error");
      }
    }
    Object.keys(errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        if (errorFields[fieldName]) {
          element.classList.add("error-border");
        } else {
          element.classList.remove("error-border"); 
        }
      }
    });
    return isValid;
  };

  const multiSelectRoleErrorHandler = () => {
    if (multiSelectRoleList.length === 0) {
      setMultiSelectRoleError(true);
    }
    if(multiselectRole.length === 0 ){
      setMultiSelectRoleError(true);
    }
  };

  const multiSelectRoleValidation = () => {
    let isValid = true;
    if (multiSelectRoleList.length === 0) {
      return (isValid = false);
    } 
    if(multiselectRole.length === 0 ){
      return (isValid = false);
    }
    else {
      return isValid;
    }
  };


  const validateFilterDetails = () => {
    let isValid = true;
    let roleValidation = multiSelectRoleValidation();
    const errorFields = {
      filterFirstName: false,
      filterLastName: false,
      multiselectRole: false,
    };
  
    console.log('filterFirstName:', filterFirstName);
    console.log('filterLastName:', filterLastName);
    console.log('multiselectRole:', multiselectRole);
  
    if (
      (!filterFirstName || filterFirstName.trim() === "") &&
      (!filterLastName || filterLastName.trim() === "") &&
      (!multiselectRole || multiselectRole.length === 0 || multiselectRole.every(role => !role.value))
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill any of the fields"
      );
      isValid = false;
      errorFields.filterFirstName = true;
      errorFields.filterLastName = true;
      errorFields.multiselectRole = true;
  
      if (!filterFirstName) {
        errorFields.filterFirstName = true;
      }
  
      if (!filterLastName) {
        errorFields.filterLastName = true;
      }
  
      if (roleValidation === false) {
        multiSelectRoleErrorHandler();
        errorFields.multiselectRole = true;
      }
    } else {
      errorFields.filterFirstName = false;
      errorFields.filterLastName = false;
      setMultiSelectRoleError(false);
    }
  
    
    Object.keys(errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        if (errorFields[fieldName]) {
          element.classList.add("error-border");
        } else {
          element.classList.remove("error-border");
        }
      }
    });
  
    return isValid;
  };
  
  
  
  
  
  
  const validateAddContactForm = () => {
    let isValid = true;
    if (
      contactNo === "" ||
      contactType === "" ||
      email === "" ||
      emailType === ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
      if (contactNo === "") {
        errorFields.contactNo = true;
        console.log("contactNo is empty");
      }
      if (contactType === "") {
        errorFields.contactType = true;
        console.log("contactType is empty");
      }
      if (email === "") {
        errorFields.email = true;
        console.log("email is empty");
      }
      if (emailType === "") {
        errorFields.emailType = true;
        console.log("emailType is empty");
      }
    } else {
      isValid = handleEmailChange(email);
      isValid = handleContactChange(contactNo);
    }

    Object.keys(errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        if (errorFields[fieldName]) {
          element.classList.add("error-border");
        } else {
          element.classList.remove("error-border");
        }
      }
    });
    return isValid;
  };

  const validateAddAddressForm = () => {
    let isValid = true;
    if (
      addressType === "" ||
      country === "" ||
      state === "" ||
      city === "" ||
      landmark === "" ||
      address === ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      isValid = false;
      if (addressType === "") {
        errorFields.addressType = true;
        console.log("addressType is empty");
      }
      if (country === "") {
        errorFields.country = true;
        console.log("country is empty");
      }
      if (state === "") {
        errorFields.state = true;
        console.log("state is empty");
      }
      if (city === "") {
        errorFields.city = true;
        console.log("city is empty");
      }
      if (landmark === "") {
        errorFields.landmark = true;
        console.log("landmark is empty");
      }
      if (address === "") {
        errorFields.address = true;
        console.log("address is empty");
      }
    }
    Object.keys(errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        if (errorFields[fieldName]) {
          element.classList.add("error-border");
        } else {
          element.classList.remove("error-border");
        }
      }
    });
    return isValid;
  };
  const getTitleList = () => {
    let optionSource = [];
    titleList.map((title) => {
      optionSource.push({
        key: title.id,
        value: title.title,
        text: title.title,
      });
    });
    return optionSource;
  };
  const getTypeList = () => {
    let optionSource = [];
    typeOptions.map((type) => {
      optionSource.push({
        key: type.id,
        value: type.title,
        text: type.title,
      });
    });
    return optionSource;
  };
  const getDepartmentList = () => {
    let optionSource = [];
    departmentList.map((dept) => {
      optionSource.push({
        key: dept.id,
        value: dept.id,
        text: dept.deptName,
      });
    });
    return optionSource;
  };
  const getShiftTimeList = () => {
    let optionSource = [];
    shiftTimeList.map((shift) => {
      optionSource.push({
        key: shift.id,
        value: shift.id,
        text:
          shift.shiftName +
          " ( " +
          shift.startTime +
          " - " +
          shift.endTime +
          " )",
      });
    });
    return optionSource;
  };
  const getRoleIdList = () => {
    let optionSource = [];
    roleIdList.map((role) => {
      optionSource.push({
        key: role.id,
        value: role.id,
        text: role.roleName,
      });
    });
    return optionSource;
  };

  const multiselectRoleId = (item) => {
    console.log(item);
    setMultiSelectRole(item);
    setMultiSelectRoleError(false);
    setErrorFields({ ...errorFields, multiSelectRole: false });
  };

  const updateMultiselectRoleList = (item) => {
    console.log("multi select ", item);
    setMultiSelectRoleList(item);
    setMultiSelectRoleError(false);
    setErrorFields({ ...errorFields, multiSelectRoleList: false });
  };

  const getcountryOptions = () => {
    let optionSource = [];
    countryTypeOptions.map((country) => {
      optionSource.push({
        key: country.id,
        value: country.id,
        text: country.country,
      });
    });
    return optionSource;
  };

  const handleActiveUser = async (e, data) => {
    setEnabledUser(data.enabled ? false : true);
    setSelectedRow(data);
    setShowPopup(true);
  };
  const handleConfirmActiveUser = async () => {
    const data = {
      isEnabled: enabledUser,
      updatedBy: "123",
    };

    try {
      const response = await axios.put(
        `${END_POINT.ltsUserURL}/api/user/update-user-status/${userId}`,
        data
      );
      if (response.data.message == "User Profile updated successfully") {
        setTimeout(() => {
        NotifyUser(appLables.generic.labels.success, response.data.message);
      }, 500);
        setShowPopup(false);
        setLoad(!load);
      }
    } catch (error) {
      NotifyUser(appLables.generic.labels.error, error.message);
    }
  };

  const handleCancelActiveUser = () => {
    setSelectedRow();
    setEnabledUser(isUserActive);
    setShowPopup(false);
  };
  const handleTitleChange = (e, data) => {
    setErrorFields({ ...errorFields, title: false });
    const element = document.getElementById("title");
    element.classList.remove("error-border");
    if (data.value) {
      setTitle(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedTitle(item);
        }
      });
    } else {
      setTitle("");
    }
    console.log(selectedTitle.value);
  };

  const handleTypeChange = (e, data) => {
    setErrorFields({ ...errorFields, type: false });
    const element = document.getElementById("type");
    element.classList.remove("error-border");
    if (data.value) {
      setType(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedType(item);
        }
      });
    } else {
      setType("");
    }
    console.log(selectedType.value);
  };

  const handleFirstNameChange = (e) => {
    setFirstName(e.target.value);
    setErrorFields({ ...errorFields, firstName: false });
    const element = document.getElementById("firstName");
    element.classList.remove("error-border");
  };

  const handleLastNameChange = (e) => {
    setLastName(e.target.value);
    setErrorFields({ ...errorFields, lastName: false });
    const element = document.getElementById("lastName");
    element.classList.remove("error-border");
  };

  const handleEmpCodeChange = (e) => {
    setEmpCode(e.target.value);
    setErrorFields({ ...errorFields, empCode: false });
    const element = document.getElementById("empCode");
    element.classList.remove("error-border");
  };
  const handleUsernameChange = (e) => {
    setUsername(e.target.value);
    setErrorFields({ ...errorFields, username: false });
    const element = document.getElementById("username");
    element.classList.remove("error-border");
  };

  const handleUserEmailChange = (e) => {
    const email = e.target.value;
    setUserEmail(email);
    if (!isTyping && email !== "") {
      setIsTyping(true);
    }
    setErrorFields({ ...errorFields, userEmail: false });
    const element = document.getElementById("userEmail");
    element.classList.remove("error-border");
  };

  const handleBlur = () => {
    if (isTyping && userEmail.trim() !== "") {
      const isValidEmail = validateEmail(userEmail);
      if (!isValidEmail) {
        NotifyUser(
          appLables.generic.labels.error,
          "Please enter a valid email address"
        );
      }
    }
    setIsEditingEmail(false);
    setIsTyping(false);
  };
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return emailRegex.test(email);
  };

  const handleJoiningDateChange = (e) => {
    setJoiningDate(e.target.value);
    setErrorFields({ ...errorFields, joiningDate: false });
    const element = document.getElementById("joiningDate");
    element.classList.remove("error-border");
    // if (date) {
    //   setErrorFields({ ...errorFields, joiningDate: false });
    //   const element = document.getElementById("joiningDate");
    //   element.classList.remove("error-border");
    //   setJoiningDate(date);
    //   setShowCalendarIconJoiningDate(false);
    // } else {
    //   setJoiningDate("");
    //   setShowCalendarIconJoiningDate(true);
    // }
  };
  const getLocationList = () => {
    let optionSource = [];
    console.log(locationList);
    locationList.map((title) => {
      optionSource.push({
        key: title.id,
        value: title.id,
        text: title.concatenatedValue,
      });
    });
    return optionSource;
  };

  const handleDepartmentChange = (e, data) => {
    setErrorFields({ ...errorFields, department: false });
    const element = document.getElementById("department");
    element.classList.remove("error-border");
    if (data.value) {
      setDepartment(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedDepartment(item);
        }
      });
    } else {
      setDepartment("");
    }
  };
  const handleShiftTimeIdChange = (e, data) => {
    setErrorFields({ ...errorFields, shiftTime: false });
    const element = document.getElementById("shiftTime");
    element.classList.remove("error-border");
    if (data.value) {
      setShiftTime(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedShiftTime(item);
        }
      });
    } else {
      setShiftTime("");
    }
  };
  const handleRoleIdChange = (e, data) => {
    setErrorFields({ ...errorFields, roleId: false });
    const element = document.getElementById("roleId");
    element.classList.remove("error-border");
    if (data.value) {
      setRoleId(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedRoleId(item);
        }
      });
    } else {
      setRoleId("");
    }
  };
  const handleGenderChange = (e) => {
    setGender(e.target.value);
    setErrorFields({ ...errorFields, gender: false });
    const element = document.getElementById("gender");
    element.classList.remove("error-border");
  };
  const handleDobChange = (e) => {
    const selectedDate = e.target.value;
    setDob(selectedDate);
    const birthDate = new Date(selectedDate);
    const currentDate = new Date();
    const age = currentDate.getFullYear() - birthDate.getFullYear();
    if (age < 18) {
      setErrorFields({ ...errorFields, dob: true });
      const element = document.getElementById("dob");
      element.classList.add("error-border");
      setDob("");
      NotifyUser(
        appLables.generic.labels.error,
        "User must be 18 years or older"
      );
    } else {
      setErrorFields({ ...errorFields, dob: false });
      const element = document.getElementById("dob");
      element.classList.remove("error-border");
      setDob(selectedDate);
    }
  };
  

  const handleMaritalStatusChange = (e) => {
    setMaritalStatus(e.target.value);
    setErrorFields({ ...errorFields, maritalStatus: false });
    const element = document.getElementById("maritalStatus");
    element.classList.remove("error-border");
    const element1 = document.getElementById("maritalStatus1");
    element1.classList.remove("error-border");
  };
  const handleEmailChange = (email) => {
    let isValid = true;
    let emailRegex = /[a-z0-9]+@[a-z]+\.[a-z]{2,3}/;
    if (!emailRegex.test(email)) {
      isValid = false;
      NotifyUser(
        appLables.generic.labels.error,
        "Please enter the valid email"
      );
    }
    setEmail(email);
    return isValid;
  };

  const handleContactChange = (contactNo) => {
    let isValid = true;
    let phoneRegex1 = /^(\+91[\-\s]?)?[0]?(91)?[6789]\d{9}$/;
    let phoneRegex2 = /\d{5}([- ]*)\d{6}/;
    let phoneRegex3 = /\d{3}([- ]*)\d{8}/;
    if (
      contactNo !== "" &&
      !(
        phoneRegex1.test(contactNo) ||
        phoneRegex2.test(contactNo) ||
        phoneRegex3.test(contactNo)
      )
    ) {
      isValid = false;
      NotifyUser(
        appLables.generic.labels.error,
        "Please enter valid contact number"
      );
      errorFields.contactNo = true;
    }
    return isValid;
  };

  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    let month = today.getMonth() + 1;
    let day = today.getDate();

    // Pad the month and day with zeros if needed
    if (month < 10) {
      month = `0${month}`;
    }
    if (day < 10) {
      day = `0${day}`;
    }

    return `${year}-${month}-${day}`;
  };

  const handleLocationChange = (e, data) => {
    setErrorFields({ ...errorFields, location: false });
    const element = document.getElementById("location");
    element.classList.remove("error-border");
    if (data.value) {
      setLocation(data.value);
      data.options.map((item) => {
        if (item.value === data.value) {
          setSelectedLocation(item);
        }
      });
    } else {
      setLocation("");
    }
  };
  const switchToUserProfile = () => {
    handleTabChange("Profile");
  };
  const handleTabChange = (key) => {
    if (activeTab === "ProfileGrid") {
      setActiveTab("Profile");
    } else {
      setActiveTab(key);
    }
  };
  useEffect(() => {
    const getAllcountryTypes = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/get-all-country`)
        .then((response) => {
          setCountryTypeOptions(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllcountryTypes();
  }, [load]);

  useEffect(() => {
    const getAllStateTypes = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/get-all-state`)
        .then((response) => {
          setStateTypeOptions(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllStateTypes();
  }, [load]);

  useEffect(() => {
    const getAllCityTypes = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/get-all-cities`)
        .then((response) => {
          setCityGridData(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllCityTypes();
  }, [load]);

  useEffect(() => {
    if (state) {
      const getAllCityTypes = async () => {
        await axios
          .get(`${END_POINT.ltsUserURL}/api/get-all-cities/${state}`)
          .then((response) => {
            setCityTypeOptions(response.data.data);
          })
          .catch((error) => console.log(error));
      };
      getAllCityTypes();
    }
  }, [state]);

  useEffect(() => {
    const getAllLocations = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-cities`)
        .then((response) => {
          const modifiedData = response.data.data.map((item) => ({
            ...item,
            concatenatedValue: `${item.city} - ${item.locationAddress}`,
          }));
          setLocationList(modifiedData);
        })
        .catch((error) => console.error(error));
    };
    const getAllDepartments = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-department`)
        .then((response) => {
          setDepartmentList(response.data.data);
        })
        .catch((error) => console.error(error));
    };
    const getAllShiftTimes = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-shift-time`)
        .then((response) => {
          setShiftTimeList(response.data.data);
        })
        .catch((error) => console.error(error));
    };
    const getAllRolesList = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-role`)
        .then((response) => {
          console.log(response.data.data);
          setRoleIdList(response.data.data);
          const userdata = response.data.data.map((item) => ({
            label: item.roleName,
            value: item.id,
          }));
          setMultiSelectRoleIdList(userdata);
        })
        .catch((error) => console.error(error));
    };
    getAllDepartments();
    getAllShiftTimes();
    getAllRolesList();
    getAllLocations();
  }, [load]);

  useEffect(() => {
    setIsLoading(true);

    const getUserInfoData = async () => {
      try {
        const response = await axios.get(
          // `${END_POINT.ltsUserURL}/api/user/get-all-users/Admin 1/knarayana`
          `${
            END_POINT.ltsUserURL
          }/api/user/get-all-users/${localStorage.getItem(
            "loggedInRole"
          )}/${localStorage.getItem("loggedInUser")}`
        );

        let userDataList = response.data.data.map((item) => {
          let roles = [];
          let roleId = [];

          // Check if roles have the expected structure in the get-all-users response
          if (
            item.roles &&
            Array.isArray(item.roles) &&
            item.roles.length > 0
          ) {
            roles = item.roles.map((role) => role.roleName);
            roleId = item.roles.map((role) => role.roleId);
          } else {
            // Handle the case where roles have a different structure
            roles = (item.roles || []).map(
              (role) => role.roleName || role.role.roleName
            );
          }

          return {
            userId: item.id,
            title: item.title,
            firstName: item.firstName,
            lastName: item.lastName,
            fullName: item.firstName + " " + item.lastName,
            empCode: item.empCode,
            username: item.username,
            joiningDate: item.joiningDate,
            location: item.location,
            department: item.department,
            roles: roles,
            roleId: roleId,
            // roles: item.roles.map((role) => role.roleName),
            shiftTime: item.shiftTime,
            gender: item.gender,
            dob: item.dob,
            maritalStatus: item.maritalStatusValue,
            enabled: item.enabled,
            email: item.email,
            type: item.type,
          };
        });

        setUserInfoData(userDataList);
      } catch (error) {
        console.error("Failed to get user:", error);
        NotifyUser(appLables.generic.labels.error, "Failed to get user");
      } finally {
        setIsLoading(false);
      }
    };

    getUserInfoData();
  }, [load]);

  useEffect(() => {
    setIsLoading(true);
    const getAllContactDetailsByUserId = async () => {
      setIsLoading(true);
      try {
        const response = await apiGet(
          `${END_POINT.ltsUserURL}/api/user/get-contact-details/${
            userProfileSubmitButtonClicked ? newUserId : userId
          }`
        );
        if (response != null) {
          let userDataList = [
            {
              contactId: "",
              userId: "",
              contactNo: "",
              emailType: "",
              contactType: "",
              email: "",
            },
          ];
          response.data.map((item) => {
            let userData = {
              contactId: item.id,
              userId: item.userId,
              contactNo: item.contactNo,
              emailType: item.emailType,
              contactType: item.contactType,
              email: item.email,
            };
            userDataList.push(userData);
          });
          setUserContactData(userDataList);
        }
        setIsLoading(false);
      } catch (error) {
        console.error(error.message);
      }
      setIsLoading(false);
    };
    getAllContactDetailsByUserId();
  }, [userId, isContactDeatilsLoading, contactSavebuttonClicked]);

  useEffect(() => {
    setIsLoading(true);
    const getAllAddressDetailsByUserId = async () => {
      setIsLoading(true);

      try {
        const response = await apiGet(
          `${END_POINT.ltsUserURL}/api/user/get-address-details/${
            userProfileSubmitButtonClicked ? newUserId : userId
          }`
        );
        let userDataList = [
          {
            addressId: "",
            addressType: "",
            country: "Select",
            countryId: 0,
            state: "Select",
            stateId: 0,
            city: "Select",
            cityId: 0,
            landmark: "",
            address: "",
          },
        ];
        if (response != null) {
          response.data.map((item) => {
            let userData = {
              addressId: item.id,
              addressType: item.addressType,
              country: item.country.country,
              countryId: item.country.id,
              state: item.state.state,
              stateId: item.state.id,
              city: item.city.city,
              cityId: item.city.id,
              landmark: item.landmark,
              address: item.address,
            };
            userDataList.push(userData);
          });
        }
        setUserAddressData(userDataList);
      } catch (error) {
        console.error(error);
      }
      setIsLoading(false);
    };
    getAllAddressDetailsByUserId();
  }, [userId, isAddressDeatilsLoading, addressSavebuttonClicked]);

  const handleSelectedRow = (selectedProfile) => {
    console.log(selectedProfile);
    setSelectedRow(selectedProfile);
    setUserId(selectedProfile.userId);
    setTitle(selectedProfile.title);
    setFirstName(selectedProfile.firstName);
    setLastName(selectedProfile.lastName);
    setEmpCode(selectedProfile.empCode);
    setUsername(selectedProfile.username);
    setJoiningDate(selectedProfile.joiningDate);
    setLocation(selectedProfile.location.locationId);
    setDepartment(selectedProfile.department.departmentId);
    setShiftTime(selectedProfile.shiftTime.shiftId);
    setDob(selectedProfile.dob);
    setGender(selectedProfile.gender);
    setMaritalStatus(selectedProfile.maritalStatus);
    setIsUserActive(selectedProfile.enabled);
    setEmail(selectedProfile.email);
    setUserEmail(selectedProfile.email);
    setType(selectedProfile.type);
    const selectedRoles = selectedProfile.roles.map((role) => ({
      label: role,
    }));
    const selectedRoleId = selectedProfile.roleId.map((role) => ({
      value: role,
    }));
    setMultiSelectRoleId(selectedRoleId);
    setMultiSelectRoleList(selectedRoles);
  };

  const handleAddNewUser = () => {
    setUserId("");
    setTitle("");
    setFirstName("");
    setLastName("");
    setEmpCode("");
    setUsername("");
    setJoiningDate("");
    setLocation("");
    setDepartment("");
    setShiftTime("");
    setDob("");
    setGender("");
    setMaritalStatus("");
    setIsUserActive("");
    setEmail("");
    setUserEmail("");
    setType("");
    setMultiSelectRoleList([]);
  };

  const userProfileColumnDef = [
    {
      headerName: "Full Name",
      field: "fullName",
    },
    {
      headerName: "Username",
      field: "username",
    },

    {
      headerName: "Date of Joining",
      field: "joiningDate",
    },
    {
      headerName: "Designation",
      field: "roles",
      cellRenderer: (params) => {
        return params.value ? params.value.join(",") : "";
      },
    },
    {
      headerName: "Active User",
      cellRenderer: (params) => {
        return (
          <div>
            <label class="switch" data-checked="llk" id="status">
              <input
                for="status"
                type="checkBox"
                checked={params.data.enabled}
                onChange={(e) => {
                  console.log(params.data);
                  handleActiveUser(e, params.data);
                  setUserId(params.data.userId);
                }}
              />
              <span class="slider round"></span>
            </label>
          </div>
        );
      },
    },
    {
      headerName: "Modify",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-edit"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                setUserProfileTabOpen(true);
                setUserContactTabOpen(true);
                setUserAddressTabOpen(true);
                switchToUserProfile();
                setUserProfileEditButtonClicked(true);
                if (userProfileSubmitButtonClicked) {
                  validateUserProfileForm("reset");
                }
                setUserProfileEditMode(true);
                handleSelectedRow(params.data);
              }}
            ></i>
          </div>
        );
      },
    },
  ];
  const userContactColumnDef = [
    {
      headerName: "Contact Type",
      field: "contactType",
      cellEditor: "agSelectCellEditor",
      cellRenderer: (params) => {
        return (
          <>
            <select
              value={params.data.contactType}
              onChange={(e) => {
                gridContactTypeHandler(e.target.value, params.data);
              }}
              disabled={params.node.rowIndex !== editableContact}
              defaultValue="0"
            >
              <option value="0">Select</option>
              <option value="Mobile">Mobile</option>
              <option value="Phones">Phones</option>
            </select>
          </>
        );
      },
    },
    {
      headerName: "Contact No",
      field: "contactNo",
      cellRenderer: (params) => {
        return (
          <input
            type="text"
            placeholder="Enter contact number"
            value={params.value}
            autoFocus={focus === "contactNo"}
            onChange={(e) => gridContactNoHandler(e.target.value, params.data)}
            disabled={params.node.rowIndex !== editableContact}
          ></input>
        );
      },
    },

    {
      headerName: "Email Type",
      field: "emailType",
      cellEditor: "agSelectCellEditor",
      cellRenderer: (params) => {
        return (
          <>
            <select
              value={params.data.emailType}
              onChange={(e) => {
                gridEmailTypeHandler(e.target.value, params.data);
              }}
              disabled={params.node.rowIndex !== editableContact}
              defaultValue="0"
            >
              <option value="0">Select</option>
              <option value="Primary">Primary</option>
              <option value="Secondary">Secondary</option>
            </select>
          </>
        );
      },
    },

    {
      headerName: "Email",
      field: "email",
      cellRenderer: (params) => {
        return (
          <input
            type="text"
            placeholder="Enter email"
            value={params.data.email}
            autoFocus={focus === "email"}
            onChange={(e) => gridEmailHandler(e.target.value, params.data)}
            disabled={params.node.rowIndex !== editableContact}
          ></input>
        );
      },
    },

    {
      headerName: "Modify",
      cellRenderer: (params) => {
        return (
          <>
            {params.data.contactId !== "" ? (
              <div>
                {params.node.rowIndex !== editableContact ? (
                  <>
                    {editableContact === 0 && (
                      <div>
                        <i
                          class="fa fa-edit"
                          style={{ marginRight: "20px", cursor: "pointer" }}
                          title="Edit"
                          aria-hidden="true"
                          onClick={(e) => {
                            setContactId(params.data.contactId);
                            setContactNo(params.data.contactNo);
                            setContactType(params.data.contactType);
                            setEmail(params.data.email);
                            setEmailType(params.data.emailType);
                            setEditableContact(params.node.rowIndex);
                            setFocus("");
                          }}
                        ></i>
                        <i
                          class="fa fa-trash action-on-hover"
                          aria-hidden="true"
                          title="Delete"
                          onClick={(e) => {
                            removeContact(params.data.contactId);
                          }}
                        ></i>
                      </div>
                    )}
                  </>
                ) : (
                  <div>
                    <i
                      class="fa fa-save action-on-hover"
                      style={{ marginRight: "20px", cursor: "pointer" }}
                      aria-hidden="true"
                      title="Save"
                      onClick={(e) => {
                        updateContactDetails(params.data);
                      }}
                    ></i>
                    <i
                      class="fa fa-times"
                      title="Cancel"
                      onClick={(e) => {
                        setFocus("");
                        setEditableContact(0);
                        setIsContacDetailsLoading(!isContactDeatilsLoading);
                      }}
                    ></i>
                  </div>
                )}
              </div>
            ) : (
              <div>
                {editableContact === 0 && (
                  <div>
                    <i
                      class="fa fa-save action-on-hover"
                      aria-hidden="true"
                      style={{ marginRight: "20px", cursor: "pointer" }}
                      title="Save"
                      onClick={(e) => {
                        addContactDetails(params.data);
                      }}
                    ></i>
                    <i
                      class="fa fa-times"
                      title="Cancel"
                      onClick={(e) => {
                        setFocus("");
                        setEditableContact(0);
                        setIsContacDetailsLoading(!isContactDeatilsLoading);
                      }}
                    ></i>
                  </div>
                )}
              </div>
            )}
          </>
        );
      },
    },
  ];
  const userAddressColumnDef = [
    {
      headerName: "Address Type",
      field: "addressType",
      cellEditor: "agSelectCellEditor",
      /* cellEditorParams: {
        values: ["Current", "Permanent"],
      }, */
      cellRenderer: (params) => {
        return (
          <>
            <select
              value={params.data.addressType}
              onChange={(e) => {
                gridAddressTypeHandler(e.target.value, params.data);
              }}
              disabled={params.node.rowIndex !== editableRowId}
              defaultValue="0"
            >
              <option value="0">Select</option>
              <option value="Current">Current</option>
              <option value="Permanent">Permanent</option>
            </select>
          </>
        );
      },
    },
    {
      headerName: "Country",
      field: "country",
      cellRenderer: (params) => {
        return (
          <>
            <select
              value={params.data.countryId}
              onChange={(e) => {
                gridCountryHandler(e.target.value, params.data);
              }}
              disabled={params.node.rowIndex !== editableRowId}
            >
              <option disabled value="0">
                Select
              </option>
              {getcountryOptions != undefined &&
                getcountryOptions().map((country) => (
                  <option value={country.key}>{country.text}</option>
                ))}
            </select>
          </>
        );
      },
    },
    {
      headerName: "State",
      field: "state",
      cellRenderer: (params) => {
        console.log("params.data.countryId", params.data.countryId);
        console.log("stateTypeOptions", stateTypeOptions);

        return (
          <>
            <select
              value={params.data.stateId}
              onChange={(e) => {
                gridStateHandler(e.target.value, params.data);
              }}
              disabled={params.node.rowIndex !== editableRowId}
            >
              <option disabled value="0">
                Select
              </option>
              {countryStateList[params.data.countryId]?.map((state) => (
                <option value={state.value} key={state.key}>
                  {state.text}
                </option>
              ))}
            </select>
          </>
        );
      },
    },
    {
      headerName: "City",
      field: "city",
      cellRenderer: (params) => {
        return (
          <>
            <select
              value={params.data.cityId}
              onChange={(e) => gridCityHandler(e.target.value, params.data)}
              disabled={params.node.rowIndex !== editableRowId}
            >
              <option disabled value="0">
                Select
              </option>
              {stateCityOptions[params.data.stateId]?.map((city) => (
                <option value={city.value} key={city.key}>
                  {city.text}
                </option>
              ))}
            </select>
          </>
        );
      },
    },
    {
      headerName: "Landmark",
      field: "landmark",
      editable: (params) => params.node.rowIndex === editableRowId,
      cellRenderer: (params) => {
        return (
          <input
            type="text"
            placeholder="Enter landmark"
            value={params.data.landmark}
            autoFocus={focus === "landmark"}
            onChange={(e) => {
              gridLandmarkHandler(e.target.value, params.data);
              params.setValue(e.target.value);
            }}
            disabled={params.node.rowIndex !== editableRowId}
          ></input>
        );
      },
    },
    {
      headerName: "Address",
      field: "address",
      cellRenderer: (params) => {
        return (
          <input
            type="text"
            placeholder="Enter address"
            value={params.data.address}
            autoFocus={focus === "address"}
            onChange={(e) => gridAddressHandler(e.target.value, params.data)}
            disabled={params.node.rowIndex !== editableRowId}
          ></input>
        );
      },
    },
    {
      headerName: "Modify",
      cellRenderer: (params) => {
        return (
          <>
            {params.data.addressId !== "" ? (
              <div>
                {params.node.rowIndex !== editableRowId ? (
                  <>
                    {editableRowId === 0 && (
                      <div>
                        <i
                          class="fa fa-edit"
                          style={{ marginRight: "20px", cursor: "pointer" }}
                          aria-hidden="true"
                          title="Edit"
                          onClick={(e) => {
                            console.log("params.data", params.data);
                            setAddressId(params.data.addressId);
                            setAddressType(params.data.addressType);
                            setCountry(params.data.countryId);
                            setState(params.data.stateId);
                            setCity(params.data.cityId);
                            setLandmark(params.data.landmark);
                            setAddress(params.data.address);
                            setAddressEditbuttonClicked(true);
                            setEditableRowId(params.node.rowIndex);
                            setFocus("");
                          }}
                        ></i>
                        <i
                          class="fa fa-trash action-on-hover"
                          aria-hidden="true"
                          title="Delete"
                          onClick={(e) => {
                            removeAddress(params.data.addressId);
                          }}
                        ></i>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <i
                      class="fa fa-save action-on-hover"
                      style={{ marginRight: "20px", cursor: "pointer" }}
                      aria-hidden="true"
                      title="Save"
                      onClick={(e) => {
                        updateAddressDetails(params.data);
                      }}
                    ></i>
                    <i
                      class="fa fa-times"
                      title="Cancel"
                      onClick={(e) => {
                        setEditableRowId(0);
                        setIsAddressDeatilsLoading(!isAddressDeatilsLoading);
                        setFocus("");
                      }}
                    ></i>
                  </>
                )}
              </div>
            ) : (
              <div>
                {editableRowId === 0 && (
                  <>
                    <i
                      class="fa fa-save action-on-hover"
                      aria-hidden="true"
                      style={{ marginRight: "20px", cursor: "pointer" }}
                      title="Save"
                      onClick={(e) => {
                        addAddressDetails(params.data);
                      }}
                    ></i>
                    <i
                      class="fa fa-times"
                      title="Cancel"
                      onClick={(e) => {
                        setEditableRowId(0);
                        setIsAddressDeatilsLoading(!isAddressDeatilsLoading);
                        setFocus("");
                      }}
                    ></i>
                  </>
                )}
              </div>
            )}
          </>
        );
      },
    },
  ];

  const gridContactTypeHandler = (contactType, paramData) => {
    setFocus("");
    let selectedRecord = userContactData.find(
      (user) => user.contactId == paramData.contactId
    );
    let existingUsers = [...userContactData];
    existingUsers[userContactData.indexOf(selectedRecord)] = {
      ...selectedRecord,
      contactType: contactType,
    };
    setUserContactData(existingUsers);
  };

  const gridContactNoHandler = (contactNo, paramData) => {
    setFocus("contactNo");
    let selectedRecord = userContactData.find(
      (user) => user.contactId == paramData.contactId
    );
    let existingUsers = [...userContactData];
    existingUsers[userContactData.indexOf(selectedRecord)] = {
      ...selectedRecord,
      contactNo: contactNo,
    };
    setUserContactData(existingUsers);
  };

  const gridEmailHandler = (email, paramData) => {
    setFocus("email");
    let selectedRecord = userContactData.find(
      (user) => user.contactId == paramData.contactId
    );
    let existingUsers = [...userContactData];
    existingUsers[userContactData.indexOf(selectedRecord)] = {
      ...selectedRecord,
      email: email,
    };
    setUserContactData(existingUsers);
  };

  const gridEmailTypeHandler = (emailType, paramData) => {
    setFocus("");
    let selectedRecord = userContactData.find(
      (user) => user.contactId == paramData.contactId
    );
    let existingUsers = [...userContactData];
    existingUsers[userContactData.indexOf(selectedRecord)] = {
      ...selectedRecord,
      emailType: emailType,
    };
    setUserContactData(existingUsers);
  };

  const removeContact = async (id) => {
    await axios
      .delete(`${END_POINT.ltsUserURL}/api/user/delete-contact/${id}`)
      .then((response) => {
        console.log(response.data);
        if (response.data.message === "Contact details deleted successfully") {
          NotifyUser(appLables.generic.labels.success, response.data.message);
        }
        resetContactForm();
        setIsContacDetailsLoading(!isContactDeatilsLoading);
      })
      .catch((error) => console.log(error));
    setFocus("");
  };

  const gridAddressTypeHandler = (addressType, paramData) => {
    setFocus("");
    let selectedRecord = userAddressData.find(
      (user) => user.addressId == paramData.addressId
    );
    let existingUsers = [...userAddressData];
    existingUsers[userAddressData.indexOf(selectedRecord)] = {
      ...selectedRecord,
      addressType: addressType,
    };
    setUserAddressData(existingUsers);
  };

  const gridCountryHandler = (countryId, paramData) => {
    setFocus("");
    let selectedRecord = userAddressData.find(
      (user) => user.addressId == paramData.addressId
    );
    let existingUsers = [...userAddressData];
    existingUsers[userAddressData.indexOf(selectedRecord)] = {
      ...selectedRecord,
      countryId: countryId,
      state: "Select",
      stateId: 0,
      city: "Select",
      cityId: 0,
      country:
        getcountryOptions().filter((con) => con.key == countryId).length > 0
          ? getcountryOptions().filter((con) => con.key == countryId)[0].text
          : paramData.country,
    };
    setUserAddressData(existingUsers);
  };

  const gridStateHandler = (stateId, paramData) => {
    setFocus("");
    let selectedRecord = userAddressData.find(
      (user) => user.addressId == paramData.addressId
    );
    let existingUsers = [...userAddressData];
    existingUsers[userAddressData.indexOf(selectedRecord)] = {
      ...selectedRecord,
      stateId: stateId,
      city: "Select",
      cityId: 0,
      state:
        countryStateList[paramData.countryId]?.filter(
          (state) => state.key === Number(stateId)
        ).length > 0
          ? countryStateList[paramData.countryId]?.filter(
              (state) => state.key === Number(stateId)
            )[0]?.text
          : paramData.state,
    };
    setUserAddressData(existingUsers);
  };

  const gridCityHandler = (cityId, paramData) => {
    setFocus("");
    let selectedRecord = userAddressData.find(
      (user) => user.addressId == paramData.addressId
    );
    let existingUsers = [...userAddressData];
    existingUsers[userAddressData.indexOf(selectedRecord)] = {
      ...selectedRecord,
      cityId: cityId,
      city:
        stateCityOptions[paramData.stateId]?.filter(
          (city) => city.key === Number(cityId)
        ).length > 0
          ? stateCityOptions[paramData.stateId]?.filter(
              (city) => city.key === Number(cityId)
            )[0]?.text
          : paramData.city,
    };
    setUserAddressData(existingUsers);
  };

  const gridLandmarkHandler = (landmarkValue, paramData) => {
    setFocus("landmark");
    setLandmark(landmarkValue);
    let selectedRecord = userAddressData.find(
      (user) => user.addressId == paramData.addressId
    );
    let existingUsers = [...userAddressData];
    existingUsers[userAddressData.indexOf(selectedRecord)] = {
      ...selectedRecord,
      landmark: landmarkValue,
    };
    setUserAddressData(existingUsers);
  };

  const gridAddressHandler = (address, paramData) => {
    setFocus("address");
    let selectedRecord = userAddressData.find(
      (user) => user.addressId == paramData.addressId
    );
    let existingUsers = [...userAddressData];
    existingUsers[userAddressData.indexOf(selectedRecord)] = {
      ...selectedRecord,
      address: address,
    };
    setUserAddressData(existingUsers);
  };

  const removeAddress = async (id) => {
    await axios
      .delete(`${END_POINT.ltsUserURL}/api/user/delete-address/${id}`)
      .then((response) => {
        console.log(response.data);
        if (response.data.message === "Address deleted successfully") {
          NotifyUser(appLables.generic.labels.success, response.data.message);
        }
        resetAddressForm();
        setIsAddressDeatilsLoading(!isAddressDeatilsLoading);
      })
      .catch((error) => console.log(error));
    setFocus("");
  };

  useEffect(() => {
    const data = {};

    // Iterate over stateTypeOptions to create the data structure
    stateTypeOptions.forEach((state) => {
      const { id, state: text, countryId } = state;
      const key = countryId.toString();

      if (!data[key]) {
        data[key] = [];
      }

      data[key].push({
        key: id,
        value: id,
        text,
      });
    });
    setCountryStateList(data);
  }, [stateTypeOptions]);

  useEffect(() => {
    const data = {};

    // Iterate over cityGridData to create the data structure
    cityGridData.forEach((city) => {
      const { id, city: text, stateId } = city;
      const key = stateId.toString();

      if (!data[key]) {
        data[key] = [];
      }

      data[key].push({
        key: id,
        value: id,
        text,
      });
    });

    console.log(data);
    setStateCityOptions(data);
  }, [cityGridData]);

  const editfunction = (event) => {
    console.log("Cell editing started:", event);
  };

  return (
    <div>
      <Tabs
        activeKey={activeTab}
        id="fill-tab-example"
        className="mb-3 tabs"
        fill
        onSelect={(e) => handleTabChange(e)}
      >
        <Tab eventKey="ProfileGrid" title="User Details">
          <div>
            <div
              style={{
                textAlign: "right",
                marginTop: "25px",
                marginRight: "20px",
              }}
            ></div>
          </div>
          <Card className="me-2 mb-3" style={{ marginTop: "10px" }}>
            <Card.Header className="cardHeader">
              <div className="cardHeading">User Details</div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleFilterDetails)}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label> First Name :</label>
                        {/* <span className="classification_star">*</span> */}
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          name="filterFirstName"
                          id="filterFirstName"
                          value={filterFirstName}
                          options={getFirstNamesOptions()}
                          onChange={handleFilterFirstNameChange}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label> Last Name :</label>
                        {/* <span className="classification_star">*</span> */}
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          name="filterLastName"
                          id="filterLastName"
                          value={filterLastName}
                          options={getAllLastNamesOption()}
                          onChange={handleFilterLastNameChange}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={2}>
                    <label> Designation :</label>
                    {/* <span className="classification_star">*</span> */}
                  </Col>
                  <Col md={3}>
                    <MultiSelectDropDown
                      id="multiselectRole"
                      options={multiSelectRoleIdList}
                      updateSelection={multiselectRoleId}
                      selectedValues={multiselectRole}
                      hasSelectAll={true}
                      disableSearch={true}
                      className={
                        multiSelectRoleError
                          ? "error-border-multi-select"
                          : ""
                      }
                      ></MultiSelectDropDown>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    <>
                      <button type="submit" class="compoffApplyButton">
                        Get Details
                      </button>
                      &emsp;
                      <button
                        type="button"
                        class="compoffApplyButton"
                        style={{ marginRight: "7px" }}
                        onClick={() => {
                          resetFilterForm();
                        }}
                      >
                        Reset
                      </button>
                    </>
                  </div>
                </Row>
              </Form>
            </Card.Body>
          </Card>
          <Card className="me-2 mb-3" style={{ marginTop: "10px" }}>
            <Card.Header className="cardHeader">
              <div className="cardHeading">
                User Details
                {`${localStorage.getItem("loggedInRole")}` === "Admin 1" ||
                `${localStorage.getItem("loggedInRole")}` === "Admin 2" ? (
                  <button
                    class="compoffApplyButton"
                    style={{ float: "right", marginTop: "2px" }}
                    type="button"
                    onClick={() => {
                      setUserProfileTabOpen(true);
                      setUserContactTabOpen(false);
                      setUserAddressTabOpen(false);
                      setUserProfileEditMode(false);
                      switchToUserProfile();
                      resetUserProfileForm();
                      resetContactForm();
                      resetAddressForm();
                      handleAddNewUser();
                    }}
                  >
                    Add New User
                  </button>
                ) : null}
              </div>
            </Card.Header>
            <Card.Body>
              {userInfoData.length === 0 ? (
                <Spinner loading={true} />
              ) : (
                <AgGrid
                  height={window.innerHeight - 350}
                  rows={!filterflag ? userInfoData : filteredRowData}
                  columns={userProfileColumnDef}
                  rowHeight={35}
                  headerHeight={40}
                  pagination={true}
                  pageSize={5}
                  showPageSize={true}
                  showSearch={true}
                  defaultColDef={{
                    filter: true,
                    sortable: true,
                    cellStyle: { wordBreak: "break-word" },
                    resizable: true,
                    flex: 1,
                    minWidth: 100,
                    wrapText: true,
                  }}
                />
              )}
            </Card.Body>
          </Card>
        </Tab>
        <Tab
          eventKey="Profile"
          title="User Profile"
          disabled={!userProfileTabOpen}
        >
          <Card className="me-2 mb-3" style={{ marginTop: "40px" }}>
            <Card.Header className="cardHeader">
              <div className="cardHeading">
                {userProfileEditMode ? "Edit User Profile" : "User Profile"}
              </div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleUserProfileSubmit)}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Title:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          name="title"
                          id="title"
                          value={title}
                          options={getTitleList()}
                          onChange={handleTitleChange}
                          disabled={userProfileEditMode}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          First Name:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          id="firstName"
                          placeholder="Enter first name"
                          value={firstName}
                          onChange={handleFirstNameChange}
                          pattern="[A-Za-z ]+"
                          title="Please enter alphabetic characters only"
                          disabled={userProfileEditMode}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Last Name:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          id="lastName"
                          placeholder="Enter last name"
                          value={lastName}
                          onChange={handleLastNameChange}
                          pattern="[A-Za-z ]+"
                          title="Please enter alphabetic characters only"
                          disabled={userProfileEditMode}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Employee Code:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          id="empCode"
                          placeholder="Enter employee code"
                          value={empCode}
                          onChange={handleEmpCodeChange}
                          pattern="[0-9]{1,4}"
                          title="Please enter up to 4 digits"
                          disabled={userProfileEditMode}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Username:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          id="username"
                          placeholder="Enter username"
                          value={username}
                          onChange={handleUsernameChange}
                          pattern="[A-Za-z]+"
                          title="Please enter alphabetic characters only"
                          disabled={userProfileEditMode}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                  <Row>
                      <Col md={4}>
                        <label>
                          Date of Birth:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="date"
                          className="form-control form-control-sm"
                          id="dob"
                          placeholder="Select dob"
                          value={dob}
                          onChange={handleDobChange}
                          max={getCurrentDate()}
                          disabled={userProfileEditMode}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Email:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          id="userEmail"
                          placeholder="Enter Email"
                          value={userEmail}
                          onChange={(e) => handleUserEmailChange(e)}
                          onBlur={handleBlur}
                          onFocus={() => setIsEditingEmail(true)}
                          disabled={userProfileEditMode}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Type:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        {`${localStorage.getItem("loggedInRole")}` ===
                          "Admin 1" ||
                        `${localStorage.getItem("loggedInRole")}` ===
                          "Admin 2" ? (
                          <SearchableDropDown
                            name="type"
                            id="type"
                            value={type}
                            options={getTypeList()}
                            onChange={handleTypeChange}
                          />
                        ) : (
                          <SearchableDropDown
                            name="type"
                            id="type"
                            value={type}
                            options={getTypeList()}
                            onChange={handleTypeChange}
                            disabled={userProfileEditMode}
                          />
                        )}
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Location:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        {`${localStorage.getItem("loggedInRole")}` ===
                          "Admin 1" ||
                        `${localStorage.getItem("loggedInRole")}` ===
                          "Admin 2" ? (
                          <SearchableDropDown
                            name="location"
                            id="location"
                            value={location}
                            options={getLocationList()}
                            onChange={handleLocationChange}
                          />
                        ) : (
                          <SearchableDropDown
                            name="location"
                            id="location"
                            value={location}
                            options={getLocationList()}
                            onChange={handleLocationChange}
                            disabled={userProfileEditMode}
                          />
                        )}
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Department:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        {`${localStorage.getItem("loggedInRole")}` ===
                          "Admin 1" ||
                        `${localStorage.getItem("loggedInRole")}` ===
                          "Admin 2" ? (
                          <SearchableDropDown
                            name="department"
                            id="department"
                            value={department}
                            options={getDepartmentList()}
                            onChange={handleDepartmentChange}
                          />
                        ) : (
                          <SearchableDropDown
                            name="department"
                            id="department"
                            value={department}
                            options={getDepartmentList()}
                            onChange={handleDepartmentChange}
                            disabled={userProfileEditMode}
                          />
                        )}
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Shift Time:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        {`${localStorage.getItem("loggedInRole")}` ===
                          "Admin 1" ||
                        `${localStorage.getItem("loggedInRole")}` ===
                          "Admin 2" ? (
                          <SearchableDropDown
                            name="shiftTime"
                            id="shiftTime"
                            value={shiftTime}
                            options={getShiftTimeList()}
                            onChange={handleShiftTimeIdChange}
                          />
                        ) : (
                          <SearchableDropDown
                            name="shiftTime"
                            id="shiftTime"
                            value={shiftTime}
                            options={getShiftTimeList()}
                            onChange={handleShiftTimeIdChange}
                            disabled={userProfileEditMode}
                          />
                        )}
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Role:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        {`${localStorage.getItem("loggedInRole")}` ===
                          "Admin 1" ||
                        `${localStorage.getItem("loggedInRole")}` ===
                          "Admin 2" ? (
                          <MultiSelectDropDown
                            className={
                              multiSelectRoleError
                                ? "error-border-multi-select"
                                : ""
                            }
                            value={multiSelectRoleList}
                            options={multiSelectRoleIdList}
                            updateSelection={updateMultiselectRoleList}
                            selectedValues={multiSelectRoleList}
                            hasSelectAll={true}
                            disableSearch={true}
                          />
                        ) : (
                          <MultiSelectDropDown
                            className={
                              multiSelectRoleError
                                ? "error-border-multi-select"
                                : ""
                            }
                            value={multiSelectRoleList}
                            options={multiSelectRoleIdList}
                            updateSelection={updateMultiselectRoleList}
                            selectedValues={multiSelectRoleList}
                            hasSelectAll={true}
                            disableSearch={true}
                            disabled={userProfileEditMode}
                          />
                        )}
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Gender:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={2}>
                        <label>
                          <input
                            type="radio"
                            className="form-check-input"
                            name="gender"
                            id="gender"
                            value="Male"
                            checked={gender === "Male"}
                            onChange={handleGenderChange}
                            disabled={userProfileEditMode}
                          />{" "}
                          Male
                        </label>
                      </Col>
                      <Col md={2}>
                        <label>
                          <input
                            type="radio"
                            className="form-check-input"
                            name="gender"
                            id="gender"
                            value="Female"
                            checked={gender === "Female"}
                            onChange={handleGenderChange}
                            disabled={userProfileEditMode}
                          />{" "}
                          Female
                        </label>
                      </Col>
                      <Col md={2}>
                        <label>
                          <input
                            type="radio"
                            className="form-check-input"
                            name="gender"
                            id="gender"
                            value="Others"
                            checked={gender === "Others"}
                            onChange={handleGenderChange}
                            disabled={userProfileEditMode}
                          />{" "}
                          Others
                        </label>
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    

                    <Row>
                      <Col md={4}>
                        <label>
                          Date of Joining:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="date"
                          className="form-control form-control-sm"
                          id="joiningDate"
                          placeholder="Select joining date"
                          value={joiningDate}
                          onChange={handleJoiningDateChange}
                          disabled={userProfileEditMode}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Marital Status:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={2}>
                        <label>
                          <input
                            type="radio"
                            className="form-check-input"
                            name="maritalStatus"
                            id="maritalStatus"
                            value="MARRIED"
                            checked={maritalStatus === "MARRIED"}
                            onChange={handleMaritalStatusChange}
                          />{" "}
                          Married
                        </label>
                      </Col>
                      <Col md={4}>
                        <label>
                          <input
                            type="radio"
                            className="form-check-input"
                            name="maritalStatus"
                            id="maritalStatus1"
                            value="UNMARRIED"
                            checked={maritalStatus === "UNMARRIED"}
                            onChange={handleMaritalStatusChange}
                          />{" "}
                          Unmarried
                        </label>
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {userProfileEditMode ? (
                      <button
                        className="compoffApplyButton"
                        onClick={() => {
                          setUserProfileEditButtonClicked(true);
                        }}
                      >
                        Update
                      </button>
                    ) : (
                      <button
                        type="submit"
                        className="compoffApplyButton"
                        onClick={() => setUserProfileSubmitButtonClicked(true)}
                      >
                        Save
                      </button>
                    )}
                    &emsp;
                    <button
                      type="button"
                      className="compoffApplyButton"
                      onClick={resetUserProfileForm}
                    >
                      Reset
                    </button>
                  </div>
                </Row>
              </Form>
            </Card.Body>
          </Card>
        </Tab>
        <Tab
          eventKey="Contact"
          title="Contact Details"
          disabled={!userContactTabOpen}
        >
          <Card className="me-2 mb-3" style={{ marginTop: "40px" }}>
            <Card.Header className="cardHeader">
              <div className="cardHeading">User Contact Details</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 350}
                rows={userContactData}
                columns={userContactColumnDef}
                rowHeight={45}
                headerHeight={40}
                defaultColDef={{
                  filter: true,
                  sortable: true,
                  cellStyle: { wordBreak: "break-word" },
                  resizable: true,
                  flex: 1,
                  minWidth: 100,
                  wrapText: true,
                }}
              />
            </Card.Body>
          </Card>
        </Tab>
        <Tab
          eventKey="Address"
          title="Address Details"
          disabled={!userAddressTabOpen}
        >
          <Card className="me-2 mb-3" style={{ marginTop: "40px" }}>
            <Card.Header className="cardHeader">
              <div className="cardHeading">User Address Details</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                ref={gridRef}
                height={window.innerHeight - 350}
                rows={userAddressData}
                columns={userAddressColumnDef}
                editType={"fullRow"}
                onCellEditingStarted={editfunction()}
                rowHeight={45}
                headerHeight={40}
                rowSelection={"single"}
                selectionChanged={onSelectionChange}
                getRowNodeId={getRowNodeId}
                isRowSelectable={isRowSelectable}
                defaultColDef={{
                  filter: true,
                  sortable: true,
                  cellStyle: { wordBreak: "break-word" },
                  resizable: true,
                  flex: 1,
                  minWidth: 100,
                  wrapText: true,
                }}
              />
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
      <Spinner loading={isLoading} />
      <Modal
        id="delete"
        show={showPopup}
        onHide={() => setShowPopup(false)}
        centered
      >
        <ModalHeader>User status</ModalHeader>
        <ModalBody className="p-3">
          <text>
            {enabledUser
              ? "Are you sure you want to enable this user?"
              : "Are you sure you want to disable this user?"}
          </text>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={handleConfirmActiveUser}
          >
            Yes
          </Button>
          <Button variant="primary" size="xs" onClick={handleCancelActiveUser}>
            No
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
export default UserContactDetails;
