//******************************************************************************************************
//  LocationMeter.tsx - Gbtc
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
//  01/21/2020 - Billy Ernest
//       Generated original version of source code.
//
//******************************************************************************************************

import * as React from 'react';
import _ from 'lodash';
import { Table, Column, Paging } from '@gpa-gemstone/react-table';
import { useNavigate } from "react-router-dom";
import { LoadingIcon, Modal, Search, ServerErrorIcon } from '@gpa-gemstone/react-interactive';
import { ToolTip } from '@gpa-gemstone/react-forms';
import { ReactIcons } from '@gpa-gemstone/gpa-symbols'
import { OpenXDA } from '@gpa-gemstone/application-typings';
import { useAppSelector, useAppDispatch } from '../hooks';
import { AssetConnectionTypeSlice } from '../Store/Store';
import { SelectRoles } from '../Store/UserSettings';
import { SCUrl } from '../constants';
import { GetURL } from '../Common/HelperFunctions';

interface AssetConnection {
    AssetRelationShipTypeID: number,
    Name: string,
    AssetID: number,
    AssetKey: string,
    AssetName: string
}

function AssetConnectionWindow(props: { Name: string, ID: number, TypeID: number}): JSX.Element{

    let navigate = useNavigate();
    let dispatch = useAppDispatch();

    const [assetConnections, setAssetConnections] = React.useState<Array<AssetConnection>>([]);

    const assetConnectionTypes = useAppSelector(AssetConnectionTypeSlice.SearchResults);
    const [selectedAssetID, setSelectedAssetID] = React.useState<number>(0);
    const [selectedTypeID, setSelectedtypeID] = React.useState<number>(0);
    const [localAssets, setLocalAssets] = React.useState<Array<OpenXDA.Types.Asset>>([]);

    const [page, setPage] = React.useState<number>(0);
    const [totalPages, setTotalPages] = React.useState<number>(0);
    const [totalRecords, setTotalRecords] = React.useState<number>(0);
    const [recordsPerPage, setRecordsPerPage] = React.useState<number>(0);

    const [sortKey, setSortKey] = React.useState<string>('AssetName');
    const [ascending, setAscending] = React.useState<boolean>(true);
    const [showModal, setShowModal] = React.useState<boolean>(false);

    const [status, setStatus] = React.useState<'idle' | 'loading' | 'error'>('idle');
    const actStatus = useAppSelector(AssetConnectionTypeSlice.SearchStatus);
    const [trigger, setTrigger] = React.useState<number>(0);

    const [hover, setHover] = React.useState<('Update' | 'Reset' | 'None')>('None');
    const roles = useAppSelector(SelectRoles);

    React.useEffect(() => {
        setStatus('loading');
        let handle = $.ajax({
            type: "POST",
            url: `${homePath}api/OpenXDA/Asset/${props.ID}/AssetConnections/${page}`,
            contentType: "application/json; charset=utf-8",
            dataType: 'json',
            cache: true,
            async: true,
            data: JSON.stringify({ OrderBy: sortKey, Ascending: ascending })
        })

        handle.done((d) => {
            setAssetConnections(JSON.parse(d.Data as unknown as string));
            setTotalPages(d.NumberOfPages);
            setTotalRecords(d.TotalRecords);
            setRecordsPerPage(d.RecordsPerPage);
            if (page >= d.NumberOfPages)
                setPage(Math.max(d.NumberOfPages - 1, 0));
            setStatus('idle');
        })

        handle.fail(() => setStatus('error'));

        return () => { if (handle != null || handle.abort != null) handle.abort(); }
    }, [props.ID, trigger, page, sortKey, ascending])

    React.useEffect(() => {
        if (props.ID > 0) {
            let sqlString = `(SELECT AssetRelationshipTypeID FROM AssetRelationshipTypeAssetType LEFT JOIN Asset ON `
            sqlString = sqlString +  `Asset.AssetTypeID <> ${props.TypeID} AND Asset.AssetTypeID = AssetRelationshipTypeAssetType.assetTypeID AND `
            sqlString = sqlString +  `Asset.ID IN (SELECT AssetID FROM AssetLocation WHERE LocationID IN (Select LocationID FROM AssetLocation WHERE AssetID = ${props.ID})) `
            sqlString = sqlString +  `GROUP BY AssetRelationshipTypeAssetType.AssetTypeID, AssetRelationshipTypeAssetType.AssetRelationshipTypeID `
            sqlString = sqlString +  `HAVING COUNT(Asset.ID) > 0)`
            const filter: Search.IFilter<OpenXDA.Types.AssetConnectionType>[] = [
                { FieldName: 'ID', SearchText: `(SELECT AssetRelationshipTypeID FROM AssetRelationshipTypeAssetType WHERE AssetTypeID = ${props.TypeID})`, Operator: 'IN', Type: 'query', IsPivotColumn: false },
                {
                    FieldName: 'ID', SearchText: sqlString, Operator: 'IN', Type: 'query', IsPivotColumn: false
                }
                ]
            dispatch(AssetConnectionTypeSlice.DBSearch({ filter: filter }))
        }
        }, [props.TypeID])

    React.useEffect(() => {
        if (selectedTypeID == 0) {
            setLocalAssets([]);
            return;
        }
        let handle = getAssets();
        return () => { if (handle != null && handle.abort != null) handle.abort(); }

    }, [selectedTypeID])

    React.useEffect(() => {
        let index = assetConnectionTypes.findIndex(t => t.ID == selectedTypeID);
        if (index == -1 && assetConnectionTypes.length> 0)
            setSelectedtypeID(assetConnectionTypes[0].ID)
    }, [assetConnectionTypes])

    React.useEffect(() => {
        let index = localAssets.findIndex(t => t.ID == selectedAssetID);
        if (index == -1 && localAssets.length > 0)
            setSelectedAssetID(localAssets[0].ID)
    }, [localAssets])
   

    function getAssets(): JQuery.jqXHR<string> {
        const filter = [
            { FieldName: 'ID', SearchText: `(SELECT AssetID FROM AssetLocation WHERE LocationID IN (SELECT LocationID FROM AssetLocation WHERE AssetID = ${props.ID}))`, Operator: 'IN', Type: 'query', IsPivotColumn: false },
            { FieldName: 'AssetTypeID', SearchText: `(SELECT AssetTypeID FROM AssetRelationshipTypeAssetType WHERE AssetRelationshipTypeID = ${selectedTypeID} AND AssetTypeID <> ${props.TypeID})`, Operator: 'IN', Type: 'query', IsPivotColumn: false }
        ]
        setStatus('loading');
        return $.ajax({
            type: 'POST',
            url: `${homePath}api/OpenXDA/Asset/SearchableList`,
            contentType: "application/json; charset=utf-8",
            dataType: 'json',
            data: JSON.stringify({ Searches: filter, OrderBy: 'AssetName', Ascending: false }),
            cache: false,
            async: true
        }).done((d) => {
            setStatus('idle')
            setLocalAssets(JSON.parse(d) as OpenXDA.Types.Asset[]);
        }).fail(() => setStatus('error'));
    }

    async function deleteAssetConnection(connection: AssetConnection) {
        setStatus('loading')
        return $.ajax({
            type: "DELETE",
            url: `${homePath}api/OpenXDA/Asset/${props.ID}/AssetConnection/${connection.AssetID}`,
            contentType: "application/json; charset=utf-8",
            dataType: 'json',
            cache: true,
            async: true
        }).done(() => {
            setTrigger(x => x + 1);

        }).fail(() => {
            setStatus('error')
        });
    }

    function addConnection() {
        setStatus('loading')
        $.ajax({
            type: "POST",
            url: `${homePath}api/OpenXDA/AssetConnection/Add`,
            contentType: "application/json; charset=utf-8",
            dataType: 'json',
            data: JSON.stringify({ ID: 0, AssetRelationshipTypeID: selectedTypeID, ParentID: props.ID, ChildID: selectedAssetID}),
            cache: false,
            async: true
        }).done(() => {
            setTrigger(x => x + 1);
        }).fail(() => {
            setStatus('error')
        });
    }


    function handleSelect(item) {
        navigate(GetURL(SCUrl.Asset, new URLSearchParams({ AssetID: item.row.AssetID.toString() })));
    }

    function hasPermissions(): boolean {
        if (roles.indexOf('Administrator') < 0 && roles.indexOf('Engineer') < 0)
            return false;
        return true;
    }

    if (status == 'error' || actStatus == 'error')
        return <div className="card" style={{ marginBottom: 10 }}>
            <div className="card-header">
                <div className="row">
                    <div className="col">
                        <h4>Assets:</h4>
                    </div>
                </div>
            </div>
            <div className="card-body">
                <div style={{ width: '100%', height: '200px' }}>
                    <div style={{ height: '40px', margin: 'auto', marginTop: 'calc(50% - 20 px)' }}>
                        <ServerErrorIcon Show={true} Size={40} Label={'A Server Error Occurred. Please Reload the Application.'} />
                    </div>
                </div>
            </div>
        </div>

    if (status == 'loading' || actStatus == 'loading' )
        return <div className="card" style={{ marginBottom: 10 }}>
            <div className="card-header">
                <div className="row">
                    <div className="col">
                        <h4>Assets:</h4>
                    </div>
                </div>
            </div>
            <div className="card-body">
                <div style={{ width: '100%', height: '200px' }}>
                    <div style={{ height: '40px', margin: 'auto', marginTop: 'calc(50% - 20 px)' }}>
                        <LoadingIcon Show={true} Size={40} Label={''} />
                    </div>
                </div>
            </div>
        </div>

    const connectionsAvailable = !(assetConnectionTypes == undefined) && (assetConnectionTypes.length > 0);
    return (
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="card-header">
                <div className="row">
                    <div className="col">
                        <h4>Connections:</h4>
                    </div>
                </div>
                <div className="row">
                    <div className="col">
                        <p style={{ marginTop: 2, marginBottom: 2 }}>
                            {`Displaying Asset Connection(s) ${totalRecords > 0 ? (recordsPerPage * page + 1) : 0} - ${recordsPerPage * page + assetConnections.length} out of ${totalRecords}`}
                        </p>
            </div>
                </div>
            </div>
            <div className="card-body d-flex flex-column" style={{ flex: 1, overflow: 'hidden' }}>
                <div className="row d-flex flex-column" style={{ flex: 1, overflow: 'hidden' }}>
                <Table<AssetConnection>
                    TableClass="table table-hover"
                    Data={assetConnections}
                    SortKey={sortKey}
                    Ascending={ascending}
                    OnSort={(d) => {
                            if (d.colKey === sortKey) setAscending(a => !a);
                            else setSortKey(d.colField);
                    }}
                    TableStyle={{ height: '100%' }}
                    TheadStyle={{ fontSize: 'smaller' }}
                    RowStyle={{ fontSize: 'smaller' }}
                    OnClick={handleSelect}
                    Selected={(item) => false}
                    KeySelector={(item) => item.AssetID}
                >
                    <Column<AssetConnection>
                        Key={'AssetName'}
                        AllowSort={true}
                        Field={'AssetName'}
                        HeaderStyle={{ width: 'auto' }}
                        RowStyle={{ width: 'auto' }}
                    > Asset Name
                    </Column>
                    <Column<AssetConnection>
                        Key={'AssetKey'}
                        AllowSort={true}
                        Field={'AssetKey'}
                        HeaderStyle={{ width: 'auto' }}
                        RowStyle={{ width: 'auto' }}
                    > Asset Key
                    </Column>
                    <Column<AssetConnection>
                        Key={'Name'}
                        AllowSort={true}
                        Field={'Name'}
                        HeaderStyle={{ width: 'auto' }}
                        RowStyle={{ width: 'auto' }}
                    > Relationship
                    </Column>
                    <Column<AssetConnection>
                        Key={'DeleteButton'}
                        AllowSort={false}
                        HeaderStyle={{ width: '6%' }}
                        RowStyle={{ width: '6%' }}
                        Content={({ item }) => <>
                            <button className={"btn btn-sm" + (!hasPermissions() ? ' disabled' : '')} onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (hasPermissions()) deleteAssetConnection(item);
                            }}><span><ReactIcons.TrashCan Color="var(--danger)" Size={20} /></span></button>
                        </> }
                    > <p></p>
                    </Column>
                </Table>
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
            </div>
            <div className="card-footer">
                <div className="btn-group mr-2">
                    <button className={"btn btn-info pull-right" + (!hasPermissions() ? ' disabled' : '')} data-tooltip='Connect'
                        onMouseEnter={() => setHover('Update')} onMouseLeave={() => setHover('None')} onClick={(evt) => { evt.preventDefault(); if (hasPermissions()) setShowModal(true); }}>Add Connection</button>
                </div>
                <ToolTip Show={hover == 'Update' && !hasPermissions()} Position={'top'} Target={"Connect"}>
                    <p>Your role does not have permission. Please contact your Administrator if you believe this to be in error.</p>
                </ToolTip>
            </div>

            <Modal Show={showModal} Title={'Add Connection to ' + (props.Name ?? 'Asset')} ShowCancel={false} ShowX={true}
                CallBack={(conf) => {
                    if (conf)
                        addConnection();
                    setShowModal(false);
                }} ConfirmText={'Save'} DisableConfirm={!connectionsAvailable}>
                {connectionsAvailable ?
                    <>
                        <div className="alert alert-info" role="alert">
                            <p>Connected Assets must be located at the same Substation.</p>
                            <p>
                                If an Asset does not show up in the dropdown, the selected connection type is not valid for the two Assets,
                                or they are not located at the same Substation.
                            </p>
                        </div>
                        <div className="form-group">
                            <label>Select Connection Type:</label>
                            <select className="form-control" value={selectedTypeID} onChange={(evt) => {
                                setSelectedtypeID(parseInt(evt.target.value))
                            }}>
                                {assetConnectionTypes.map(als => <option value={als.ID} key={als.ID}>{als.Name}</option>)}
                            </select>

                            <label>Select Connecting Asset:</label>
                            <select className="form-control" value={selectedAssetID} onChange={(evt) => {
                                setSelectedAssetID(parseInt(evt.target.value));
                            }}>
                                {localAssets.map(als => <option value={als.ID} key={als.ID}>{als.AssetName} ({als.AssetKey})</option>)}
                            </select>
                        </div>
                    </> :
                    <div className="alert alert-warning" role="alert">
                        <p>There are no Assets at this Substation that can be connected to {props.Name}.</p>
                    </div>}
            </Modal>
        </div>
                
    );

}

export default AssetConnectionWindow;