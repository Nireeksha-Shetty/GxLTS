import React, { useEffect, useState } from "react";
import { Card, Col, Form, Row, Tab, Tabs } from "react-bootstrap";
import AgGrid from "../AgGrid/AgGrid";
import axios from "axios";
import NotifyUser from "../Notifications/NotifyUser";
import { appLables } from "../../LabelConfig";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import { useForm } from "react-hook-form";
import Spinner from "../Spinner/Spinner";
import END_POINT from "../../END_POINT";

function UserContactDetails() {
  const [contactNo, setContactNo] = useState("");
  const [contactType, setContactType] = useState("");
  const [email, setEmail] = useState("");
  //const [emailType, setEmailType] = useState("");
  const [addressType, setAddressType] = useState("");
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [landmark, setLandmark] = useState("");
  const [address, setAddress] = useState("");
  const [contactEditbuttonClicked, setContactEditbuttonClicked] = useState(false);
  const [contactSavebuttonClicked, setContactSavebuttonClicked] = useState(false);
  const [addressEditbuttonClicked, setAddressEditbuttonClicked] = useState(false);
  const [addressSavebuttonClicked, setAddressSavebuttonClicked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [load, setLoad] = useState(false);
  const [errorFields, setErrorFields] = useState({});
  const [contactTypeOptions, setContactTypeOptions] = useState([
    { id: 1, title: "Mobile" },
    { id: 2, title: "Phone" },
  ]);
  const [addressTypeOptions, setAddressTypeOptions] = useState([
    { id: 1, title: "Permanent" },
    { id: 2, title: "Temporary" },
  ]);
  const [selectedTitle, setSelectedTitle] = useState({});
  const [title, setTitle] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [empCode, setEmpCode] = useState("");
  const [username, setUsername] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [gender, setGender] = useState("");
  const [dob, setDob] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [titleList, setTitleList] = useState([
    { id: 1, title: "Mr." },
    { id: 2, title: "Mrs." },
    { id: 3, title: "Miss" },
  ]);
  const [userInfoData, setUserInfoData] = useState([]);
  const [activeId, setActiveId] = useState();
  const [selectedRow, setSelectedRow] = useState([]);
  const [isUserActive, setIsUserActive] = useState(true);
  const [userProfileEditMode, setUserProfileEditMode] = useState(false);
  const [enabledUser, setEnabledUser] = useState();
  const [showPopup, setShowPopup] = useState(false);
  const [userProfileSubmitButtonClicked, setUserProfileSubmitButtonClicked] = useState(false);
  const [userProfileEditButtonClicked, setUserProfileEditButtonClicked] = useState(false);
  const [stateTypeOptions, setStateTypeOptions] = useState([]);
  const [contryTypeOptions, setContryTypeOptions] = useState([]);

  const { handleSubmit } = useForm({});

  const resetContactForm = () => {
    console.log("resetContactForm--------------")
    setContactEditbuttonClicked(false);
    setContactNo("");
    setContactType("");
    setEmail("");
    //setEmailType("");
    console.log("resetContactForm--------[[")
    resetContactFormErrors();
  };

  const resetContactFormErrors = () => {
    console.log("resetContactForm")
    console.log("ErrorFields", errorFields)
    setErrorFields({
      contactNo: false,
      contactType: false,
      email: false,
    });
    const fields = [
      "contactNo",
      "contactType",
      "email"
    ];
    console.log("ErrorFields", errorFields)
    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        console.log(element)
        element.classList.remove("error-border");
      }
    });
    // Reset error fields
  }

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
      "address"
    ];
    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  }

  const handleAddContact = async () => {
    if (contactSavebuttonClicked) {
      if (validateAddContactForm()) {
        const data = {};
        console.log(data);
        await axios
          .post(`${END_POINT.ltsUserURL}/api/user/add-contact-details/{empCode}`, data)
          .then((response) => {
            NotifyUser(
              appLables.generic.labels.success,
              response.data.data.message
            );
            resetContactForm();
          })
          .catch((error) => {
            NotifyUser(appLables.generic.labels.error, error);
          });
        setContactSavebuttonClicked(false);
      }
    }
    if (contactEditbuttonClicked) {
      const data = {
        contactNo:contactNo,
        contactType:contactType,
        email:email,
        updatedBy:"3580"
      };
      console.log(data);
      await axios
        .post(
          `${END_POINT.ltsUserURL}/api/user/update-contact-details/{empCode}`,
          data
        )
        .then((response) => {
          NotifyUser(
            appLables.generic.labels.success,
            response.data.data.message
          );
          resetContactForm();
        })
        .catch((error) => {
          console.log(error);
          NotifyUser(appLables.generic.labels.error, error);
        });
      setContactEditbuttonClicked(false);
    }
  };

  const handleAddAddress = async () => {
    if (addressSavebuttonClicked) {
      console.log("addressSavebuttonClicked", addressSavebuttonClicked)
      if (validateAddAddressForm()) {
        const data = {};
        console.log(data);
         await axios
           .post(`${END_POINT.ltsUserURL}/api/user/add-address-details/{empCode}`, data)
           .then((response) => {
             NotifyUser(
               appLables.generic.labels.success,
               response.data.data.message
             );
             resetContactForm();
           })
           .catch((error) => {
             console.log(error);
             NotifyUser(appLables.generic.labels.error, error);
           }); 
        setAddressEditbuttonClicked(false);
      }
    }
    if (addressEditbuttonClicked) {
      const data = {
        addressType:addressType,
        country:country,
        state:state,
        city:city,
        landmark:landmark,
        address:address,
        updatedBy:"3580"
      };
       console.log(data);
       await axios
         .post(`${END_POINT.ltsUserURL}/api/user/update-address-details/{empCode}`, data)
         .then((response) => {
           console.log(response);
           {
             NotifyUser(appLables.generic.labels.success, response.data.message);
           }
           resetContactForm();
         })
         .catch((error) => console.log(error)); 
      setAddressSavebuttonClicked(false);
    }
  };

  const validateAddContactForm = () => {
    let isValid = true;
    if (contactNo === "" || contactType === "" || email === "") {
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

  const columnDefs = [
    {
      headerName: "Title",
      field: "title",
    },
    {
      headerName: "First Name",
      field: "firstName",
    },
    {
      headerName: "Last Name",
      field: "lastName",
    },
    {
      headerName: "Employee Code",
      field: "empCode",
    },
    {
      headerName: "Username",
      field: "username",
    },
    {
      headerName: "Joining Date",
      field: "joiningDate",
    },
    {
      headerName: "Gender",
      field: "gender",
    },
    {
      headerName: "DOB",
      field: "dob",
    },
    {
      headerName: "Marital Status",
      field: "maritalStatus",
    },
    {
      headerName: "Contact No",
      field: "ContactNo",
    },
    {
      headerName: "Contact Type",
      field: "ContactType",
    },
    {
      headerName: "Email",
      field: "Email",
    },
    {
      headerName: "Address Type",
      field: "AddressType",
    },
    {
      headerName: "Country",
      field: "Country",
    },
    {
      headerName: "State",
      field: "State",
    },
    {
      headerName: "City",
      field: "City",
    },
    {
      headerName: "Landmark",
      field: "Landmark",
    },
    {
      headerName: "Address",
      field: "Address",
    },
    {
      headerName: "Action",
      cellRenderer: (params) => {
        return (
          <div>
            <i
              class="fa fa-edit"
              style={{ marginRight: "20px", cursor: "pointer" }}
              aria-hidden="true"
              onClick={(e) => {
                console.log("selected profile : ", params.data);
                if(userProfileSubmitButtonClicked) {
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
                checked={params.data.activeUser}
                onChange={(e) => handleActiveUser(e, params.data)}
              />
              <span class="slider round"></span>
            </label>
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    const getUserInfoData = async () => {
      try {
        const response = await axios.get(
          `http://localhost:9090/user/getAllUserProfile`
        );
        let userDataList = [];
        response.data.data.map((item) => {
          let userData = {
            id: item.id,
            title: item.title,
            firstName: item.firstName,
            lastName: item.lastName,
            empCode: item.empCode,
            username: item.username,
            joiningDate: item.joiningDate,
            gender: item.gender,
            dob: item.dob,
            maritalStatus: item.maritalStatus,
            activeUser: true,
          };
          userDataList.push(userData);
        });
        setUserInfoData(userDataList);
      } catch (error) {
        NotifyUser(appLables.generic.labels.error, "Failed to get user");
        console.error(error);
      }
    };
    getUserInfoData();
  }, [load]);

 useEffect(() => {
    const getAllContryTypes = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/`)
        .then((response) => {
          setContryTypeOptions(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    const getAllStateTypes = async () => {
      await axios
        .get(`${END_POINT.ltsUserURL}/`)
        .then((response) => {
          setStateTypeOptions(response.data.data);
        })
        .catch((error) => console.log(error));
    };
    getAllContryTypes();
    getAllStateTypes();
  }); 

  const getContryOptions = () => {
    let optionSource = [];
    contryTypeOptions.map((contry) => {
      optionSource.push({
        key: contry.id,
        value: contry.contry,
        text: contry.contry,
      });
    });
    return optionSource;
  };
  const getStateOptions = () => {
    let optionSource = [];
    stateTypeOptions.map((state) => {
      optionSource.push({
        key: state.id,
        value: state.state,
        text: state.state,
      });
    });
    return optionSource;
  }; 

  const handleActiveUser = (e, data) => {
    setEnabledUser(e.target.checked ? true : false);
    setSelectedRow(data);
    setShowPopup(true);
  };

  const handleSelectedRow = (selectedProfile) => {
    setActiveId(selectedProfile.id);
    setSelectedRow(selectedProfile);
    setTitle(selectedProfile.title);
    setFirstName(selectedProfile.firstName);
    setLastName(selectedProfile.lastName);
    setEmpCode(selectedProfile.empCode);
    setUsername(selectedProfile.username);
    setJoiningDate(selectedProfile.joiningDate);
    setDob(selectedProfile.dob);
    setGender(selectedProfile.gender);
    setMaritalStatus(selectedProfile.maritalStatus);
    setIsUserActive(selectedProfile.activeUser);
  };

  const resetUserProfileForm = () => {
    setUserProfileEditMode(false);
    setFirstName("");
    setLastName("");
    setUsername("");
    setTitle("");
    setEmpCode("");
    setJoiningDate("");
    setDob("");
    setMaritalStatus("");
    setGender("");
    validateUserProfileForm("reset");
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
        console.log("firstname has an error");
      }
      if (lastName === "") {
        errorFields.lastName = true;
        console.log("lastname has an error");
      }
      if (empCode === "") {
        errorFields.empCode = true;
        console.log("empcode has an error");
      }
      if (username === "") {
        errorFields.username = true;
        console.log("username has an error");
      }
      if (joiningDate === "") {
        errorFields.joiningDate = true;
        console.log("joiningdate has an error");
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
        console.log("maritialstatus has an error");
      }
    }
    Object.keys(errorFields).forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        console.log(fieldName);

        if (errorFields[fieldName]) {
          element.classList.add("error-border");
        } else {
          element.classList.remove("error-border"); // Remove the class for fields with errorFields set to false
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

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    setErrorFields({ ...errorFields, title: false });
    const element = document.getElementById("title");
    element.classList.remove("error-border");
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

  const contactTypeHandler = (e, data) => {
     if (data.value) {
      setContactType(e.target.value);
    setErrorFields({ ...errorFields, contactType: false });
    const element = document.getElementById("contactType");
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
      setAddressType(e.target.value);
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

  const handleGenderChange = (e) => {
    setGender(e.target.value);
    setErrorFields({ ...errorFields, gender: false });
    const element = document.getElementById("gender");
    element.classList.remove("error-border");
  };

  const handleGender1Change = (e) => {
    setGender(e.target.value);
    setErrorFields({ ...errorFields, gender: false });
    const element = document.getElementById("gender1");
    element.classList.remove("error-border");
  }

  const handleGender2Change = (e) => {
    setGender(e.target.value);
    setErrorFields({ ...errorFields, gender: false });
    const element = document.getElementById("gender2");
    element.classList.remove("error-border");
  }

  const handleDobChange = (e) => {
    setDob(e.target.value);
    setErrorFields({ ...errorFields, dob: false });
    const element = document.getElementById("dob");
    element.classList.remove("error-border");
  };

  const handleMaritalStatusChange = (e) => {
    setMaritalStatus(e.target.value);
    setErrorFields({ ...errorFields, maritalStatus: false });
    const element = document.getElementById("maritalStatus");
    element.classList.remove("error-border");
    const element1 = document.getElementById("maritalStatus1");
    element1.classList.remove("error-border");
    const element2 = document.getElementById("maritalStatus2");
    element2.classList.remove("error-border");
  };

  const handleUserProfileSubmit = async () => {
    if (userProfileSubmitButtonClicked) {
      if (validateUserProfileForm()) {
        const data = {
          title: selectedTitle.value,
          firstName: firstName,
          lastName: lastName,
          empCode: empCode,
          username: username,
          joiningDate: joiningDate,
          gender: gender,
          dob: dob,
          maritalStatus: maritalStatus,
        };
        console.log(data, 166);
        await axios
          .post(`http://localhost:9090/user/saveProfile`, data)
          .then((response) => {
            console.log(response.data, 117);
            if (response.data.message === "User info saved succesfully") {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetUserProfileForm();
              setIsLoading(false);
            }
          })
          .catch((error) => console.log(error));
      }
    }
    if (userProfileEditButtonClicked) {
      if (validateUserProfileForm()) {
        const data = {
          title: selectedTitle.value,
          firstName: firstName,
          lastName: lastName,
          empCode: empCode,
          username: username,
          joiningDate: joiningDate,
          gender: gender,
          dob: dob,
          maritalStatus: maritalStatus,
        };
        await axios
          .put(`http://localhost:9090/user/updateProfile`, data)
          .then((response) => {
            console.log(response.data, 1300);
            if (response.data.message === "User profile updated successfully") {
              NotifyUser(
                appLables.generic.labels.success,
                response.data.message
              );
              resetUserProfileForm();
              setUserProfileEditMode(false);
            }
          })
          .catch((error) => console.log(error));
      }
    }
  };

  const handleEmailChange = (e) => {
    let Email = (e.target.value);
    setEmail(Email);
    let emailRegex = "/[a-z0-9]+@[a-z]+\.[a-z]{2,3}/";
    /* if (!emailRegex.test('Email')) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please enter valid email"
      );
    } */
    //setEmail(e.target.value);
    setErrorFields({ ...errorFields, email: false });
    const element = document.getElementById("email");
    element.classList.remove("error-border");

  };

  return (
    <div>
      <Tabs
        defaultActiveKey="Profile"
        id="fill-tab-example"
        className="mb-3 tabs"
        fill
      >
        <Tab eventKey="Profile" title="User Profile">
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
                          type="email"
                          className="form-control form-control-sm"
                          id="username"
                          placeholder="Enter username"
                          value={username}
                          onChange={handleUsernameChange}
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
                            name="gender1"
                            id="gender1"
                            value="Female"
                            checked={gender === "Female"}
                            onChange={handleGender1Change}
                          />{" "}
                          Female
                        </label>
                      </Col>
                      <Col md={2}>
                        <label>
                          <input
                            type="radio"
                            className="form-check-input"
                            name="gender2"
                            id="gender2"
                            value="Others"
                            checked={gender === "Others"}
                            onChange={handleGender2Change}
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
                            value="Married"
                            checked={maritalStatus === "Married"}
                            onChange={handleMaritalStatusChange}
                          />{" "}
                          Married
                        </label>
                      </Col>
                      <Col md={2}>
                        <label>
                          <input
                            type="radio"
                            className="form-check-input"
                            name="maritalStatus"
                            id="maritalStatus1"
                            value="Unmarried"
                            checked={maritalStatus === "Unmarried"}
                            onChange={handleMaritalStatusChange}
                          />{" "}
                          Unmarried
                        </label>
                      </Col>
                      <Col md={2}>
                        <label>
                          <input
                            type="radio"
                            className="form-check-input"
                            name="maritalStatus"
                            id="maritalStatus2"
                            value="Single"
                            checked={maritalStatus === "Single"}
                            onChange={handleMaritalStatusChange}
                          />{" "}
                          Single
                        </label>
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {userProfileEditMode ? (
                      <button
                        // type="submit"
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
        <Tab eventKey="Contact" title="Contact Details">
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
                        <label> Contact No :</label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <input
                          type="number"
                          id="contactNo"
                          name="contactNo"
                          value={contactNo}
                          placeholder="Enter Contact No"
                          onChange={(e) => {
                            setContactNo(e.target.value);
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
                </Row>
                <Row className="mb-3">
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
                          onChange={handleEmailChange}
                        /* onChange={(e) => {
                          setEmail(e.target.value);
                          setErrorFields({ ...errorFields,email: false,
                          });
                          const element = document.getElementById("email");
                          element.classList.remove("error-border");
                        }} */
                        />
                      </Col>
                    </Row>
                  </Col>
                  {/* <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Email Type
                        </label>
                        <span className="classification_star">*</span>
                      </Col>
                      <Col md={6}>
                        <SearchableDropDown
                          className="form-control form-control-sm"
                          name="emailType"
                          value={emailType}
                          onChange={(e) => {
                            setContactType(e.target.value);
                          }}>
                          <option value="">Select emailType</option>
                          <option value="emailType1">emailType 1</option>
                          <option value="emailType2">emailType 2</option>
                        </SearchableDropDown>
                      </Col>
                    </Row>
                  </Col> */}
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {contactEditbuttonClicked ? (
                      <>
                        <button
                          type="button"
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
                            resetContactForm()
                          }
                          }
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
        </Tab>
        <Tab eventKey="Address" title="Address Details">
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
                          options={getContryOptions()}
                          onChange={(e) => {
                            setCountry(e.target.value);
                            setErrorFields({
                              ...errorFields,
                              country: false,
                            });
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
                          onChange={(e) => {
                            setState(e.target.value);
                            setErrorFields({
                              ...errorFields,
                              state: false,
                            });
                          }}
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
                          onChange={(e) => {
                            setCity(e.target.value);
                            setErrorFields({
                              ...errorFields,
                              city: false,
                            });
                          }}
                        >
                          <option value="">Select city</option>
                          <option value="city 1">city 1</option>
                          <option value="city 2">city 2</option>
                        </SearchableDropDown>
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
                          type="button"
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
        </Tab>
      </Tabs>
      <Spinner loading={isLoading} />
      <Card className="me-2 mb-2" style={{ marginTop: "40px" }}>
        <Card.Header className="cardHeader">
          <div className="cardHeading">User Profile Details</div>
        </Card.Header>
        <Card.Body>
          <AgGrid
            height={window.innerHeight - 350}
            rows={userInfoData}
            columns={columnDefs}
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
    </div>
  );
}

export default UserContactDetails;
