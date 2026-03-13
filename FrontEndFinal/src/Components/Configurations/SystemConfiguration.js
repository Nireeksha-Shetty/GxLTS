import React, { useEffect, useState } from 'react'
import { Card, Modal, ModalBody, ModalHeader } from 'react-bootstrap'
import axios from 'axios';
import END_POINT from '../../END_POINT';
import AgGrid from '../AgGrid/AgGrid';
import NotifyUser from '../Notifications/NotifyUser';
import { appLables } from '../../LabelConfig';

function SystemConfiguration() {

    const [constantValueRowDef, setConstantValueRowDef] = useState([]);
    const [descriptionDetails, setDescriptionDetails] = useState("");
    const [descriptionModal, setDescriptionModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const constantValueColumnDef = [
        { 
            headerName: "Module Name",
            field: "moduleName",
            // sortable: true,
            // sort: "asc"
        },
        { 
            headerName: "Constant Name",
            field: "constantName"
        },
        { 
            headerName: "Constant Value", 
            field: "constantValue",
            editable: true,
            cellRenderer: (params) => {
                const constantName = params.data.constantName;
                let values = [];
                if (
                    constantName === 'LEAVE_APPROVAL_LEVEL' ||
                    constantName === 'WFH_ APPROVAL_LEVEL' ||
                    constantName === 'WFO_APPROVAL_LEVEL' ||
                    constantName === 'TRAVEL_APPROVAL_LEVEL' ||
                    constantName === 'APPROVAL_CONSTANT_FOR_IT' ||
                    constantName === 'APPROVAL_CONSTANT_FOR_HR' ||
                    constantName === 'APPROVAL_CONSTANT_FOR_ADMIN' ||
                    constantName === 'APPROVAL_CONSTANT_FOR_FINANCE' 
                ) {
                    values = [1, 2, 3, 4];
                    return (
                        <select
                            onChange={(e) => {
                                const newValue = e.target.value;
                                const updatedData = params.api.getRowNode(params.node.id).data;
                                updatedData.constantValue = newValue;
                                params.api.applyTransaction({ update: [updatedData] });
                            }}
                            value={params.value}
                        >
                            {values.map((value) => (
                                <option value={value}>{value}</option>
                            ))}
                        </select>
                    );
                }

                if (
                    constantName === 'LEAVE_APPORVAL_SELECTION_FLAG' ||
                    constantName === 'WFH_APPORVAL_SELECTION_FLAG' ||
                    constantName === 'WFO_APPORVAL_SELECTION_FLAG' ||
                    constantName === 'TRAVEL_APPORVAL_SELECTION_FLAG'
                ) {
                    values = [0, 1];
                    return (
                        <select
                            onChange={(e) => {
                                const newValue = e.target.value;
                                const updatedData = params.api.getRowNode(params.node.id).data;
                                updatedData.constantValue = newValue;
                                params.api.applyTransaction({ update: [updatedData] });
                            }}
                            value={params.value}
                        >
                            {values.map((value) => (
                                <option value={value}>{value}</option>
                            ))}
                        </select>
                    );
                }

                return (
                    <input
                        type="text"
                        value={params.value}
                        onChange={(e) => params.api.setValue(e.target.value)}
                    />
                );
            },
        },
        { 
            headerName: "Description",
            cellRenderer: (params) => {
                const description = params.data.description;

                const desc = description && description.length > 22 ? `${description.substring(0, 22)}...` : description;

                const descriptionModal = () => {
                    if (description && description.length > 22) {
                        setDescriptionDetails(description);
                        setDescriptionModal(true);
                    } else {
                        console.log("No modal needed. Displaying full text: ", description);
                    }
                }

                const handleClick = () => {
                    descriptionModal();
                }

                return (
                    <div>
                        <div onClick={handleClick} style={{ cursor: "pointer" }}>
                            {desc}
                        </div>
                    </div>
                );
            }
        },
        {
            headerName: "Modify",
            cellRenderer: (params) => {
                return (
                    <div style={{ textAlign: "center" }}>
                        <i 
                            className='fa fa-save action-on-hover'
                            aria-hidden='true'
                            onClick={(e) => {
                                updateConstantValue(params.data);
                            }}
                        />
                    </div>
                )
            }
        }
    ];

    const updateConstantValue = async (params) => {
        const data = {
            constantValue: params.constantValue,
        }
        await axios
            .post(`${END_POINT.ltsConfigURL}/common/update-constant-value/${params.id}`, data)
            .then((response) => {
                if (response.data.message === 'Constant value updated successfully') {
                    NotifyUser(appLables.generic.labels.success, response.data.message)
                    setIsLoading(!isLoading);
                }
            })
            .catch((error) => {
                NotifyUser(appLables.generic.labels.error, error.response.data.message);
            })
        setIsLoading(!isLoading);
    }

    useEffect(() => {
        const getAllConstantNames = async () => {
            try {
                await axios
                    .get(`${END_POINT.ltsConfigURL}/common/get-all-system-config`)
                    .then((response) => {
                        let constantsList = response.data.data.map((item) => {
                            return {
                                id: item.id,
                                moduleName: item.moduleName,
                                constantName: item.constantName,
                                constantValue: item.constantValue,
                                description: item.description,
                            }
                        });
                        setConstantValueRowDef(constantsList);
                    })
            } catch (error) {
                console.error(error);
            };
        };
        getAllConstantNames();
    }, []);

  return (
    <div>
        <Card className='me-2 mb-3'>
            <Card.Header className='cardHeader'>
                <div className="cardHeading">System Configuration</div>
            </Card.Header>
            <Card.Body>
                <AgGrid
                    height={window.innerHeight - 199}
                    rows={constantValueRowDef}
                    columns={constantValueColumnDef}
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

        <Modal
            show={descriptionModal}
            onHide={() => {
                setDescriptionModal(false);
            }}
            centered
        >
            <ModalHeader closeButton>Description</ModalHeader>
            <ModalBody style={{ height: "100px", overflowY: "auto" }}>
                <span>{descriptionDetails}</span>
            </ModalBody>
        </Modal>

    </div>
  )
}

export default SystemConfiguration