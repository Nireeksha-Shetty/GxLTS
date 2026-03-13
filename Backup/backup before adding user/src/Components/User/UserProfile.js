import React, { useEffect, useState } from "react";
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
  const [title, setTitle] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [empCode, setEmpCode] = useState("");
  const [username, setUsername] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [location, setLocation] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState({});
  const [locationList, setLocationList] = useState([]);
  const [department, setDepartment] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState({});
  const [departmentList, setDepartmentList] = useState([]);
  const [shiftTime, setShiftTime] = useState([]);
  const [selectedShiftTime, setSelectedShiftTime] = useState({});
  const [shiftTimeList, setShiftTimeList] = useState([])
  const [roleId, setRoleId] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState({});
  const [roleIdList, setRoleIdList] = useState([]);
  const [gender, setGender] = useState("");
  const [dob, setDob] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [userId, setUserId] = useState("");
  const [newUserId, setNewUserId] = useState("")
  const [contactId, setContactId] = useState("");
  const [addressId, setAddressId] = useState("");
  const [contactEditbuttonClicked, setContactEditbuttonClicked] =
    useState(false);
  const [contactSavebuttonClicked, setContactSavebuttonClicked] =
    useState(false);
  const [addressEditbuttonClicked, setAddressEditbuttonClicked] =
    useState(false);
  const [addressSavebuttonClicked, setAddressSavebuttonClicked] =
    useState(false);
  const [userProfileSubmitButtonClicked, setUserProfileSubmitButtonClicked] =
    useState(false);
  const [userProfileEditButtonClicked, setUserProfileEditButtonClicked] =
    useState(false);
  const [contactTypeOptions, setContactTypeOptions] = useState([
    { id: 1, title: "Mobile" },
    { id: 2, title: "Phone" }
  ]);
  const [emailTypeOptions, setEmailTypeOptions] = useState([
    { id: 1, title: "Primary" },
    { id: 2, title: "Secondary" }
  ]);
  const [addressTypeOptions, setAddressTypeOptions] = useState([
    { id: 1, title: "Permanent" },
    { id: 2, title: "Current" }
  ]);
  const [titleList, setTitleList] = useState([
    { id: 1, title: "Mr." },
    { id: 2, title: "Mrs." },
    { id: 3, title: "Miss" }
  ]);
  const [userInfoData, setUserInfoData] = useState([]);
  const [userAddressData, setUserAddressData] = useState([]);
  const [userContactData, setUserContactData] = useState([]);
  const [activeId, setActiveId] = useState();
  const [selectedRow, setSelectedRow] = useState([]);
  const [isUserActive, setIsUserActive] = useState(true);
  const [userProfileEditMode, setUserProfileEditMode] = useState(false);
  const [enabledUser, setEnabledUser] = useState();
  const [showPopup, setShowPopup] = useState(false);
  const [stateTypeOptions, setStateTypeOptions] = useState([]);
  const [countryTypeOptions, setCountryTypeOptions] = useState([]);
  const [cityTypeOptions, setCityTypeOptions] = useState([]);
  const [isOver18, setIsOver18] = useState(false);
  const [userProfileTabOpen, setUserProfileTabOpen] = useState(false);
  const [userContactTabOpen, setUserContactTabOpen] = useState(false);
  const [userAddressTabOpen, setUserAddressTabOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('ProfileGrid');
  const [isContactDeatilsLoading, setIsContacDetailsLoading] = useState(false)
  const [isAddressDeatilsLoading, setIsAddressDeatilsLoading] = useState(false)

  const { handleSubmit } = useForm({});

  const resetUserProfileForm = () => {
    setUserProfileEditMode(false);
    setFirstName("");
    setLastName("");
    setUsername("");
    setTitle("");
    setEmpCode("");
    setJoiningDate("");
    setLocation("");
    setDepartment("");
    setShiftTime("");
    setRoleId("");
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
  const resetContactFormErrors = () => {
    setErrorFields({
      contactNo: false,
      contactType: false,
      email: false,
      emailType: false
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
  const handleUserProfileSubmit = async () => {
    if (validateUserProfileForm()) {
      if (userProfileSubmitButtonClicked) {
        const data = {
          title: selectedTitle.value,
          firstName: firstName,
          lastName: lastName,
          empCode: empCode,
          username: username,
          joiningDate: joiningDate,
          gender: gender,
          dob: dob,
          maritalStatusValue: maritalStatus,
          enabled: isUserActive,
          officeLocation: {
            id: selectedLocation.value
          },
          userDept: {
            id: selectedDepartment.value
          },
          userRole: [{
            id: selectedRoleId.value
          }],
          userShift: {
            id: selectedShiftTime.value
          }
        };
        await axios
          .post(`${END_POINT.ltsUserURL}/api/user/add-user/123`, data)
          .then((response) => {
            if (response.data.message === "User created successfully") {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetUserProfileForm();
              setUserContactTabOpen(true);
              setUserAddressTabOpen(true);
              setNewUserId(response.data.id)
              setLoad(!load);
            }
          })
          .catch((error) => {
            NotifyUser(
              appLables.generic.labels.error,
              error.response.data.message
            )
          });
      }
      if (userProfileEditButtonClicked) {
        const data = {
          title: title,
          firstName: firstName,
          lastName: lastName,
          empCode: empCode,
          username: username,
          joiningDate: joiningDate,
          gender: gender,
          dob: dob,
          maritalStatusValue: maritalStatus,
          enabled: isUserActive,
          officeLocation: {
            id: location
          },
          userDept: {
            id: department
          },
          userRole: [{
            id: roleId
          }],
          userShift: {
            id: shiftTime
          },
          updatedBy: '123'
        };
        await axios
          .put(`${END_POINT.ltsUserURL}/api/user/update-user/${userId}`, data)
          .then((response) => {
            console.log(response.data.message, "success");
            if (response.data.message === "User Profile updated successfully") {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetUserProfileForm();
              setUserProfileEditMode(false);
              setLoad(!load);
            }
          })
          .catch((error) =>
            NotifyUser(
              appLables.generic.labels.error,
              error.response.data.message
            ));
      }
    }
  };
  const handleAddContact = async () => {
    if (validateAddContactForm()) {
      if (contactSavebuttonClicked) {
        const data = {
          contactNo: contactNo,
          contactType: contactType,
          email: email,
          emailType: emailType,
          userId: newUserId ? newUserId : userId
        };
        await axios
          .post(
            `${END_POINT.ltsUserURL}/api/user/add-contact-details/123`,
            data
          )
          .then((response) => {
            NotifyUser(appLables.generic.labels.success, response.data.message);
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
        setIsContacDetailsLoading(!isContactDeatilsLoading)
      }
      if (contactEditbuttonClicked) {
        const data = {
          contactNo: contactNo,
          contactType: contactType,
          email: email,
          emailType: emailType,
          updatedBy: "123",
        };
        await axios
          .put(
            `${END_POINT.ltsUserURL}/api/user/update-contact-details/${contactId}`,
            data
          )
          .then((response) => {
            NotifyUser(
              appLables.generic.labels.success,
              response.data.message
            );
            resetContactForm();
            setContactEditbuttonClicked(false);
            setIsContacDetailsLoading(!isContactDeatilsLoading)
          })
          .catch((error) => {
            NotifyUser(
              appLables.generic.labels.error,
              error.response.data.message
            );
          });
      }
    }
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
          userId: newUserId ? newUserId : userId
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
        setIsAddressDeatilsLoading(!isAddressDeatilsLoading)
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
          {
            NotifyUser(appLables.generic.labels.success, response.data.message);
          }
          resetAddressForm();
        })
        .catch((error) => {
          NotifyUser(
            appLables.generic.labels.error,
            error.response.data.message
          );
        });
      setAddressSavebuttonClicked(false);
      setIsAddressDeatilsLoading(!isAddressDeatilsLoading)
    }
  };
  const validateUserProfileForm = (status) => {
    let isValid = true;
    if (status === "reset") {
      setErrorFields({
        title: false,
        firstName: false,
        lastName: false,
        empCode: false,
        username: false,
        joiningDate: false,
        location: false,
        department: false,
        shiftTime: false,
        roleId: false,
        gender: false,
        dob: false,
        maritalStatus: false,
      });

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
      location === "" ||
      department === "" ||
      locationList === "" ||
      shiftTime === "" ||
      roleId === "" ||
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
      if (roleId === "") {
        errorFields.roleId = true;
        console.log("roleId has an error");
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
          element.classList.remove("error-border"); // Remove the class for fields with errorFields set to false
        }
      }
    });
    return isValid;
  };
  const validateAddContactForm = () => {
    let isValid = true;
    if (contactNo === "" || contactType === "" || email === "" || emailType === "") {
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
  }
  const getShiftTimeList = () => {
    let optionSource = [];
    shiftTimeList.map((shift) => {
      optionSource.push({
        key: shift.id,
        value: shift.id,
        text: shift.shiftName + " ( " + shift.startTime + " - " + shift.endTime + " )",
      });
    });
    return optionSource;
  }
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
  }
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
  const getStateOptions = () => {
    let optionSource = [];
    stateTypeOptions.map((state) => {
      optionSource.push({
        key: state.id,
        value: state.id,
        text: state.state,
      });
    });
    return optionSource;
  };
  const getCityOptions = () => {
    let optionSource = [];
    cityTypeOptions.map((city) => {
      optionSource.push({
        key: city.id,
        value: city.id,
        text: city.city,
      });
    });
    return optionSource;
  };
  const countryHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, country: false });
      setCountry(data.value);
    }
  };
  const stateHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, state: false });
      setState(data.value);
    }
  };
  const cityHandler = (e, data) => {
    if (data.value) {
      setErrorFields({ ...errorFields, city: false });
      setCity(data.value);
    }
  };
  const handleActiveUser = async (e, data) => {
    // setEnabledUser(e.target.checked ? true : false);
    setEnabledUser(data.enabled ? false: true)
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
      if(response.data.message=="User Profile updated successfully"){
      NotifyUser(appLables.generic.labels.success, response.data.message);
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
  const getContactTypeOptions = () => {
    let optionsSource = [];
    contactTypeOptions.map((contact) =>
      optionsSource.push({
        key: contact.id,
        value: contact.title,
        text: contact.title,
      })
    );
    return optionsSource;
  };
  const getEmailTypeOptions = () => {
    let optionsSource = [];
    emailTypeOptions.map((email) =>
      optionsSource.push({
        key: email.id,
        value: email.title,
        text: email.title,
      })
    );
    return optionsSource;
  };
  const contactTypeHandler = (e, data) => {
    if (data.value) {
      setContactType(data.value);
      setErrorFields({ ...errorFields, contactType: false });
      const element = document.getElementById("contactType");
      element.classList.remove("error-border");
    }
  };
  const emailTypeHandler = (e, data) => {
    if (data.value) {
      setEmailType(data.value);
      setErrorFields({ ...errorFields, emailType: false });
      const element = document.getElementById("emailType");
      element.classList.remove("error-border");
    }
  };
  const getAddressTypeOptions = () => {
    let optionsSource = [];
    addressTypeOptions.map((address) =>
      optionsSource.push({
        key: address.id,
        value: address.title,
        text: address.title,
      })
    );
    return optionsSource;
  };
  const addressTypeHandler = (e, data) => {
    if (data.value) {
      setAddressType(data.value);
      setErrorFields({ ...errorFields, addressType: false });
      const element = document.getElementById("addressType");
      element.classList.remove("error-border");
    }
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
  const handleJoiningDateChange = (e) => {
    setJoiningDate(e.target.value);
    setErrorFields({ ...errorFields, joiningDate: false });
    const element = document.getElementById("joiningDate");
    element.classList.remove("error-border");
  };
  const getLocationList = () => {
    let optionSource = [];
    locationList.map((title) => {
      optionSource.push({
        key: title.id,
        value: title.id,
        text: title.location,
      });
    });
    return optionSource;
  }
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
  }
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
  }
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
  }
  const handleGenderChange = (e) => {
    setGender(e.target.value);
    setErrorFields({ ...errorFields, gender: false });
    const element = document.getElementById("gender");
    element.classList.remove("error-border");
  };
  const handleDobChange = (e) => {
    const selectedDate = e.target.value;
    setDob(selectedDate);
    setErrorFields({ ...errorFields, dob: false });
    const element = document.getElementById("dob");
    element.classList.remove("error-border");
    // if (selectedDate <= getCurrentDate()) {
    //   setDob(selectedDate);
    // }
    // const today = new Date();
    // const birthDate = new Date(selectedDate);
    // let age = today.getFullYear() - birthDate.getFullYear();
    // const monthDiff = today.getMonth() - birthDate.getMonth();
    // if (
    //   monthDiff < 0 ||
    //   (monthDiff === 0 && today.getDate() < birthDate.getDate())
    // ) {
    //   age--;
    // }
    // setIsOver18(age >= 18);
    // if (!isOver18) {
    //   const element = document.getElementById("dob");
    //   element.classList.remove("error-border");
    //   NotifyUser(appLables.generic.labels.error, "Age must be above 18");
    // }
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
  const contactNumberHandler = (e) => {
    let phoneNumberRegex = /^[0-9-+() ]{0,15}$/;
    if (phoneNumberRegex.test(e?.target?.value)) {
      setContactNo(e?.target?.value);
    }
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
  }
  const switchToUserProfile = () => {
    handleTabChange('Profile');
  };
  const handleTabChange = (key) => {
    if (activeTab === 'ProfileGrid') {
      setActiveTab('Profile');
    } else {
      setActiveTab(key);
      /* resetUserProfileForm();
      resetContactForm();
      resetAddressForm();
      if(key === 'ProfileGrid'){
        setUserProfileTabOpen(false);
        setUserContactTabOpen(false);
        setUserAddressTabOpen(false);
      } */
    }
  }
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
    if (country) {
      const getAllStateTypes = async () => {
        await axios
          .get(`${END_POINT.ltsUserURL}/api/get-all-state/${country}`)
          .then((response) => {
            setStateTypeOptions(response.data.data);
          })
          .catch((error) => console.log(error));
      };
      getAllStateTypes();
    }
  }, [country]);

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
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-Office-Location`)
        .then((response) => {
          setLocationList(response.data.data);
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
    }
    const getAllRolesList = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/api/user/get-all-role`)
        .then((response) => {
          setRoleIdList(response.data.data);
        })
        .catch((error) => console.error(error));
    }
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
          `${END_POINT.ltsUserURL}/api/user/get-all-users`
        );
        let userDataList = [];
        response.data.data.map((item) => {
          let userData = {
            userId: item.id,
            title: item.title,
            firstName: item.firstName,
            lastName: item.lastName,
            empCode: item.empCode,
            username: item.username,
            joiningDate: item.joiningDate,
            location: item.location,
            department: item.department,
            role: item.role,
            shiftTime: item.shiftTime,
            gender: item.gender,
            dob: item.dob,
            maritalStatus: item.maritalStatusValue,
            enabled: item.enabled,
          };
          userDataList.push(userData);
        });
        setUserInfoData(userDataList);
      } catch (error) {
        NotifyUser(appLables.generic.labels.error, "Failed to get user");
      }
      setIsLoading(false);
    };
    getUserInfoData();
  }, [load]);

  useEffect(() => {
    setIsLoading(true);
    const getAllContactDetailsByUserId = async () => {
      setIsLoading(true)
      try {
        const response = await apiGet(
          `${END_POINT.ltsUserURL}/api/user/get-contact-details/${userProfileSubmitButtonClicked ? newUserId : userId}`
        );
        if (response != null) {
          let userDataList = [];
          response.data.map((item) => {
            let userData = {
              contactId: item.id,
              userId: item.userId,
              contactNo: item.contactNo,
              emailType: item.emailType,
              contactType: item.contactType,
              email: item.email
            };
            userDataList.push(userData);
          });
          setUserContactData(userDataList);
        }
        setIsLoading(false)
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
      setIsLoading(true)

      try {
        const response = await apiGet(
          `${END_POINT.ltsUserURL}/api/user/get-address-details/${userProfileSubmitButtonClicked ? newUserId : userId}`
        );
        if (response.data != null) {
          let userDataList = [];
          response.data.map((item) => {
            let userData = {
              addressId: item.id,
              addressType: item.addressType,
              country: item.country.country,
              countryid:item.country.id,
              state: item.state.state,
              stateId:item.state.id,
              city: item.city.city,
              cityId: item.city.id,
              landmark: item.landmark,
              address: item.address
            };
            userDataList.push(userData);
          });
          setUserAddressData(userDataList);
        }
      } catch (error) {
        console.error(error);
      }
      setIsLoading(false);
    };
    getAllAddressDetailsByUserId();
  }, [userId, isAddressDeatilsLoading, addressSavebuttonClicked]);

  const handleSelectedRow = (selectedProfile) => {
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
    setRoleId(selectedProfile.role.roleId);
    setDob(selectedProfile.dob);
    setGender(selectedProfile.gender);
    setMaritalStatus(selectedProfile.maritalStatus);
    setIsUserActive(selectedProfile.enabled);
  };
  const userProfileColumnDef = [
    {
      headerName: "Employee Code",
      field: "empCode",
    },
    {
      headerName: "First Name",
      field: "firstName",
    },
    {
      headerName: "Last Name",
      field: "lastName",
    },
    /*  {
       headerName: "User Id",
       field: "userId",
     }, */
    {
      headerName: "Username",
      field: "username",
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
                  console.log(params.data)
                  handleActiveUser(e, params.data);
                  setUserId(params.data.userId)
                }
                }
              />
              <span class="slider round"></span>
            </label>
          </div>
        );
      },
    },
  ];
  const userContactColumnDef = [
    /* {
      headerName: "User Id",
      field: "userId",
    }, */
    {
      headerName: "Contact No",
      field: "contactNo",
    },
    {
      headerName: "Contact Type",
      field: "contactType",
    },
    {
      headerName: "Email",
      field: "email",
    },
    {
      headerName: "Email Type",
      field: "emailType",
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
                setContactId(params.data.contactId);
                setContactNo(params.data.contactNo);
                setContactType(params.data.contactType);
                setEmail(params.data.email);
                setEmailType(params.data.emailType);
                setContactEditbuttonClicked(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];
  const userAddressColumnDef = [
    /*  {
       headerName: "User Id",
       field: "userId",
     }, */
    {
      headerName: "Address Type",
      field: "addressType",
    },
    {
      headerName: "Country",
      field: "country",
    },
    {
      headerName: "State",
      field: "state",
    },
    {
      headerName: "City",
      field: "city",
    },
    {
      headerName: "Landmark",
      field: "landmark",
    },
    {
      headerName: "Address",
      field: "address",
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
                console.log("params.data", params.data)
                setAddressId(params.data.addressId);
                setAddressType(params.data.addressType);
                setCountry(params.data.countryid);
                setState(params.data.stateId);
                setCity(params.data.cityId);
                setLandmark(params.data.landmark);
                setAddress(params.data.address);
                setAddressEditbuttonClicked(true);
              }}
            ></i>
          </div>
        );
      },
    },
  ];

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
          <div
            style={{
              textAlign: "right",
              marginTop: "25px",
              marginRight: "20px",
            }}
          >
            <button
              class="compoffApplyButton"
              type="button"
              onClick={() => {
                setUserProfileTabOpen(true);
                setUserContactTabOpen(false);
                setUserAddressTabOpen(false);
                switchToUserProfile();
                resetUserProfileForm();
                resetContactForm();
                resetAddressForm();
              }}
            >
              Add New User
            </button>
          </div>
          <Card className="me-2 mb-3" style={{ marginTop: "10px" }}>
            <Card.Header className="cardHeader">
              <div className="cardHeading">User Details</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 350}
                rows={userInfoData}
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
                          pattern="[A-Za-z]+"
                          title="Please enter alphabetic characters only"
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
                          pattern="[A-Za-z]+"
                          title="Please enter alphabetic characters only"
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
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Joining Date:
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
                          Location:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          name="location"
                          id="location"
                          value={location}
                          options={getLocationList()}
                          onChange={handleLocationChange}
                        />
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
                        <SearchableDropDown
                          name="department"
                          id="department"
                          value={department}
                          options={getDepartmentList()}
                          onChange={handleDepartmentChange}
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
                          Shift Time:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          name="shiftTime"
                          id="shiftTime"
                          value={shiftTime}
                          options={getShiftTimeList()}
                          onChange={handleShiftTimeIdChange}
                        />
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
                        <SearchableDropDown
                          name="roleId"
                          id="roleId"
                          value={roleId}
                          options={getRoleIdList()}
                          onChange={handleRoleIdChange}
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
                        onClick={() => setUserProfileEditButtonClicked(true)}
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
          <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
            <Card.Header className=" cardHeader">
              <div className="cardHeading">
                {contactEditbuttonClicked
                  ? "Edit Contact Details"
                  : "Add Contact Details"}
              </div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleAddContact)}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>Contact Type :</label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          className="form-control form-control-sm"
                          name="contactType"
                          id="contactType"
                          value={contactType}
                          options={getContactTypeOptions()}
                          onChange={contactTypeHandler}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label> Contact No :</label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="contactNo"
                          name="contactNo"
                          value={contactNo}
                          placeholder="Enter Contact No"
                          onChange={(e) => {
                            contactNumberHandler(e);
                            setErrorFields({
                              ...errorFields,
                              contactNo: false,
                            });
                            const element =
                              document.getElementById("contactNo");
                            element.classList.remove("error-border");
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>Email Type :</label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          className="form-control form-control-sm"
                          name="emailType"
                          id="emailType"
                          value={emailType}
                          options={getEmailTypeOptions()}
                          onChange={emailTypeHandler}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>Email :</label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="email"
                          name="email"
                          value={email}
                          placeholder="Enter the Email"
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setErrorFields({
                              ...errorFields,
                              email: false,
                            });
                            const element = document.getElementById("email");
                            element.classList.remove("error-border");
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {contactEditbuttonClicked ? (
                      <>
                        <button
                          type="submit"
                          class="compoffApplyButton"
                          onClick={() => {
                            setContactEditbuttonClicked(true);
                          }}
                        >
                          Update
                        </button>
                        &emsp;
                        <button
                          type="button"
                          class="compoffApplyButton"
                          onClick={resetContactForm}
                        >
                          Reset
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="submit"
                          class="compoffApplyButton"
                          onClick={() => {
                            setContactSavebuttonClicked(true);
                          }}
                        >
                          Save
                        </button>
                        &emsp;
                        <button
                          type="button"
                          class="compoffApplyButton"
                          onClick={() => {
                            resetContactForm();
                          }}
                        >
                          Reset
                        </button>
                      </>
                    )}
                  </div>
                </Row>
              </Form>
            </Card.Body>
          </Card>
          <Card className="me-2 mb-3" style={{ marginTop: "40px" }}>
            <Card.Header className="cardHeader">
              <div className="cardHeading">User Contact Details</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 350}
                rows={userContactData}
                columns={userContactColumnDef}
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
            </Card.Body>
          </Card>
        </Tab>
        <Tab
          eventKey="Address"
          title="Address Details"
          disabled={!userAddressTabOpen}
        >
          <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
            <Card.Header className=" cardHeader">
              <div className="cardHeading">
                {addressEditbuttonClicked
                  ? "Edit Address Details"
                  : "Add Address Details"}
              </div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleAddAddress)}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>Address Type :</label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          className="form-control form-control-sm"
                          name="addressType"
                          id="addressType"
                          value={addressType}
                          options={getAddressTypeOptions()}
                          onChange={addressTypeHandler}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>Country :</label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          className="form-control form-control-sm"
                          name="country"
                          id="country"
                          value={country}
                          options={getcountryOptions()}
                          onChange={countryHandler}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>State :</label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          className="form-control form-control-sm"
                          name="state"
                          id="state"
                          value={state}
                          options={getStateOptions()}
                          onChange={stateHandler}
                          disabled={!country}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>City :</label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          className="form-control form-control-sm"
                          name="city"
                          id="city"
                          value={city}
                          options={getCityOptions()}
                          onChange={cityHandler}
                          disabled={!state}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>Landmark :</label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="landmark"
                          name="landmark"
                          value={landmark}
                          placeholder="Enter the Landmark"
                          onChange={(e) => {
                            setLandmark(e.target.value);
                            setErrorFields({
                              ...errorFields,
                              landmark: false,
                            });
                            const element = document.getElementById("landmark");
                            element.classList.remove("error-border");
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>Address :</label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <textarea
                          className="h-100 description rows={4}"
                          id="address"
                          name="address"
                          value={address}
                          onChange={(e) => {
                            setAddress(e.target.value);
                            setErrorFields({
                              ...errorFields,
                              address: false,
                            });
                            const element = document.getElementById("address");
                            element.classList.remove("error-border");
                          }}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {addressEditbuttonClicked ? (
                      <>
                        <button
                          class="compoffApplyButton"
                          type="submit"
                          onClick={() => {
                            setAddressEditbuttonClicked(true);
                          }}
                        >
                          Update
                        </button>
                        &emsp;
                        <button
                          class="compoffApplyButton"
                          type="button"
                          onClick={resetAddressForm}
                        >
                          Reset
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          class="compoffApplyButton"
                          type="submit"
                          onClick={() => {
                            setAddressSavebuttonClicked(true);
                          }}
                        >
                          Save
                        </button>
                        &emsp;
                        <button
                          type="button"
                          class="compoffApplyButton"
                          onClick={resetAddressForm}
                        >
                          Reset
                        </button>
                      </>
                    )}
                  </div>
                </Row>
              </Form>
            </Card.Body>
          </Card>
          <Card className="me-2 mb-3" style={{ marginTop: "40px" }}>
            <Card.Header className="cardHeader">
              <div className="cardHeading">User Address Details</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 350}
                rows={userAddressData}
                columns={userAddressColumnDef}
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
