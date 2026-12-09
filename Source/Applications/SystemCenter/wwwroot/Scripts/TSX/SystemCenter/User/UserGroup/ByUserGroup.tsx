// ******************************************************************************************************
//  ByUserGroup.tsx - Gbtc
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
import { Table, Column, Paging } from '@gpa-gemstone/react-table';
import { ReactIcons } from '@gpa-gemstone/gpa-symbols';
import { SearchBar, Search, Modal, ServerErrorIcon, LoadingScreen, GenericController } from '@gpa-gemstone/react-interactive';
import { Application } from '@gpa-gemstone/application-typings';
import * as _ from 'lodash';
import { useNavigate } from "react-router-dom";
import { ISecurityGroup } from '../Types';
import GroupForm from './GroupForm';
import AppStatus from '../../Common/CommonComponents/AppStatus';
import { SCUrl } from '../../constants';
import { GetURL } from '../../Common/HelperFunctions';

const defaultSearchcols: Search.IField<Application.Types.iSecurityGroup>[] = [
    { label: 'Name', key: 'DisplayName', type: 'string', isPivotField: false },
    { label: 'Description', key: 'Description', type: 'string', isPivotField: false },
    { label: 'Type', key: 'Type', type: 'enum', enum: [{ Label: 'AD', Value: 'AD' }, { Label: 'Database', Value: 'Database' },{ Label: 'Azure', Value: 'Azure' }], isPivotField: false },
];

const emptyGroup: ISecurityGroup = { Name: "", CreatedBy: "", CreatedOn: new Date(), Description: "", DisplayName: "", ID: "00000000-0000-0000-0000-000000000000", Type: "Database", UpdatedOn: new Date() };

const SecurityGroupController = new GenericController<ISecurityGroup>(`${homePath}api/SystemCenter/FullSecurityGroup`, "DisplayName" as keyof ISecurityGroup);

const ByUser: Application.Types.iByComponent = (props) => {
    let navigate = useNavigate();

    const [search, setSearch] = React.useState<Search.IFilter<ISecurityGroup>[]>([]);
    const [data, setData] = React.useState<ISecurityGroup[]>([]);

    const [searchStatus, setSearchStatus] = React.useState<Application.Types.Status>('uninitiated');

    const [sortField, setSortField] = React.useState<keyof ISecurityGroup>('DisplayName');
    const [ascending, setAscending] = React.useState<boolean>(true);
    const [page, setPage] = React.useState<number>(0);
    const [totalPages, setTotalPages] = React.useState<number>(0);
    const [totalRecords, setTotalRecords] = React.useState<number>(0);
    const [recordsPerPage, setRecordsPerPage] = React.useState<number>(0);

    const [refreshTrigger, setRefreshTrigger] = React.useState<boolean>(false);
    const [showModal, setShowModal] = React.useState<boolean>(false);
    const [groupError, setGroupError] = React.useState<string[]>([]);

    const [newGroup, setNewGroup] = React.useState<ISecurityGroup>(emptyGroup);

    const [pageStatus, setPageStatus] = React.useState<Application.Types.Status>('uninitiated');

    // fetch data paged and sorted for the table
    React.useEffect(() => {
        setSearchStatus('loading');
        const handle = SecurityGroupController.PagedSearch(search, sortField, ascending, page);
        handle.done((d) => {
            setData(JSON.parse(d.Data as unknown as string))
            setTotalPages(d.NumberOfPages);
            setTotalRecords(d.TotalRecords);
            setRecordsPerPage(d.RecordsPerPage);
            if (page >= d.NumberOfPages)
                setPage(Math.max(d.NumberOfPages - 1, 0));
            setSearchStatus('idle')
        }).fail(() => setSearchStatus('error'));

        return () => { if (handle != null && handle.abort != null) handle.abort() }
    }, [sortField, ascending, search, page, refreshTrigger])

    if (pageStatus === 'error')
        return <div style={{ width: '100%', height: '100%' }}>
            <ServerErrorIcon Show={true} Label={'A Server Error Occurred. Please Reload the Application.'} />
        </div>;

    return (
        <div className="container-fluid d-flex h-100 flex-column" style={{ height: 'inherit' }}>
            <LoadingScreen Show={pageStatus === 'loading'} />
            <div className="row">
                <SearchBar<ISecurityGroup> CollumnList={defaultSearchcols} SetFilter={setSearch}
                    Direction={'left'} defaultCollumn={{ label: 'Name', key: 'DisplayName', type: 'string', isPivotField: false }} Width={'50%'} Label={'Search'}
                    ShowLoading={searchStatus === 'loading'} ResultNote={searchStatus === 'error' ? 'Could not complete Search' : `Displaying User Group(s) ${totalRecords > 0 ? (recordsPerPage * page + 1) : 0} - ${recordsPerPage * page + data.length} out of ${totalRecords}`}
                    StorageID="UsersGroupFilter"
                    GetEnum={() => {
                        return () => { }
                    }}
                >
                <li className="nav-item" style={{ width: '15%', paddingRight: 10 }}>
                    <fieldset className="border" style={{ padding: '10px', height: '100%' }}>
                        <legend className="w-auto" style={{ fontSize: 'large' }}>Actions:</legend>
                        <form>
                            <button className="btn btn-info btn-block" onClick={(event) => { event.preventDefault(); setShowModal(true) }}>Add User Group</button>
                        </form>
                    </fieldset>
                    </li>
                    <li className="nav-item">
                        <fieldset className="border" style={{ padding: '10px', height: '100%' }}>
                            <legend className="w-auto" style={{ fontSize: 'large' }}>Connection Status:</legend>
                            <div className="form-group">
                                <AppStatus
                                    Name="Azure Connection"
                                    Endpoint={`${homePath}api/SystemCenter/Azure/CheckConnection`}
                                    IsCondensed={false}
                                />
                            </div>
                        </fieldset>
                    </li>
            </SearchBar>
            </div>

            <div className="row" style={{flex: 1, overflow: 'hidden'}}>
                <div className={'col-12'} style={{ height: '100%', overflow: 'hidden' }}>
                    <Table<ISecurityGroup>
                        TableClass="table table-hover"
                        Data={data}
                        SortKey={sortField}
                        Ascending={ascending}
                        OnSort={(d) => {
                            if (d.colKey === sortField)
                                setAscending(a => !a);
                            else {
                                setAscending(true);
                                setSortField(d.colKey as keyof ISecurityGroup);
                            }
                        }}
                        OnClick={(d) => navigate(GetURL(SCUrl.UserGroup, new URLSearchParams({ GroupID: d.row.ID.toString() })))}
                        TableStyle={{
                            padding: 0, width: '100%', height: '100%',
                            tableLayout: 'fixed', overflow: 'hidden', display: 'flex', flexDirection: 'column'
                        }}
                        TheadStyle={{ fontSize: 'smaller', display: 'table', tableLayout: 'fixed', width: '100%' }}
                        TbodyStyle={{ display: 'block', overflowY: 'auto', flex: 1 }}
                        RowStyle={{ fontSize: 'smaller', display: 'table', tableLayout: 'fixed', width: '100%' }}
                        Selected={(item) => false}
                        KeySelector={(item) => item.ID}
                    >
                        <Column<ISecurityGroup>
                            Key={'DisplayName'}
                            AllowSort={true}
                            Field={'DisplayName'}
                            HeaderStyle={{ width: 'auto' }}
                            RowStyle={{ width: 'auto' }}
                        > Name
                        </Column>
                        <Column<ISecurityGroup>
                            Key={'Description'}
                            AllowSort={true}
                            Field={'Description'}
                            HeaderStyle={{ width: 'auto' }}
                            RowStyle={{ width: 'auto' }}
                        > Description
                        </Column>
                        <Column<ISecurityGroup>
                            Key={'CreatedOn'}
                            AllowSort={true}
                            Field={'CreatedOn'}
                            HeaderStyle={{ width: 'auto' }}
                            RowStyle={{ width: 'auto' }}
                        > Added On
                        </Column>
                        <Column<ISecurityGroup>
                            Key={'CreatedBy'}
                            AllowSort={true}
                            Field={'CreatedBy'}
                            HeaderStyle={{ width: 'auto' }}
                            RowStyle={{ width: 'auto' }}
                        > Created By
                        </Column>
                        <Column<ISecurityGroup>
                            Key={'Type'}
                            AllowSort={true}
                            Field={'Type'}
                            HeaderStyle={{ width: 'auto' }}
                            RowStyle={{ width: 'auto' }}
                        > Type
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
            <Modal Show={showModal} Size={'lg'} ShowCancel={false} ShowX={true} ConfirmText={'Save'}
                Title={'Add New User Group'} CallBack={(confirm) => {
                    if (confirm)
                        SecurityGroupController.DBAction(
                            'POST',
                            { ...newGroup, Name: ((newGroup.Name?.length ?? 0) > 0 ? newGroup.Name : newGroup.DisplayName) }
                        ).then(() => setRefreshTrigger(val => !val));
                    setShowModal(false);
                }}
                ConfirmShowToolTip={groupError.length > 0}
                ConfirmToolTipContent={<>
                    {groupError.map((t, i) => <p key={i}><ReactIcons.CrossMark Color="var(--danger)" /> {t}</p>)}
                </>}
                DisableConfirm={groupError.length > 0}
            >
                <GroupForm Group={newGroup} Setter={(u) => setNewGroup(u)} Edit={false} SetErrors={setGroupError} />
            </Modal>
        </div>
    )

}

export default ByUser;
