// ******************************************************************************************************
//  GroupUsers.tsx - Gbtc
//
//  Copyright © 2023, Grid Protection Alliance.  All Rights Reserved.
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
//  02/23/2023 - C. Lackner
//       Generated original version of source code.
// ******************************************************************************************************

import * as React from 'react';
import { Application } from '@gpa-gemstone/application-typings';
import * as _ from 'lodash';
import { LoadingScreen, GenericController, SearchBar } from '@gpa-gemstone/react-interactive';
import { ISecurityGroup } from '../Types';
import { Table, Column, Paging } from '@gpa-gemstone/react-table';
import ControllerSelectPopup from '../../Common/CommonComponents/ControllerSelectPopup'

const RemoteUserAccountController = new GenericController<Application.Types.iUserAccount>(`${homePath}api/SystemCenter/RemoteUserAccount`, "Name", false);

const GroupUser = (props: { Group: ISecurityGroup }) => {

    const [showSelect, setShowSelect] = React.useState<boolean>(false);
    const [users, setUsers] = React.useState<Application.Types.iUserAccount[]>([]);
    const [groupUsers, setGroupUsers] = React.useState<Application.Types.iUserAccount[]>([]);
    const [asc, setAsc] = React.useState<boolean>(true);
    const [sortField, setSortField] = React.useState<keyof Application.Types.iUserAccount>('AccountName');

    const [page, setPage] = React.useState<number>(0);
    const [totalPages, setTotalPages] = React.useState<number>(0);
    const [totalRecords, setTotalRecords] = React.useState<number>(0);
    const [recordsPerPage, setRecordsPerPage] = React.useState<number>(0);

    const [refreshTrigger, setRefreshTrigger] = React.useState<boolean>(false);

    const [status, setStatus] = React.useState<Application.Types.Status>('uninitiated');
    const [groupStatus, setGroupStatus] = React.useState<Application.Types.Status>('uninitiated');

    // fetch group's users, paged and sorted for the table
    React.useEffect(() => {
        if (props.Group.Type != 'Database')
            return;

        setStatus('loading')

        const handle = $.ajax({
            type: "POST",
            url: `${homePath}api/SystemCenter/FullSecurityGroup/Users/PagedList/${props.Group.ID}/${page}`,
            contentType: "application/json; charset=utf-8",
            cache: false,
            async: true,
            data: JSON.stringify({ OrderBy: sortField, Ascending: asc })
        }).done((d) => {
            setUsers(JSON.parse(d.Data as unknown as string));
            setTotalPages(d.NumberOfPages);
            setTotalRecords(d.TotalRecords);
            setRecordsPerPage(d.RecordsPerPage);
            if (page >= d.NumberOfPages)
                setPage(Math.max(d.NumberOfPages - 1, 0));
            setStatus('idle');
        }).fail(() => setStatus('error'));

        return () => { if (handle != null && handle.abort != null) handle.abort(); }
    }, [props.Group.ID, props.Group.Type, asc, sortField, page, refreshTrigger])

    // fetch all of group's users to use as the base 'selected' users in the selection popup.
    React.useEffect(() => {
        if (props.Group.Type != 'Database')
            return;

        setGroupStatus('loading')

        const handle = $.ajax({
            type: "GET",
            url: `${homePath}api/SystemCenter/FullSecurityGroup/Users/${props.Group.ID}`,
            contentType: "application/json; charset=utf-8",
            cache: false,
            async: true
        }).done((d) => {
            setGroupStatus('idle');
            setGroupUsers(d);
        }).fail(() => setGroupStatus('error'));

        return () => { if (handle != null && handle.abort != null) handle.abort(); }
    }, [props.Group.ID, props.Group.Type, refreshTrigger])

    function saveUser(u) {
        if (props.Group.Type != 'Database')
            return;

        setStatus('loading');

        return $.ajax({
            type: "POST",
            url: `${homePath}api/SystemCenter/FullSecurityGroup/AddUser/${props.Group.ID}`,
            contentType: "application/json; charset=utf-8",
            data: JSON.stringify(u),
            cache: false,
            async: true
        }).done((d) => {
            setRefreshTrigger(val => !val);
            setStatus('idle');
        }, () => setStatus('error'));
    }

    if (props.Group == null)
        return null;
    return (
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="card-header">
                <div className="row">
                    <div className="col">
                        <h4>Users:</h4>
                    </div>
                </div>
                <div className="row">
                    <div className="col">
                        <p style={{ marginTop: 2, marginBottom: 2 }}>
                            {status === 'error' ? 'Could not complete Search' :
                                status === 'loading' ? 'Loading...' :
                                    `Displaying User(s) ${totalRecords > 0 ? (recordsPerPage * page + 1) : 0} - ${recordsPerPage * page + users.length} out of ${totalRecords}`}
                        </p>
                    </div>
                </div>
            </div>
            <LoadingScreen Show={status === 'loading' || groupStatus === 'loading'} />
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                {props.Group.Type == 'Azure' ? <div className="alert alert-info">
                    Users in an Azure Group cannot be edited in System Center. To add or remove Users, please contact your Azure Administrator.
                </div> : null}
                {props.Group.Type == 'AD' ? <div className="alert alert-info">
                    Users in an Active Directory Group cannot be edited in System Center. To add or remove Users, please contact your AD Administrator.
                </div> : null}
                {props.Group.Type == 'Database' ?
                    <>
                        <div className='row d-flex flex-column' style={{ flex: 1, overflow: 'hidden' }}>
                            <div className='col-12 d-flex flex-column' style={{ height: '100%', overflow: 'hidden' }}>
                                <Table<Application.Types.iUserAccount>
                                    TableClass="table table-hover"
                                    Data={users}
                                    SortKey={sortField}
                                    Ascending={asc}
                                    OnSort={(d) => {
                                        if (d.colField === sortField)
                                            setAsc(!asc);
                                        else {
                                            setAsc(true);
                                            setSortField(d.colField);
                                        }
                                    }}
                                    TableStyle={{ padding: 0, width: '100%', tableLayout: 'fixed', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
                                    TheadStyle={{ fontSize: 'smaller', display: 'table', tableLayout: 'fixed', width: '100%' }}
                                    TbodyStyle={{ display: 'block', overflowY: 'auto', flex: 1, width: '100%' }}
                                    RowStyle={{ fontSize: 'smaller', display: 'table', tableLayout: 'fixed', width: '100%' }}
                                    Selected={(item) => false}
                                    KeySelector={(item) => item.ID}
                                >
                                    <Column<Application.Types.iUserAccount>
                                        Key={'AccountName'}
                                        AllowSort={true}
                                        Field={'AccountName'}
                                        HeaderStyle={{ width: 'auto' }}
                                        RowStyle={{ width: 'auto' }}
                                    > Username
                                    </Column>
                                    <Column<Application.Types.iUserAccount>
                                        Key={'FirstName'}
                                        AllowSort={true}
                                        Field={'FirstName'}
                                        HeaderStyle={{ width: 'auto' }}
                                        RowStyle={{ width: 'auto' }}
                                    > First Name
                                    </Column>
                                    <Column<Application.Types.iUserAccount>
                                        Key={'LastName'}
                                        AllowSort={true}
                                        Field={'LastName'}
                                        HeaderStyle={{ width: 'auto' }}
                                        RowStyle={{ width: 'auto' }}
                                    > Last Name
                                    </Column>
                                    <Column<Application.Types.iUserAccount>
                                        Key={'Phone'}
                                        AllowSort={true}
                                        Field={'Phone'}
                                        HeaderStyle={{ width: 'auto' }}
                                        RowStyle={{ width: 'auto' }}
                                    > Phone
                                    </Column>
                                    <Column<Application.Types.iUserAccount>
                                        Key={'Email'}
                                        AllowSort={true}
                                        Field={'Email'}
                                        HeaderStyle={{ width: 'auto' }}
                                        RowStyle={{ width: 'auto' }}
                                    > Email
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
                    </>
                    : null}
            </div>
            <div className="card-footer">
                <div className="btn-group mr-2">
                    <button className="btn btn-info"
                        onClick={() => setShowSelect(true)}
                        disabled={props.Group.Type !== 'Database'}>Add Users</button>
                </div>
            </div>
            <ControllerSelectPopup<Application.Types.iUserAccount>
                PrimaryKey={'ID'}
                Controller={RemoteUserAccountController}
                Selection={groupUsers}
                OnClose={(selected, conf) => {
                    setShowSelect(false);
                    if (!conf) return;
                    saveUser(selected);
                }}
                Show={showSelect}
                Type={'multiple'}
                Title={"Add Users to " + props.Group.Name}
                DisableConfirm={groupStatus != 'idle'}
                Searchbar={(children, setFilters) => <SearchBar<Application.Types.iUserAccount>
                    SetFilter={setFilters}
                    CollumnList={[
                        { label: 'First Name', key: 'FirstName', type: 'string', isPivotField: false },
                        { label: 'Last Name', key: 'LastName', type: 'string', isPivotField: false },
                        { label: 'Email', key: 'Email', type: 'string', isPivotField: false }
                    ]}
                    Direction={'left'}
                    defaultCollumn={{ label: 'Username', key: 'Name', type: 'string', isPivotField: false }}
                    Width={'50%'}
                    Label={'Search'}
                >
                    {children}
                </SearchBar>}
            >
                <Column Key="Name" Field="Name" HeaderStyle={{ width: 'auto' }} RowStyle={{ width: '10%' }}
                >Username</Column>
                <Column Key="FirstName" Field="FirstName" HeaderStyle={{ width: 'auto' }} RowStyle={{ width: '10%' }}
                >First Name</Column>
                <Column Key="LastName" Field="LastName" HeaderStyle={{ width: 'auto' }} RowStyle={{ width: '10%' }}
                >Last Name</Column>
                <Column Key="Phone" Field="Phone" HeaderStyle={{ width: 'auto' }} RowStyle={{ width: '10%' }}
                >Phone</Column>
                <Column Key="Email" Field="Email" HeaderStyle={{ width: 'auto' }} RowStyle={{ width: 'auto' }}
                >Email</Column>
            </ControllerSelectPopup>
        </div>
    );

}

export default GroupUser;
