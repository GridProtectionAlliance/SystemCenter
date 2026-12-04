//******************************************************************************************************
//  ByMeter.tsx - Gbtc
//
//  Copyright © 2019, Grid Protection Alliance.  All Rights Reserved.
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
//  08/22/2019 - Billy Ernest
//       Generated original version of source code.
//
//******************************************************************************************************

import * as React from 'react';
import { Table, Column, Paging } from '@gpa-gemstone/react-table';
import * as _ from 'lodash';
import { Application, SystemCenter } from '@gpa-gemstone/application-typings';
import { SystemCenter as SCGlobal } from '../global';
import { Search, SearchBar } from '@gpa-gemstone/react-interactive';
import { useAppDispatch, useAppSelector } from '../hooks';
import { SystemCenterSettingSlice } from '../Store/Store';
import moment from 'moment';
import { ReactIcons } from '@gpa-gemstone/gpa-symbols';
import AppStatus from '../Common/CommonComponents/AppStatus';
import { ToolTip } from '@gpa-gemstone/react-forms';
import { SCUrl } from '../constants';
import { GetURL } from '../Common/HelperFunctions';

interface IPagedResult {
    Data: string,
    NumberOfPages: number,
    TotalRecords: number,
    RecordsPerPage: number
}

const defaultSearchcols: Search.IField<SCGlobal.DeviceHealthReport>[] = [
    { label: 'Name', key: 'Name', type: 'string', isPivotField: false },
    { label: 'Substation', key: 'LocationKey', type: 'string', isPivotField: false },
    { label: 'Model', key: 'Model', type: 'string', isPivotField: false },
    { label: 'TSC', key: 'TSC', type: 'string', isPivotField: false },
    { label: 'Sector', key: 'Sector', type: 'string', isPivotField: false },
    { label: 'IP', key: 'IP', type: 'string', isPivotField: false },
    { label: 'Last Successful Connection', key: 'LastGood', type: 'datetime', isPivotField: false },
    { label: 'Bad Days', key: 'BadDays', type: 'number', isPivotField: false },
    { label: 'MIC', key: 'MICStatus', type: 'enum', enum: [{ Value: 'Warning', Label: 'Warning' }, { Value: 'Error', Label: 'Error' }], isPivotField: false },
    { label: 'miMD', key: 'MiMDStatus', type: 'enum', enum: [{ Value: 'Warning', Label: 'Warning' }, { Value: 'Error', Label: 'Error' }], isPivotField: false },
    { label: 'XDA', key: 'XDAStatus', type: 'enum', enum: [{ Value: 'Warning', Label: 'Warning' }, { Value: 'Error', Label: 'Error' }], isPivotField: false },
    { label: 'Last Config Change', key: 'LastConfigChange', type: 'datetime', isPivotField: false },

];

const DeviceHealthReportEndpoint = `${homePath}api/DeviceHealthReport/`;

const DeviceHealthReport: Application.Types.iByComponent = (props) => {
    let dispatch = useAppDispatch();

    const [search, setSearch] = React.useState<Search.IFilter<SCGlobal.DeviceHealthReport>[]>([]);

    const [data, setData] = React.useState<SCGlobal.DeviceHealthReport[]>([]);

    const [sortKey, setSortKey] = React.useState<string>('Name');
    const [filterableList, setFilterableList] = React.useState<Search.IField<SCGlobal.DeviceHealthReport>[]>(defaultSearchcols);
    const [searchState, setSearchState] = React.useState<('Idle' | 'Loading' | 'Error')>('Idle');

    const [ascending, setAscending] = React.useState<boolean>(true);

    const settings = useAppSelector(SystemCenterSettingSlice.Data);
    const settingStatus = useAppSelector(SystemCenterSettingSlice.Status);
    const [hovered, setHovered] = React.useState<number>(null);
    const [pagedData, setPagedData] = React.useState<IPagedResult>({TotalRecords: 0, NumberOfPages: 0, Data: '', RecordsPerPage: 0});
    const [page, setPage] = React.useState<number>(0);

    React.useEffect(() => {
        let handle = getMeters();
        handle.done((dt: string) => {
            setSearchState('Idle');
            const pagedResults = JSON.parse(dt) as IPagedResult;
            setPagedData(pagedResults);
            setData(JSON.parse(pagedResults.Data) as SCGlobal.DeviceHealthReport[])
        }).fail((d) => setSearchState('Error'));

        return function cleanup() {
            if (handle.abort != null)
                handle.abort();
        }
    }, [sortKey, ascending, search, page]);

    React.useEffect(() => {
        let handle = getAdditionalFields();
        return () => {
            if (handle.abort != null) handle.abort();
        }
    }, []);

    React.useEffect(() => {
        if (settingStatus == 'uninitiated' || settingStatus == 'changed')
            dispatch(SystemCenterSettingSlice.Fetch());
    }, [settingStatus]);

    function getMeters(): JQuery.jqXHR<string> {
        setSearchState('Loading');
        let searches = search.map(s => { if (defaultSearchcols.findIndex(item => item.key == s.FieldName) == -1) return { ...s, IsPivotColumn: true }; else return s; })
        return $.ajax({
            type: "Post",
            url: `${homePath}api/DeviceHealthReport/PagedList/${page}`,
            contentType: "application/json; charset=utf-8",
            dataType: 'json',
            data: JSON.stringify({ Searches: searches, OrderBy: sortKey, Ascending: ascending }),
            cache: false,
            async: true
        });
    }

    function handleSelect(item, event) {
        //if (event.target.tagName !== 'TR' && event.target.tagName !== 'TD') return
        //const pathname = `${homePath}index.cshtml?name=DeviceIssuesPage&MeterID=${item.row.ID}`;
        //window.open(pathname, '_blank');
    }

    function getAdditionalFields(): JQuery.jqXHR<Array<SystemCenter.Types.AdditionalField>> {
        let handle = $.ajax({
            type: "GET",
            url: `${homePath}api/SystemCenter/AdditionalFieldView/ParentTable/Meter/FieldName/0`,
            contentType: "application/json; charset=utf-8",
            cache: false,
            async: true
        });

        function ConvertType(type: string) {
            if (type == 'string' || type == 'integer' || type == 'number' || type == 'datetime' || type == 'boolean')
                return { type: type }
            return {
                type: 'enum', enum: [{ Label: type, Value: type }]
            }
        }

        handle.done((d: Array<SystemCenter.Types.AdditionalFieldView>) => {
            let ordered = _.orderBy(defaultSearchcols.concat(d.filter(item => item.Searchable).map(item => (
                { label: `[AF${item.ExternalDB != undefined ? " " + item.ExternalDB : ''}] ${item.FieldName}`, key: item.FieldName, ...ConvertType(item.Type) } as Search.IField<SCGlobal.DeviceHealthReport>
            ))), ['label'], ["asc"]);
            setFilterableList(ordered)
        });

        return handle;
    }

    function trimString(text: string, maxLength: number) {
        if (text == undefined)
            return '';
        else if (text.length > maxLength)
            return <span title={text}>{text.substring(0, maxLength - 1)}...</span>
        else
            return text;
    }

    const standardSearch: Search.IField<SCGlobal.DeviceHealthReport> = { label: 'Name', key: 'Name', type: 'string', isPivotField: false };

    return (
        <div className="container-fluid d-flex h-100 flex-column" style={{ height: 'inherit' }}>
            <div className="row">
                <SearchBar<SCGlobal.DeviceHealthReport> CollumnList={filterableList} SetFilter={setSearch} Direction={'left'} defaultCollumn={standardSearch} Width={'50%'} Label={'Search'} StorageID="DeviceHealthReportFilter"
                    ShowLoading={searchState == 'Loading'} ResultNote={searchState == 'Error' ? 'Could not complete Search' : ('Displaying Device Health Report(s) ' + (pagedData.TotalRecords > 0 ? (pagedData.RecordsPerPage * page + 1) : 0) + ' - ' + (pagedData.RecordsPerPage * page + data.length)) + ' out of ' + pagedData.TotalRecords}
                    GetEnum={(setOptions, field) => {
                        let handle = null;
                        if (field.type != 'enum' || field.enum == undefined || field.enum.length != 1)
                            return () => { };

                        handle = $.ajax({
                            type: "GET",
                            url: `${homePath}api/ValueList/Group/${field.enum[0].Value}`,
                            contentType: "application/json; charset=utf-8",
                            dataType: 'json',
                            cache: true,
                            async: true
                        });

                        handle.done(d => setOptions(d.map(item => ({ Value: item.Value.toString(), Label: item.Text }))))
                        return () => { if (handle != null && handle.abort == null) handle.abort(); }
                    }}
                >
                    <li className="nav-item">
                        <fieldset className="border" style={{ padding: '10px', height: '100%' }}>
                            <legend className="w-auto" style={{ fontSize: 'large' }}>Connection Status:</legend>
                            <div className="form-group">

                                <AppStatus
                                    Name="openMIC"
                                    Endpoint={`${DeviceHealthReportEndpoint}/OpenMICStatus`}
                                    IsCondensed={true}
                                />
                                <AppStatus
                                    Name="SCADA Trigger"
                                    Endpoint={`${DeviceHealthReportEndpoint}/ScadaTriggerStatus`}
                                    IsCondensed={false}
                                />

                            </div>
                        </fieldset>
                    </li>
                </SearchBar>
            </div>
            <div className={'row'} style={{ flex: 1, overflow: 'hidden' }}>
                <div className={'col-12 p-0'} style={{ height: '100%', overflow: 'hidden' }}>
                    <Table<SCGlobal.DeviceHealthReport>
                        TableClass="table table-hover"
                        Data={data}
                        SortKey={sortKey}
                        Ascending={ascending}
                        OnSort={(d) => {
                            if (d.colKey === sortKey)
                                setAscending(!ascending);
                            else {
                                setAscending(true);
                                setSortKey(d.colKey);
                            }
                        }}
                        OnClick={handleSelect}
                        TableStyle={{
                            padding: 0, width: 'calc(100%)', height: '100%',
                            tableLayout: 'fixed', overflow: 'hidden', display: 'flex', flexDirection: 'column', marginBottom: 0
                        }}
                        TheadStyle={{ fontSize: 'smaller', tableLayout: 'fixed', display: 'table', width: '100%' }}
                        TbodyStyle={{ display: 'block', overflowY: 'scroll', flex: 1 }}
                        RowStyle={{ display: 'table', tableLayout: 'fixed', width: '100%' }}
                        Selected={(item) => false}
                        KeySelector={(item) => item.ID}
                    >
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'Name'}
                            AllowSort={true}
                            Field={'Name'}
                            HeaderStyle={{ width: 'auto' }}
                            RowStyle={{ width: 'auto' }}
                            Content={({ item, field }) => <a href={GetURL(SCUrl.Meter, new URLSearchParams({ MeterID: item.ID.toString(), MeterName: item.Name }))} target='_blank'>{item[field]}</a>}
                        > Name
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'OpenMIC'}
                            AllowSort={true}
                            Field={'OpenMIC'}
                            HeaderStyle={{ width: 120 }}
                            RowStyle={{ width: 120 }}
                            Content={({ item }) => {
                                const OpenMicUrl = settings.find(s => s.Name == 'OpenMIC.Url')?.Value;

                                if (OpenMicUrl != undefined)
                                    return <a href={`${OpenMicUrl}/devices.cshtml?Acronym=${item.OpenMIC}`} target='_blank'>{trimString(item.OpenMIC, 10)}</a>
                                else
                                    return trimString(item.OpenMIC, 10)
                            }}
                        > openMIC ID
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'LocationKey'}
                            AllowSort={true}
                            Field={'LocationKey'}
                            HeaderStyle={{ width: 100 }}
                            RowStyle={{ width: 100 }}
                            Content={({ item }) => {
                                const SubstationLink = settings.find(s => s.Name == 'DeviceHealthReport.SubstationLink')?.Value.replace('<AssetKey>', item.LocationID.toString());

                                if (SubstationLink != undefined)
                                    return <a href={SubstationLink} target='_blank'>{item.LocationKey}</a>
                                else
                                    return item.LocationKey
                            }}


                        > Substn
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'Model'}
                            AllowSort={true}
                            Field={'Model'}
                            HeaderStyle={{ width: '8%' }}
                            RowStyle={{ width: '8%' }}
                            Content={({ item, field }) => {
                                const MimdUrl = settings.find(s => s.Name == 'MiMD.Url')?.Value;

                                if (MimdUrl != undefined)
                                    return <a href={`${MimdUrl}/Diagnostic/Meter/${item.ID}`} target='_blank'>{item[field]}</a>
                                else
                                    return item[field]
                            }}
                        > Model
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'TSC'}
                            AllowSort={true}
                            Field={'TSC'}
                            HeaderStyle={{ width: 50 }}
                            RowStyle={{ width: 50 }}
                            Content={({ item, field }) => <a href={GetURL(SCUrl.DeviceContacts, new URLSearchParams({ ID: item.TSC ?? "", Name: item.TSC, Field: 'TSC' }))} target='_blank'>{item[field]}</a>}
                        > TSC
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'Sector'}
                            AllowSort={true}
                            Field={'Sector'}
                            HeaderStyle={{ width: '5%' }}
                            RowStyle={{ width: '5%' }}
                            Content={({ item, field }) => <a href={GetURL(SCUrl.DeviceContacts, new URLSearchParams({ ID: item.Sector ?? "", Name: item.Sector, Field: 'Sector' }))} target='_blank'>{item[field]}</a>}
                        > Sector
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'IP'}
                            AllowSort={true}
                            Field={'IP'}
                            HeaderStyle={{ width: 150 }}
                            RowStyle={{ width: 150 }}
                            Content={({ item, field }) => {
                                const OpenMicUrl = settings.find(s => s.Name == 'OpenMIC.Url')?.Value;

                                if (OpenMicUrl != undefined && item.OpenMIC != undefined)
                                    return <a href={`${OpenMicUrl}/status.cshtml?Acronym=${item.OpenMIC}`} target='_blank'>{item[field]}</a>
                                else
                                    return item[field]
                            }}
                        > IP
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'LastGood'}
                            AllowSort={true}
                            Field={'LastGood'}
                            HeaderStyle={{ width: 150 }}
                            RowStyle={{ width: 150, textAlign: 'center' }}
                            Content={({ item, field }) => {
                                let className = 'light'
                                if (moment().diff(moment(item[field]), 'hours') > 4) className = 'info';
                                if (moment().diff(moment(item[field]), 'hours') > 24) className = 'warning';
                                else if (moment().diff(moment(item[field]), 'days') > 7) className = 'danger';
                                return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'openmic', OpenMICAcronym: item.OpenMIC }))} target='_blank'>
                                    <span className={`badge badge-pill badge-${className}`}>{moment(item[field]).format('MM/DD/YYYY HH:mm')}</span></a>
                            }}
                        > Last Succ Conn
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'BadDays'}
                            AllowSort={true}
                            Field={'BadDays'}
                            HeaderStyle={{ width: 100 }}
                            RowStyle={{ width: 100, textAlign: 'center' }}
                            Content={({ item, key, index }) => {
                                if (item[key] == undefined)
                                    return '';
                                return (
                                    <>
                                        <div
                                            data-tooltip={`badDays${index}`}
                                            onMouseEnter={() => setHovered(index)}
                                            onMouseLeave={() => setHovered(null)}
                                        >
                                            {item[key]}
                                        </div>
                                        <ToolTip
                                            Show={hovered == index}
                                            Position={'bottom'}
                                            Target={`badDays${index}`}
                                        >
                                            <div> {item['MICBadDays'] == null ? null :
                                                <p key={0}>
                                                    {`openMIC: ${item['MICBadDays']}`}
                                                </p>
                                            }
                                                <p key={1}>
                                                    {`miMD: ${item['MiMDBadDays']}`}
                                                </p>
                                                <p key={2}>
                                                    {`openXDA: ${item['XDABadDays']}`}
                                                </p>
                                            </div>
                                        </ToolTip>
                                    </>
                                )
                            }}
                        > Bad Days
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'LastConfigChange'}
                            AllowSort={true}
                            Field={'LastConfigChange'}
                            HeaderStyle={{ width: 120 }}
                            RowStyle={{ width: 120, textAlign: 'center' }}
                            Content={({ item, key, field, style }) => {
                                if (item[key] == undefined)
                                    return '';
                                else {
                                    if (moment().diff(moment(item[field]), 'hours') < 24) style.backgroundColor = 'red';
                                    else if (moment().diff(moment(item[field]), 'days') < 7) style.backgroundColor = 'orange';
                                    else if (moment().diff(moment(item[field]), 'days') < 30) style.backgroundColor = 'yellow';

                                    return <a href={`${settings.find(s => s.Name == 'MiMD.Url')?.Value}/Configuration/Meter/${item.ID}`} target='_blank'>{moment(item[field]).format('MM/DD/YYYY')}</a>
                                }
                            }}
                        > Last Cfg Chg
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'MICStatus'}
                            AllowSort={true}
                            Field={'MICStatus'}
                            HeaderStyle={{ width: 50 }}
                            RowStyle={{ width: 50, textAlign: 'center' }}
                            Content={({ item, field, style }) => {
                                if (item[field] == 'Error') {
                                    style.backgroundColor = 'palevioletred';
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'openmic', OpenMICAcronym: item.OpenMIC }))} target='_blank' ><ReactIcons.CrossMark Color="var(--danger)" /></a>;
                                }
                                else if (item[field] == 'Warning') {
                                    style.backgroundColor = 'antiquewhite';
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'openmic', OpenMICAcronym: item.OpenMIC }))} target='_blank' ><ReactIcons.Warning Color="var(--warning)" /></a>;
                                }
                                else if (item.LastGood == null && item.MICBadDays == null) {
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'openmic', OpenMICAcronym: item.OpenMIC }))} target='_blank' ><ReactIcons.QuestionMark Color="var(--secondary)" /></a>;
                                }
                                else
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'openmic', OpenMICAcronym: item.OpenMIC }))} target='_blank'><ReactIcons.CheckMark Color="var(--success)" /></a>;
                            }}
                        > MIC
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'MiMDStatus'}
                            AllowSort={true}
                            Field={'MiMDStatus'}
                            HeaderStyle={{ width: 50 }}
                            RowStyle={{ width: 50, textAlign: 'center' }}
                            Content={({ item, field, style }) => {
                                if (item[field] == 'Error') {
                                    style.backgroundColor = 'palevioletred';
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'mimd', OpenMICAcronym: item.OpenMIC }))} target='_blank' ><ReactIcons.CrossMark Color="var(--danger)" /></a>;
                                }
                                else if (item[field] == 'Warning') {
                                    style.backgroundColor = 'antiquewhite';
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'mimd', OpenMICAcronym: item.OpenMIC }))} target='_blank' ><ReactIcons.Warning Color="var(--warning)" /></a>;
                                }
                                else if (item.LastGood == null && item.MICBadDays == null) {
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'mimd', OpenMICAcronym: item.OpenMIC }))} target='_blank' ><ReactIcons.QuestionMark Color="var(--secondary)" /></a>;
                                }
                                else
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'mimd', OpenMICAcronym: item.OpenMIC }))} target='_blank'><ReactIcons.CheckMark Color="var(--success)" /></a>;
                            }}
                        > miMD
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'XDAStatus'}
                            AllowSort={true}
                            Field={'XDAStatus'}
                            HeaderStyle={{ width: 50 }}
                            RowStyle={{ width: 50, textAlign: 'center' }}
                            Content={({ item, field, style }) => {
                                if (item[field] == 'Error') {
                                    style.backgroundColor = 'palevioletred';
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'xda', OpenMICAcronym: item.OpenMIC }))} target='_blank' ><ReactIcons.CrossMark Color="var(--danger)" /></a>;
                                }
                                else if (item[field] == 'Warning') {
                                    style.backgroundColor = 'antiquewhite';
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'xda', OpenMICAcronym: item.OpenMIC }))} target='_blank' ><ReactIcons.Warning Color="var(--warning)" /></a>;
                                }
                                else
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'xda', OpenMICAcronym: item.OpenMIC }))} target='_blank'><ReactIcons.CheckMark Color="var(--success)" /></a>;
                            }}
                        > XDA
                        </Column>
                        <Column<SCGlobal.DeviceHealthReport>
                            Key={'DQStatus'}
                            AllowSort={true}
                            Field={'DQStatus'}
                            HeaderStyle={{ width: 50 }}
                            RowStyle={{ width: 50, textAlign: 'center' }}
                            Content={({ item, field, style }) => {
                                if (item.DQStatus == 'Error') {
                                    style.backgroundColor = 'palevioletred';
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'dq', OpenMICAcronym: item.OpenMIC }))} target='_blank' ><ReactIcons.CrossMark Color="var(--danger)" /></a>;
                                }
                                else if (item.DQStatus == 'Warning') {
                                    style.backgroundColor = 'antiquewhite';
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'dq', OpenMICAcronym: item.OpenMIC }))} target='_blank' ><ReactIcons.Warning Color="var(--warning)" /></a>;
                                }
                                else
                                    return <a href={GetURL(SCUrl.DeviceIssues, new URLSearchParams({ MeterID: item.ID.toString(), Tab: 'dq', OpenMICAcronym: item.OpenMIC }))} target='_blank'><ReactIcons.CheckMark Color="var(--success)" /></a>;
                            }}
                        > DQ
                        </Column>
                    </Table>
                </div>
            </div>
            <div className="row">
                <div className="col">

                {pagedData != null ? <Paging Current={page + 1} Total={Math.ceil(pagedData.TotalRecords / pagedData.RecordsPerPage)} SetPage={(p) => setPage(p - 1)} /> : null}
                </div>
            </div>
        </div>
    )
}

export default DeviceHealthReport;

