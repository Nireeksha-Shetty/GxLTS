import React, { useState } from 'react';
import { Button, Card, Col, Form, Row, Tab, Tabs } from 'react-bootstrap';
import { appLables } from '../../LabelConfig';
import { apiGet, apiPost } from '../Util/Api';
import { useEffect } from 'react';
import END_POINT from '../../END_POINT';
import NotifyUser from '../Notification/NotifyUser';

function ApprovalConfiguration() {

    const [selectedMenu, setSelectedMenu] = useState("");
    const [authorities, setAuthorities] = useState([])
    const [authorityList, setAuthorityList] = useState([])
    var selectedMenuName = ""
    /* useEffect for loading all Menu details with Authorities when components loads */
    useEffect(() => {
        apiGet(`${END_POINT.ltsUserURL}/menu/getAllMenuConfigDetails`)
            .then((res) => {
                setAuthorityList(res.data)
            })
            .catch((err) => {
                console.log(err)
            })
    }, [])

    /* useEffect to Clear authorities if selectedMenu is empty */
    useEffect(() => {
        if (selectedMenu) {
            getAuthoritiesByName();
        } else {
            setAuthorities([]);
        }
    }, [selectedMenu]);

    /* arrow function to map all the menuNames into Searchable dropdown option tag */
    const getConfigMenuOptionList = () => {
        let optionSource = []
        authorityList.map((authList) => {
            optionSource.push({
                key: authList.id,
                value: authList.menuName,
                text: authList.menuName,
            });
        });
        return optionSource;
    }
    /** arrow function to get All Authorities list from user service */
    const getAuthoritiesByName = () => {
        if (selectedMenuName.length > 0) {
            apiGet(`${END_POINT.ltsUserURL}/menu/getMenuConfigurationByMenuName/${selectedMenuName}`)
                .then((response) => {
                    // setAuthorities(response.data)
                    const { id, menuName, ...rest } = response.data; // Destructure and exclude id and menuName
                    setAuthorities(rest)
                })
                .catch((error) => {
                    console.log(error)
                })
        }
    }

    /** arrow function to set the selected MenuName  */
    const configMenuHandler = (e, data) => {
        setSelectedMenu(data.value)
        selectedMenuName = (data.value)
        getAuthoritiesByName()
    }

    /** arrow function to make Authorities checked status */
    const handleSwitchChange = (authority, isChecked) => {
        setAuthorities(prevState => {
            const updatedAuthorities = { ...prevState, [authority]: isChecked };
            console.log(`Switch for ${authority} changed to ${isChecked}`);
            console.log(updatedAuthorities);
            return updatedAuthorities;
        });

    }

    /** including menuName to the updated authorities list to make post API call  */
    const saveChanges = () => {
        const postData = {
            ...authorities,
            menuName: selectedMenu
        };
        apiPost(`${END_POINT.ltsUserURL}/menu/addMenuRoleConfiguration`, postData)
            .then((response) => {
                NotifyUser(appLables.generic.labels.success, response.message);
            })
            .catch((error) => {
                console.log(error);
                NotifyUser(appLables.generic.labels.error, "Oops something went wrong!")
            });
    }

    /** arrow function to disable the button if no menuName is selected */
    const applyButtonDisable = () => {
        if (selectedMenu.length > 0) {
            return false
        }
        else {
            return true
        }
    }

    return (
        <>
            <Row className="mb-3">
                <Col md={12}>
                    <Card>
                        <Card.Header className="cardHead">
                            <div className="cardHeading" >{appLables.Approvalconfiguration.headings.approvalConfig}</div>
                        </Card.Header>
                        <Card.Body>
                            <Tabs defaultActiveKey="default" id="menu-tabs" onSelect={(e) => configMenuHandler(e, { value: e })} justify>
                                {authorityList.map((authList) => (
                                    <Tab eventKey={authList.menuName} title={authList.menuName} key={authList.id}>
                                        <Form className='authoritiesForm'>
                                            {Object.entries(authorities).map(([key, value]) => {
                                                if (key !== 'menuName' && key !== 'id') {
                                                    return (
                                                        <Form.Check
                                                            key={key}
                                                            type="switch"
                                                            label={key}
                                                            checked={value}
                                                            onChange={() => {
                                                                handleSwitchChange(key, !value)
                                                            }}
                                                        />
                                                    );
                                                }
                                                return null;
                                            })}
                                        </Form>
                                        <div className='ApplyButtonDiv'>
                                            <Button className='btn-primary' disabled={applyButtonDisable()} onClick={saveChanges}>Save Changes</Button>
                                        </div>
                                    </Tab>
                                ))}

                            </Tabs>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

        </>
    )
}

export default ApprovalConfiguration;
