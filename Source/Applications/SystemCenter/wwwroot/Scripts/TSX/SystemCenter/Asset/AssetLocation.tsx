//******************************************************************************************************
//  AssetLocation.tsx - Gbtc
//
//  Copyright © 2020, Grid Protection Alliance.  All Rights Reserved.
//
//  Licensed to the Grid Protection Alliance (GPA) under one or more contributor license agreements. See
//  the NOTICE file distributed with this work for additional information regarding copyright ownership.
//  The GPA licenses this file to you under the MIT License (MIT), the "License"; you may not use this
//  file except in compliance with the License. You may obtain a copy of the License at:
//
//      http://opensource.org/licenses/MIT
//
//  Unless agreed to in writing, the subject software distributed under the License is distributed on an
//  "AS-IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. Refer to the
//  License for the specific language governing permissions and limitations.
//
//  Code Modification History:
//  ----------------------------------------------------------------------------------------------------
//  01/24/2020 - Billy Ernest
//       Generated original version of source code.
//
//******************************************************************************************************

import * as React from 'react';
import * as _ from 'lodash';
import { Application, OpenXDA } from '@gpa-gemstone/application-typings';
import { Table, Column, Paging } from '@gpa-gemstone/react-table';
import { useNavigate } from "react-router-dom";
import { ReactIcons } from '@gpa-gemstone/gpa-symbols'
import { useAppSelector } from '../hooks';
import { SelectRoles } from '../Store/UserSettings';
import { Modal } from '@gpa-gemstone/react-interactive';
import { ToolTip } from '@gpa-gemstone/react-forms';
import { SCUrl } from '../constants';
import { GetURL } from '../Common/HelperFunctions';

declare var homePath: string;

function AssetLocationWindow(props: { Asset: OpenXDA.Types.Asset }): JSX.Element{
    let navigate = useNavigate();
    const [locations, setLocations] = React.useState<Array<OpenXDA.Types.Location>>([]);
    const [locationStatus, setLocationStatus] = React.useState<Application.Types.Status>('uninitiated');
    const [sortField, setSortField] = React.useState<keyof (OpenXDA.Types.Location)>('Name');
    const [ascending, setAscending] = React.useState<boolean>(true);
    const [refreshTrigger, setRefreshTrigger] = React.useState<boolean>(false);
    const [page, setPage] = React.useState<number>(0);
    const [totalPages, setTotalPages] = React.useState<number>(0);
    const [totalRecords, setTotalRecords] = React.useState<number>(0);
    const [recordsPerPage, setRecordsPerPage] = React.useState<number>(0);
    const [allLocations, setAllLocations] = React.useState<Array<OpenXDA.Types.Location>>([]);
    const [allLocationStatus, setAllLocationsStatus] = React.useState<Application.Types.Status>('uninitiated');
    const [newLocation, setNewLocation] = React.useState<OpenXDA.Types.Location>();
    const [hover, setHover] = React.useState<string|undefined>(undefined);
    const [showModal, setShowModal] = React.useState<boolean>(false);
    const [deleteStatus, setDeleteStatus] = React.useState<Application.Types.Status>('idle');
    const [createStatus, setCreateStatus] = React.useState<Application.Types.Status>('idle');
    const [errorObject, setErrorObject] = React.useState<{ Message: string | null, Code: number | null }>({Message: null, Code: null})
    const roles = useAppSelector(SelectRoles);

    function hasPermissions(): boolean {
        if (roles.indexOf('Administrator') < 0 && roles.indexOf('Engineer') < 0)
            return false;
        return true;
    }

    React.useEffect(() => {
        setAllLocationsStatus('loading');

        const handle = $.ajax({
            type: "GET",
            url: `${homePath}api/OpenXDA/Asset/${props.Asset.ID}/OtherLocations`,
            contentType: "application/json; charset=utf-8",
            dataType: 'json',
            cache: true,
            async: true
        })

        handle.done(data => {
            let records = _.orderBy(data, ['Name'], ['asc']);
            setAllLocations(records);
            setNewLocation(records[0]);
            setAllLocationsStatus('idle');
        });

        handle.fail(() => setAllLocationsStatus('error'));

        return () => { 
            if (handle != null && handle.abort != null) handle.abort();
        }
    }, [props.Asset.ID, refreshTrigger]);


    React.useEffect(() => {
        setLocationStatus('loading');

        const handle = $.ajax({
            type: "POST",
            url: `${homePath}api/OpenXDA/Asset/${props.Asset.ID}/Locations/${page}`,
            contentType: "application/json; charset=utf-8",
            dataType: 'json',
            cache: true,
            async: true,
            data: JSON.stringify({ OrderBy: sortField, Ascending: ascending })
        })

        handle.done((d) => {
            setLocations(JSON.parse(d.Data));
            setTotalPages(d.NumberOfPages);
            setTotalRecords(d.TotalRecords);
            setRecordsPerPage(d.RecordsPerPage);
            if (page >= d.NumberOfPages)
                setPage(Math.max(d.NumberOfPages - 1, 0));
            setLocationStatus('idle')
        });

        handle.fail(() => setLocationStatus('error'));

        return () => {
            if (handle != null && handle.abort != null)
                handle.abort();
        }
    }, [props.Asset.ID, sortField, ascending, page, refreshTrigger])

    async function deleteLocation(location: OpenXDA.Types.Location) {
        setDeleteStatus('loading');
        return $.ajax({
            type: "DELETE",
            url: `${homePath}api/OpenXDA/Asset/${props.Asset.ID}/Location/${location.ID}`,
            contentType: "application/json; charset=utf-8",
            dataType: 'json',
            cache: true,
            async: true
        }).done(() => {
            setRefreshTrigger(val => !val);
            setDeleteStatus('idle');
        }).fail((msg) => {
            setDeleteStatus('error');
            setErrorObject({Message: msg.responseJSON.ExceptionMessage, Code: msg.status})
        });
    }

    async function addLocation() {
        setCreateStatus('loading');
        return $.ajax({
            type: "POST",
            url: `${homePath}api/OpenXDA/Asset/${props.Asset.ID}/Location/${newLocation.ID}`,
            contentType: "application/json; charset=utf-8",
            dataType: 'json',
            cache: true,
            async: true
        }).done(() => {
            setCreateStatus('idle');
            setRefreshTrigger(val => !val);
        }).fail((msg) => {
            setCreateStatus('error');
            setErrorObject({ Message: msg.responseJSON.ExceptionMessage, Code: msg.status })
        });
    }

    function handleSelect(item) {
        navigate(GetURL(SCUrl.Location, new URLSearchParams({ LocationID: item.row.ID.toString() })));
    }

    return (
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="card-header">
                <div className="row">
                    <div className="col">
                        <h4>Substations:</h4>
                    </div>
                </div>
                <div className="row">
                    <div className="col">
                        <p style={{ marginTop: 2, marginBottom: 2 }}>
                            {locationStatus === 'error' ? 'Could not complete Search' :
                                locationStatus === 'loading' ? 'Loading...' :
                                    `Displaying Substation(s) ${totalRecords > 0 ? (recordsPerPage * page + 1) : 0} - ${recordsPerPage * page + locations.length} out of ${totalRecords}`}
                        </p>
            </div>
                </div>
            </div>
            <div className="card-body d-flex flex-column" style={{ flex: 1, overflow: 'hidden' }}>
                <div className="row d-flex flex-column" style={{ flex: 1, overflow: 'hidden' }}>
                <Table<OpenXDA.Types.Location>
                    TableClass="table table-hover"
                    Data={locations}
                    SortKey={sortField}
                    Ascending={ascending}
                    OnSort={(d) => {
                            if (d.colKey === sortField) setAscending(a => !a);
                            else setSortField(d.colField);
                    }}
                    TableStyle={{ height: '100%' }}
                    TheadStyle={{ fontSize: 'smaller' }}
                    RowStyle={{ fontSize: 'smaller' }}
                    OnClick={handleSelect}
                    Selected={(item) => false}
                    KeySelector={(item) => item.ID}
                >
                    <Column<OpenXDA.Types.Location>
                        Key={'Name'}
                        AllowSort={true}
                        Field={'Name'}
                        HeaderStyle={{ width: '30%' }}
                        RowStyle={{ width: '30%' }}
                    > Name
                    </Column>
                    <Column<OpenXDA.Types.Location>
                        Key={'LocationKey'}
                        AllowSort={true}
                        Field={'LocationKey'}
                        HeaderStyle={{ width: 'auto' }}
                        RowStyle={{ width: 'auto' }}
                    > Key
                    </Column>
                    <Column<OpenXDA.Types.Location>
                        Key={'Latitude'}
                        AllowSort={true}
                        Field={'Latitude'}
                        HeaderStyle={{ width: '15%' }}
                        RowStyle={{ width: '15%' }}
                    > Latitude
                    </Column>
                    <Column<OpenXDA.Types.Location>
                        Key={'Longitude'}
                        AllowSort={true}
                        Field={'Longitude'}
                        HeaderStyle={{ width: '15%' }}
                        RowStyle={{ width: '15%' }}
                    > Longitude
                    </Column>
                    <Column<OpenXDA.Types.Location>
                        Key={'Delete'}
                        AllowSort={false}
                        HeaderStyle={{ width: '10%' }}
                        RowStyle={{ width: '10%' }}
                        Content={({ item }) => <>
                            <button className={"btn btn-sm" + (!hasPermissions ? ' disabled' : '')}
                                onClick={(e) => {
                                    if (hasPermissions) {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        deleteLocation(item);
                                    }
                                }}
                                data-tooltip={item.ID.toString()}
                                onMouseEnter={() => setHover(item.ID.toString())} onMouseLeave={() => setHover(undefined)}
                            >
                                <span>
                                    <ReactIcons.TrashCan Color="var(--danger)" Size={20} />
                                </span>
                            </button>
                        </> }
                    > <p></p>
                    </Column>
                </Table>
            </div>
            </div>
            <div className="row">
                <div className="col">
                    <Paging
                        Current={page + 1}
                        SetPage={(p) => setPage(p - 1)}
                        Total={totalPages}
                    />
                </div>
            </div>
            <div className="card-footer">
                <div className="btn-group mr-2">
                    <button className={"btn btn-info pull-right" + (!hasPermissions ? ' disabled' : '')} data-tooltip='Update'
                        onMouseEnter={() => setHover('Update')} onMouseLeave={() => setHover(undefined)} onClick={(evt) => { if (hasPermissions) setShowModal(true); }}>Add Substation</button>
                </div>
                <ToolTip Show={hover != null && !hasPermissions} Position={hover === 'Update' ? "top" : "left"} Target={hover}>
                    <p>Your role does not have permission. Please contact your Administrator if you believe this to be in error.</p>
                </ToolTip>
            </div>

            <Modal Show={showModal} Title={'Add Substation to Asset'} ShowCancel={false} ShowX={true}
                CallBack={(conf) => {
                    if (conf) {
                        addLocation();
                    }
                    setShowModal(false)
                }}
                ConfirmText={'Save'} DisableConfirm={allLocations.length === 0}>
                    
                        <div className="form-group">
                            <label>Substation</label>
                            <select className="form-control" value={newLocation != null ? newLocation.ID : '0'} onChange={(evt) => {
                                setNewLocation(allLocations.find(l => l.ID.toString() == evt.target.value));
                            }}>
                                {allLocations.map(als => <option value={als.ID} key={als.ID}>{als.Name} ({als.LocationKey})</option>)}
                            </select>
                        </div>
            </Modal>

        </div>
                
    );

}

export default AssetLocationWindow;