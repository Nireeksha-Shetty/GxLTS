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
  OverlayTrigger,
  Row,
  Tab,
  Tabs,
  Tooltip,
} from "react-bootstrap";
import { useForm } from "react-hook-form";
import SearchableDropDown from "../CommonComponents/SearchableDropDown";
import AgGrid from "../AgGrid/AgGrid";
import END_POINT from "../../END_POINT";
import axios from "axios";
import { appLables } from "../../LabelConfig";
import NotifyUser from "../Notifications/NotifyUser";
import Spinner from "../Spinner/Spinner";
import { apiPost, apiPut } from "../Util/Api";

function WorkFromOfficeConfiguration(){
    const [isLoading, setIsLoading] = useState(false);
    //All Parameter State
    const [officeLocationId,setOfficeLocationId] = useState("")
    const [countryForOfficeLocation, setCountryForOfficeLocation] = useState("");
    const [stateForOfficeLocation, setStateForOfficeLocation] = useState("");
    const [cityForOfficeLocation, setCityForOfficeLocation] = useState("");
    const [officeLocationAddress, setOfficeLocationAddress] = useState("");
    const [officeLocationPincode, setOfficeLocationPincode] = useState("");
    const [officeLocationRemarks, setOfficeLocationRemarks] = useState("");
    const [officeLocationCode, setOfficeLocationCode] = useState("");

    const [officeBuildingName, setOfficeBuildingName] = useState("");
    const [officeBuildingCapacity, setOfficeBuildingCapacity] = useState("");
    const [officeBuildingDescription, setOfficeBuildingDescription] = useState("");
    const [officeBuildingId, setOfficeBuildingId] = useState("");
    const [officeBuildingLocationNameList, setOfficeBuildingLocationNameList] = useState([]);
    const [officeBuildingLocationName, setOfficeBuildingLocationName] = useState("");


    //List For dropdrop state
    const [countryListForOfficeLocation, setCountryListForOfficeLocation] = useState([]);
    const [stateListForOfficeLocation, setStateListForOfficeLocation] = useState([]);
    const [cityListForOfficeLocation, setCityListForOfficeLocation] = useState([]);

    //Selected value state
    const [selectedCountryForOfficeLocation, setSelectedCountryForOfficeLocation] = useState("");
    const [selectedCityForOfficeLocation, setSelectedCityForOfficeLocation] = useState("");
    const [selectedStateForOfficeLocation, setSelectedStateForOfficeLocation] = useState("");

    const [isOfficeLocationLoad, setIsOfficeLocationLoad] = useState(false);
    const [isOfficeBuildingLoad, setIsOfficeBuildingLoad] = useState(false);

    //Edit, Delete and Create Button State
    const [officeLocationEditButtonClicked, setOfficeLocationEditButtonClicked] = useState(false);
    const [officeLocationCreateButtonClicked, setOfficeLocationCreateButtonClicked] = useState(false);
    const [officeLocationDeleteData, setOfficeLocationDeleteData] = useState([]);

    const [officeBuildingCreateButtonClicked, setOfficeBuildingCreateButtonClicked] = useState(false);
    const [officeBuildingEditButtonClicked, setOfficeBuildingEditButtonClicked] = useState(false);
    const [officeBuildingDeleteData, setOfficeBuildingDeleteData] = useState([]);


    //Modal State
    const [locationConfirmationModal, setLocationConfirmationModal] = useState(false);
    const [buildingConfirmationModal, setBuildingConfirmationModal] = useState(false);

    //Ag grid row data
    const [officeData,setOfficeData]= useState([]);
    const [officeBuildingData,setOfficeBuildingData]= useState([]);
    const [errorFields, setErrorFields] = useState({});
    const [error, setError] = useState(false);
    const { handleSubmit } = useForm({});

    //AG GRID COLUMN DEFINE
    const officeLocationColumnDefs=[
        {
        headerName: "Country",
        field: "locationCountryName",
        tooltipField: "locationCountryName",
      },
      {
        headerName: "State",
        field: "locationStateName",
        tooltipField: "locationStateName",
      },
      {
        headerName: "City",
        field: "locationCityName",
        tooltipField: "locationCityName",
      },
      {
        headerName: "Address",
        field: "locAddress",
        tooltipField: "locAddress",
      },
      {
        headerName: "Pincode",
        field: "pin",
        tooltipField: "pin",
      },
      {
        headerName: "Location Code",
        field: "locCode",
        tooltipField: "locCode",
      },
      {
        headerName: "Remarks",
        field: "remarks",
        tooltipField: "remarks",
      },
      {
        headerName: "Action",
        cellRenderer: (params) => {
          return (
            <div>
              <i
                class="fa fa-trash"
                style={{ marginRight: "20px", cursor: "pointer" }}
                aria-hidden="true"
                onClick={(e) => {
                  setOfficeLocationDeleteData(params.data);
                  setLocationConfirmationModal(true);
                }}
              ></i>
              <i
                class="fa fa-edit"
                style={{ marginRight: "20px", cursor: "pointer" }}
                aria-hidden="true"
                onClick={(e) => {
                    console.log(params.data);
                  setOfficeLocationId(params.data.id);
                  setOfficeLocationPincode(params.data.pin);
                  setOfficeLocationAddress(params.data.locAddress);
                  setOfficeLocationRemarks(params.data.remarks);
                  setOfficeLocationCode(params.data.locCode)
                  setCountryForOfficeLocation(params.data.countryId);
                  setStateForOfficeLocation(params.data.stateId);
                  setCityForOfficeLocation(params.data.cityId);
                  setOfficeLocationEditButtonClicked(true);
                  setOfficeLocationCreateButtonClicked(false);
                }}
              ></i>
            </div>
          );
        },
      },
    ]
    

    const officeBuildingColumnDefs=[
        {
        headerName: "Location",
        field: "locationName",
        tooltipField: "locationName",
      },
      {
        headerName: "Building Name",
        field: "buildingName",
        tooltipField: "buildingName",
      },
      {
        headerName: "Building Capacity",
        field: "buildingCapacity",
        tooltipField: "buildingCapacity",
      },
      {
        headerName: "Building Description",
        field: "buildingDesc",
        tooltipField: "buildingDesc",
      },
      {
        headerName: "Action",
        cellRenderer: (params) => {
          return (
            <div>
              <i
                class="fa fa-trash"
                style={{ marginRight: "20px", cursor: "pointer" }}
                aria-hidden="true"
                onClick={(e) => {
                  setOfficeBuildingDeleteData(params.data);
                  setBuildingConfirmationModal(true);
                }}
              ></i>
              <i
                class="fa fa-edit"
                style={{ marginRight: "20px", cursor: "pointer" }}
                aria-hidden="true"
                onClick={(e) => {
                  setOfficeBuildingCapacity(params.data.buildingCapacity);
                  setOfficeBuildingDescription(params.data.buildingDesc);
                  setOfficeBuildingName(params.data.buildingName);
                  setOfficeBuildingLocationName(params.data.fkOfficeLocId);
                  setOfficeBuildingId(params.data.id);
                  setOfficeBuildingEditButtonClicked(true);
                  setOfficeBuildingCreateButtonClicked(false);
                }}
              ></i>
            </div>
          );
        },
      },
    ]
      //USE EFFECT 
      useEffect(() => {
        const officeLocationData = async () => {
          setIsLoading(true);
          try {
            const response = await axios.get(`${END_POINT.ltsUserURL}/api/user/get-all-office-location`);
            setOfficeData(response.data.data);
            setOfficeBuildingLocationNameList(response.data.data);
          } catch (error) {
            console.log(error);
          } finally {
            setIsLoading(false);
          }
        };
      
        const getCountryDetails = async () => {
          setIsLoading(true);
          try {
            const response = await axios.get(`${END_POINT.ltsUserURL}/api/get-all-country`);
            setCountryListForOfficeLocation(response.data.data);
            console.log(response.data.data);
          } catch (error) {
            console.log(error);
          } finally {
            setIsLoading(false);
          }
        };
      
        officeLocationData();
        getCountryDetails();
      }, [isOfficeLocationLoad]);
      

      useEffect(() => {
        const getStateDetails = async () => {
          setIsLoading(true);
          await axios
            .get(`${END_POINT.ltsUserURL}/api/get-all-state/${countryForOfficeLocation}`)
            .then((response) => {
                setStateListForOfficeLocation(response.data.data);
            })
            .catch((error) => console.log(error));
          setIsLoading(false);
        };
        getStateDetails();
      }, [selectedCountryForOfficeLocation,countryForOfficeLocation]);

      useEffect(() => {
        const getCityDetails = async () => {
          setIsLoading(true);
          await axios
            .get(`${END_POINT.ltsUserURL}/api/get-all-cities/${stateForOfficeLocation}`)
            .then((response) => {
                setCityListForOfficeLocation(response.data.data);
              console.log(response.data.data);
            })
            .catch((error) => console.log(error));
          setIsLoading(false);
        };
        getCityDetails();
      }, [selectedStateForOfficeLocation,stateForOfficeLocation]);


      useEffect(() => {
        const getBuildingData = async () => {
          setIsLoading(true);
          await axios
            .get(`${END_POINT.ltsUserURL}/api/user/get-all-office-building`)
            .then((response) => {
                setOfficeBuildingData(response.data.data);
              console.log(response.data.data);
            })
            .catch((error) => console.log(error));
          setIsLoading(false);
        };
        getBuildingData();
      }, [isOfficeBuildingLoad]);

      //HANDLER
const handleAddOfficeLocation = async(e) => {
  if(validateOfficeLocationForm()){

    if(officeLocationCreateButtonClicked){
        const data = {
            cityId:cityForOfficeLocation,
            stateId:stateForOfficeLocation,
            countryId:countryForOfficeLocation,
            locAddress:officeLocationAddress,
            pin:officeLocationPincode,
            remarks:officeLocationRemarks,
            locCode:officeLocationCode
        }
        await axios
      .post(`${END_POINT.ltsUserURL}/api/user/add-office-location/${localStorage.getItem("empCode")}`, data)
      .then((response) => {
        if (
          response.data.message === "Office Location created successfully"
        ) {
          NotifyUser(
            appLables.generic.labels.success,
            "Office Location Created"
          );
          setIsOfficeLocationLoad(!isOfficeLocationLoad);
        }  else {
          console.log(response.data);
          NotifyUser(appLables.generic.labels.error, response.data.message);
        }
        resetOfficeLocationForm();
      })
      .catch((error) => {
        console.log(error);
        NotifyUser(appLables.generic.labels.error, error);
      });
      setOfficeLocationCreateButtonClicked(false);
        }
    
    if(officeLocationEditButtonClicked){
        const data = {
            id:officeLocationId,
            cityId:cityForOfficeLocation,
            stateId:stateForOfficeLocation,
            countryId:countryForOfficeLocation,
            locAddress:officeLocationAddress,
            pin:officeLocationPincode,
            remarks:officeLocationRemarks,
            locCode:officeLocationCode
        }
        await axios
        .put(`${END_POINT.ltsUserURL}/api/user/update-office-location/${localStorage.getItem("empCode")}`, data)
        .then((response) => {
          if (
            response.data.message === "Office Location updated successfully"
          ) {
            NotifyUser(
              appLables.generic.labels.success,
              "Office Location Updated"
            );
            resetOfficeLocationForm();
            setIsOfficeLocationLoad(!isOfficeLocationLoad);
          }  else {
            NotifyUser(appLables.generic.labels.error, response.data.message);
          }
        })
        .catch((error) => {
          console.log(error);
          NotifyUser(appLables.generic.labels.error, error);
        });
        setOfficeLocationEditButtonClicked(false);
    }
}
else{
  
}
    }

    const handleLocationDelete = async() => {
        const data = {
            id: officeLocationDeleteData.id,
          };
          await axios
            .put(`${END_POINT.ltsUserURL}/api/user/delete-office-location/${localStorage.getItem("empCode")}`, data)
            .then((response) => {
              if (
                response.data.message === "Office Location deleted successfully"
              ) {
                NotifyUser(
                  appLables.generic.labels.success,
                  "Office Location Deleted"
                );
                setIsOfficeLocationLoad(!isOfficeLocationLoad);
                setIsOfficeBuildingLoad(!isOfficeBuildingLoad);
              }  else {
                NotifyUser(appLables.generic.labels.error, response.data.message);
              }
            })
            .catch((error) => {
              console.log(error);
              NotifyUser(appLables.generic.labels.error, error);
            });
        }
        
    const handleOfficeLocationAddress = (e) => {
        if(e.target.value){
            setOfficeLocationAddress(e.target.value);
            setErrorFields({ ...errorFields, officeLocationAddress: false });
            const element = document.getElementById("officeLocationAddress");
            element.classList.remove("error-border");
        }
        else{
            setOfficeLocationAddress("");
        }
    }
    const handleOfficeLocationPincode = (e) => {
        if(e.target.value){
            const input = e.target.value;
            const numericInput = input.replace(/[^0-9]/g, '');
            setOfficeLocationPincode(numericInput);
            setErrorFields({ ...errorFields, officeLocationPincode: false });
            const element = document.getElementById("officeLocationPincode");
            element.classList.remove("error-border");
        }
        else{
            setOfficeLocationPincode("");
        }
    }
    const handleOfficeLocationRemarks = (e) => {
        if(e.target.value){
            setOfficeLocationRemarks(e.target.value);
            setErrorFields({ ...errorFields, officeLocationRemarks: false });
            const element = document.getElementById("officeLocationRemarks");
            element.classList.remove("error-border");
        }
        else{
            setOfficeLocationRemarks("");
        }
    }

    const handleOfficeLocationCode = (e) => {
        if(e.target.value){
            const input = e.target.value;
            const numericInput = input.replace(/[^0-9]/g, '');
            setOfficeLocationCode(numericInput);
            setErrorFields({ ...errorFields, officeLocationCode: false });
            const element = document.getElementById("officeLocationCode");
            element.classList.remove("error-border");
        }
        else{
            setOfficeLocationCode("");
        }
    }

    const locationCountryHandler = (e,data) => {
        setCountryForOfficeLocation(data.value);
        if (data.value) {
            setCountryForOfficeLocation(data.value);
            data.options.map((item) => {
              if (item.value === data.value) {
                setSelectedCountryForOfficeLocation(item.value);
              }
            });
          } else {
            setCountryForOfficeLocation("");
          }
    }

    const locationCityHandler = (e,data) => {
        setCityForOfficeLocation(data.value)
    }

    const locationStateHandler = (e,data) => {
        if (data.value) {
            setStateForOfficeLocation(data.value);
            data.options.map((item) => {
              if (item.value === data.value) {
                setSelectedStateForOfficeLocation(item.value);
              }
            });
          } else {
            setStateForOfficeLocation("");
          }
    }

    //BUILDING HANDLER
    const handleAddOfficeBuilding = async(e) => {
        if(validateOfficeBuildingForm()){

            if(officeBuildingCreateButtonClicked){
                const data = {
                    fkOfficeLocId:officeBuildingLocationName,
                    buildingName:officeBuildingName,
                    buildingCapacity:officeBuildingCapacity,
                    buildingDesc:officeBuildingDescription
                }
                await axios
              .post(`${END_POINT.ltsUserURL}/api/user/add-office-building/${localStorage.getItem("empCode")}`, data)
              .then((response) => {
                if (
                  response.data.message === "Office Building created successfully"
                ) {
                  NotifyUser(
                    appLables.generic.labels.success,
                    "New Building Added"
                  );
                  setIsOfficeBuildingLoad(!isOfficeBuildingLoad);
                }  else {
                  NotifyUser(appLables.generic.labels.error, response.data.message);
                }
                resetOfficeBuildingForm();
              })
              .catch((error) => {
                console.log(error);
                NotifyUser(appLables.generic.labels.error, error);
              });
              setOfficeBuildingCreateButtonClicked(false);
                }
            
            if(officeBuildingEditButtonClicked){
                const data = {
                    id:officeBuildingId,
                    fkOfficeLocId:officeBuildingLocationName,
                    buildingName:officeBuildingName,
                    buildingCapacity:officeBuildingCapacity,
                    buildingDesc:officeBuildingDescription
                }
                await axios
                .put(`${END_POINT.ltsUserURL}/api/user/update-office-building/${localStorage.getItem("empCode")}`, data)
                .then((response) => {
                  if (
                    response.data.message === "Office Building updated successfully"
                  ) {
                    NotifyUser(
                      appLables.generic.labels.success,
                      "Building Updated Successfully"
                    );
                    resetOfficeBuildingForm();
                    setIsOfficeBuildingLoad(!isOfficeBuildingLoad);
                }  else {
                    NotifyUser(appLables.generic.labels.error, response.data.message);
                  }
                })
                .catch((error) => {
                  console.log(error);
                  NotifyUser(appLables.generic.labels.error, error);
                });
                setOfficeBuildingEditButtonClicked(false);
            }
        }
    }
    const handleBuildingDelete = async() => {
        const data = {
            id: officeBuildingDeleteData.id,
          };
          await axios
            .put(`${END_POINT.ltsUserURL}/api/user/delete-office-building/${localStorage.getItem("empCode")}`, data)
            .then((response) => {
              if (
                response.data.message === "Office Building deleted successfully"
              ) {
                NotifyUser(
                  appLables.generic.labels.success,
                  "Building Deleted Successfully"
                );
            }  else {
                NotifyUser(appLables.generic.labels.error, response.data.message);
            }
        })
        .catch((error) => {
            console.log(error);
            NotifyUser(appLables.generic.labels.error, error);
        });
        setIsOfficeBuildingLoad(!isOfficeBuildingLoad);
        }

    const locationBuildingHandler = (e,data) => {
        if(data.value){
            setOfficeBuildingLocationName(data.value);
            setErrorFields({ ...errorFields, officeBuildingLocationName: false });
            const element = document.getElementById("officeBuildingLocationName");
            element.classList.remove("error-border");
        }
        else{
            setOfficeBuildingLocationName("");
        }
    }

    const handleOfficeBuildingName = (e) =>{
        if(e.target.value){
            setOfficeBuildingName(e.target.value);
            setErrorFields({ ...errorFields, officeBuildingName: false });
            const element = document.getElementById("officeBuildingName");
            element.classList.remove("error-border");
        }
        else{
            setOfficeBuildingName("");
        }
    }

    const handleOfficeBuildingCapacity = (e) =>{
        if(e.target.value){
            const input = e.target.value;
            const numericInput = input.replace(/[^0-9]/g, '');
            setOfficeBuildingCapacity(numericInput);
            setErrorFields({ ...errorFields, officeBuildingCapacity: false });
            const element = document.getElementById("officeBuildingCapacity");
            element.classList.remove("error-border");
        }
        else{
            setOfficeBuildingCapacity("");
        }
    }

    const handleOfficeBuildingDescription = (e) =>{
        if(e.target.value){
            setOfficeBuildingDescription(e.target.value);
            setErrorFields({ ...errorFields, officeBuildingDescription: false });
            const element = document.getElementById("officeBuildingDescription");
            element.classList.remove("error-border");
        }
        else{
            setOfficeBuildingDescription("");
        }
    }







    //RESET
    const resetOfficeLocationForm = (e) => {
        resetOfficeLocationFormErrors();
        setOfficeLocationEditButtonClicked(false);
        setOfficeLocationAddress("");
        setOfficeLocationPincode("");
        setOfficeLocationRemarks("");
        setCountryForOfficeLocation("");
        setStateForOfficeLocation("");
        setCityForOfficeLocation("");
        setStateListForOfficeLocation([]);
        setCityListForOfficeLocation([]);
        setSelectedCityForOfficeLocation("");
        setSelectedCountryForOfficeLocation("");
        setSelectedStateForOfficeLocation("");
        setOfficeLocationCode("")
    }

    const resetOfficeBuildingForm = (e) => {
        resetOfficeBuildingFormErrors();
        setOfficeBuildingEditButtonClicked(false);
        setOfficeBuildingCapacity("");
        setOfficeBuildingDescription("");
        setOfficeBuildingName("");
        // setOfficeBuildingLocationNameList([]);
        setOfficeBuildingLocationName("");
        setOfficeBuildingId("");
    }






    //GET OPTION LIST FOR EACH DATA
    const getLocationCityOptionList = () =>{
        let optionsSource = [];
        cityListForOfficeLocation.map((city) =>
          optionsSource.push({
            key: city.id,
            value: city.id,
            text: city.city,
          })
        );
        return optionsSource;
    }

    const getLocationStateOptionList = () =>{
        let optionsSource = [];
        stateListForOfficeLocation.map((state) =>
          optionsSource.push({
            key: state.id,
            value: state.id,
            text: state.state,
          })
        );
        return optionsSource;
    }

    const getLocationCountryOptionList = () =>{
        let optionsSource = [];
        countryListForOfficeLocation.map((country) =>
          optionsSource.push({
            key: country.id,
            value: country.id,
            text: country.country,
          })
        );
        return optionsSource;
    }


    const getLocationBuildingOptionList = () =>{
        let optionsSource = [];
        officeBuildingLocationNameList.map((location) =>
          optionsSource.push({
            key: location.id,
            value: location.id,
            text: location.locAddress+", "+location.location,
          })
        );
        return optionsSource;

    }

   
  //validate form
  const validateOfficeLocationForm = () => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};

    if (
      cityForOfficeLocation === "" ||
      stateForOfficeLocation === "" ||
      countryForOfficeLocation === "" ||
      officeLocationAddress === "" ||
      officeLocationPincode === "" ||
      officeLocationRemarks === "" ||
      officeLocationCode === ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (cityForOfficeLocation === "") {
        errorFields.cityForOfficeLocation = true;
      }
      if (stateForOfficeLocation === "") {
        errorFields.stateForOfficeLocation = true;
      }
      if (countryForOfficeLocation === "") {
        errorFields.countryForOfficeLocation = true;
      }
      if (officeLocationAddress === "") {
        errorFields.officeLocationAddress = true;
      }
      if (officeLocationPincode === "") {
        errorFields.officeLocationPincode = true;
      }
      if (officeLocationRemarks === "") {
        errorFields.officeLocationRemarks = true;
      }
      if (officeLocationCode === "") {
        errorFields.officeLocationCode = true;
      }
      isValid = false;
    }

    setError(hasError);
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


  const resetOfficeLocationFormErrors = (e) => {
    setErrorFields({
        cityForOfficeLocation: false,
        stateForOfficeLocation: false,
        countryForOfficeLocation: false,
        officeLocationAddress: false,
        officeLocationPincode: false,
        officeLocationRemarks: false,
        officeLocationCode: false,
    });
    const fields = [
      "cityForOfficeLocation",
      "stateForOfficeLocation",
      "countryForOfficeLocation",
      "officeLocationAddress",
      "officeLocationPincode",
      "officeLocationRemarks",
      "officeLocationCode",
    ];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };
 const validateOfficeBuildingForm = () => {
    let isValid = true;
    let hasError = false;
    let errorFields = {};

    if (
        officeBuildingName === "" ||
        officeBuildingCapacity === "" ||
        officeBuildingDescription === "" ||
        officeBuildingLocationNameList === "" ||
        officeBuildingLocationName === ""
    ) {
      NotifyUser(
        appLables.generic.labels.error,
        "Please fill mandatory fields"
      );
      if (officeBuildingName === "") {
        errorFields.officeBuildingName = true;
      }
      if (officeBuildingCapacity === "") {
        errorFields.officeBuildingCapacity = true;
      }
      if (officeBuildingDescription === "") {
        errorFields.officeBuildingDescription = true;
      }
      if (officeBuildingLocationName === "") {
        errorFields.officeBuildingLocationName = true;
      }
      if (officeBuildingLocationNameList === "") {
        errorFields.officeBuildingLocationNameList = true;
      }
      isValid = false;
    }

    setError(hasError);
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
  const resetOfficeBuildingFormErrors = (e) => {
    setErrorFields({
        officeBuildingName: false,
        officeBuildingCapacity: false,
        officeBuildingDescription: false,
        officeBuildingLocationName: false,
        
    });
    const fields = [
      "officeBuildingName",
      "officeBuildingCapacity",
      "officeBuildingDescription",
      "officeBuildingLocationName",
    ];

    fields.forEach((fieldName) => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.remove("error-border");
      }
    });
  };
    return(
        <div>
      <Tabs
        defaultActiveKey="wfoConfigCategory"
        id="fill-tab-example"
        className="mb-2 tabs"
        fill
      >
        {/* Location Tab */}
        <Tab eventKey="wfoConfigCategory" title="Office Location">
          <Card className=" mb-2" >
            <Card.Header className=" cardHeader">
              <div className="cardHeading">
                {officeLocationEditButtonClicked
                  ? "Edit Office Location"
                  : "Add Office Location"}
              </div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleAddOfficeLocation)}>
                
                <Row className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Country:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                      <SearchableDropDown
                          id="countryForOfficeLocation"
                          name="officeLocCountry"
                          value={countryForOfficeLocation}
                          options={getLocationCountryOptionList()}
                          onChange={locationCountryHandler}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          State:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                      <SearchableDropDown
                          id="stateForOfficeLocation"
                          name="officeLocState"
                          value={stateForOfficeLocation}
                          options={getLocationStateOptionList()}
                          onChange={locationStateHandler}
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
                          City:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                      <SearchableDropDown
                          id="cityForOfficeLocation"
                          name="officeLocCity"
                          value={cityForOfficeLocation}
                          options={getLocationCityOptionList()}
                          onChange={locationCityHandler}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Address:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="officeLocationAddress"
                          name="officeLocationAddress"
                          placeholder="Enter Address"
                          value={officeLocationAddress}
                          onChange={handleOfficeLocationAddress}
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
                          Location Code:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="officeLocationCode"
                          maxLength={10}
                          placeholder="Enter Location Code"
                          value={officeLocationCode}
                          onChange={handleOfficeLocationCode}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                  <Row>
                      <Col md={4}>
                        <label>
                          Pincode:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="officeLocationPincode"
                          maxLength={6}
                          placeholder="Enter Pincode"
                          value={officeLocationPincode}
                          onChange={handleOfficeLocationPincode}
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
                          Remarks:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          type="text"
                          id="officeLocationRemarks"
                          name="officeLocationRemarks"
                          placeholder="Enter Remarks"
                          value={officeLocationRemarks}
                          onChange={handleOfficeLocationRemarks}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mb-1" style={{ textAlign: "right" }}>
                  <div>
                    {officeLocationEditButtonClicked ? (
                      <>
                        <button
                          class="compoffApplyButton"
                          onClick={() => {
                            setOfficeLocationEditButtonClicked(true);
                          }}
                        >
                          Update
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetOfficeLocationForm();
                          }}
                        >
                          Close
                        </button>
                      </>   
                    ) : (
                      <>
                        <button
                          type="submit"
                          class="compoffApplyButton"
                          onClick={() => {
                            setOfficeLocationCreateButtonClicked(true);
                          }}
                        >
                          Add
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetOfficeLocationForm();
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

          <Card className="mt-3 me-2 mb-2">
            <Card.Header className="cardHeader">
              <div className="cardHeading">Office Location(s)</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 364}
                rows={officeData}
                columns={officeLocationColumnDefs}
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


        <Tab eventKey="officeBuildingCategory" title="Office Building">
          <Card className="mb-2">
            <Card.Header className=" cardHeader">
              <div className="cardHeading">
                {" "}
                {officeBuildingEditButtonClicked
                  ? "Edit Office Building"
                  : "Add Office Building"}
              </div>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit(handleAddOfficeBuilding)}>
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
                          id="officeBuildingLocationName"
                          name="officeBuildingLocationName"
                          value={officeBuildingLocationName}
                          options={getLocationBuildingOptionList()}
                          onChange={locationBuildingHandler}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Building Name:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          id="officeBuildingName"
                          placeholder="Enter Building Name"
                          type="text"
                          name="officeBuildingName"
                          value={officeBuildingName}
                          onChange={handleOfficeBuildingName}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row  className="mb-3">
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Building Capacity:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                      <input
                          id="officeBuildingCapacity"
                          placeholder="Enter Building Capacity"
                          type="text"
                          name="officeBuildingCapacity"
                          value={officeBuildingCapacity}
                          onChange={handleOfficeBuildingCapacity}
                        />
                      </Col>
                    </Row>
                  </Col>
                  <Col md={6}>
                    <Row>
                      <Col md={4}>
                        <label>
                          Building Description:
                          <span className="classification_star">*</span>
                        </label>
                      </Col>
                      <Col md={6}>
                        <input
                          id="officeBuildingDescription"
                          placeholder="Enter Building Description"
                          type="text"
                          name="officeBuildingDescription"
                          value={officeBuildingDescription}
                          onChange={handleOfficeBuildingDescription}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>
                <Row className="mt-o" style={{ textAlign: "right" }}>
                  <div>
                    {officeBuildingEditButtonClicked ? (
                      <>
                        <button
                          class="compoffApplyButton"
                          onClick={() => {
                            setOfficeBuildingEditButtonClicked(true);
                          }}
                        >
                          Update
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetOfficeBuildingForm();
                          }}
                        >
                          Close
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="submit"
                          class="compoffApplyButton"
                          onClick={() => {
                            setOfficeBuildingCreateButtonClicked(true);
                          }}
                        >
                          Add
                        </button>
                        &emsp;
                        <button
                          class="compoffResetButton "
                          type="button"
                          onClick={() => {
                            resetOfficeBuildingForm();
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
          <Card className="mt-3 me-2 mb-2">
            <Card.Header className="cardHeader">
              <div className="cardHeading">Office Building(s)</div>
            </Card.Header>
            <Card.Body>
              <AgGrid
                height={window.innerHeight - 364}
                rows={officeBuildingData}
                columns={officeBuildingColumnDefs}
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
      <Modal
        id="delete"
        show={locationConfirmationModal}
        onHide={() => setLocationConfirmationModal(false)}
        centered
      >
        <ModalHeader>Delete Office Location</ModalHeader>
        <ModalBody className="p-3">
          <text>Are you sure you want to delete this location?</text>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              handleLocationDelete();
              setLocationConfirmationModal(false);
            }}
          >
            Yes
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setLocationConfirmationModal(false)}
          >
            No
          </Button>
        </ModalFooter>
      </Modal>

      <Modal
        id="delete"
        show={buildingConfirmationModal}
        onHide={() => setBuildingConfirmationModal(false)}
        centered
      >
        <ModalHeader>Delete Office Building</ModalHeader>
        <ModalBody className="p-3">
          <text>Are you sure you want to delete this building?</text>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="primary"
            className="mr-1 btn-xs"
            onClick={(e) => {
              handleBuildingDelete();
              setBuildingConfirmationModal(false);
            }}
          >
            Yes
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setBuildingConfirmationModal(false)}
          >
            No
          </Button>
        </ModalFooter>
      </Modal>
      <Spinner loading={isLoading} />
    </div>
    )
}
export default WorkFromOfficeConfiguration