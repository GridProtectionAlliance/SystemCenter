//******************************************************************************************************
//  Meter.tsx - Gbtc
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
//  08/27/2019 - Billy Ernest
//       Generated original version of source code.
//  04/15/2020 - Christoph Lackner
//       Added Tab for external Database Fields
//
//******************************************************************************************************
import * as React from 'react';

import GenericRecord from '../Common/CommonComponents/GenericRecord';
import MeterInfoWindow from './MeterInfo';
import { IRecordTabs } from '../Common/CommonComponents/GenericRecord';
import { OpenXDA, Application } from '@gpa-gemstone/application-typings';
import { GetAPI, GetURL } from '../Common/HelperFunctions';
import { API, SCUrl } from '../constants'
import MeterMaintenanceWindow from '../Meter/MeterMaintenance';
import AssetGroupRelation from '../AssetGroups/AssetGroupRelation';
import CustomerRelation from '../Customer/CustomerRelation';
import MeterConfigurationHistoryWindow from './MeterConfigurationHistory';
import MeterEventChannelWindow from '../Meter/MeterEventChannel';
import MeterTrendChannelWindow from '../Meter/MeterTrendChannel';
import ChannelScalingWindow from './ChannelScaling/ChannelScalingWindow';
import AdditionalFieldsWindow from '../Common/CommonComponents/AdditionalFieldsWindow';
import DataRescueWindow from './Advanced/MeterDataRescue';
import DataMergeWindow from './Advanced/MeterDataMerge';
import DataDeleteWindow from './Advanced/MeterDataDelete';
import { CreateGuid } from '@gpa-gemstone/helper-functions';
import { useNavigate } from "react-router-dom";
import { Modal } from '@gpa-gemstone/react-interactive';
import MeterAssetWindow from '../Meter/MeterAsset';
import NoteWindow from '../Common/CommonComponents/NoteWindow';
import MeterLocationWindow from '../Meter/MeterLocation';

type Tab = 'notes' | 'meterInfo' | 'additionalFields' | 'substation' | 'assets' | 'eventChannels' | 'trendChannels' | 'channelScaling' | 'configurationHistory' | 'extDB' | 'maintenance' | 'dataRescue' | 'dataMerge' | 'dataDelete' | 'assetGroups' | 'customers';

const Tabs = [
    { Id: "notes", Label: "Notes" },
    { Id: "substation", Label: "Substations" },
    { Id: "assets", Label: "Assets" },
];

const MeterTabs: IRecordTabs<OpenXDA.Types.Meter> = {
    MainRecordTab: {
        Label: "Info",
        Id: "meterInfo",
        Content: (_, record, setRecord) => <MeterInfoWindow Meter={record} StateSetter={setRecord} />
    },
    RelationTabs: [
        { Label: "Additional Fields", Id: "additionalFields", Content: (record) => <AdditionalFieldsWindow ID={record.ID} Type='Meter' Tab={"additionalFields"} /> },
        { Label: "Notes", Id: 'notes', Content: (record) => <NoteWindow ID={record.ID} Type='Meter' /> },
        { Label: "Substations", Id: "substation", Content: (record, _a, _b) => <MeterLocationWindow Meter={record} StateSetter={() => {/** */ }} /> },
        { Label: "Assets", Id: "assets", Content: (record) => <MeterAssetWindow Meter={record} /> },
        { Label: "Event Channels", Id: "eventChannels", Content: (record) => <MeterEventChannelWindow Meter={record} IsVisible={true} /> },
        { Label: "Trend Channels", Id: "trendChannels", Content: (record) => <MeterTrendChannelWindow Meter={record} IsVisible={true} /> },
        { Label: "Channel Scaling", Id: "channelScaling", Content: (record) => <ChannelScalingWindow Meter={record} IsVisible={true} /> },
        { Label: "Configuration History", Id: "configurationHistory", Content: (record) => <MeterConfigurationHistoryWindow Meter={record} /> },
        { Label: "Maintenance", Id: "maintenance", Content: (record) => <MeterMaintenanceWindow Meter={record} /> },
        { Label: "Data Rescue", Id: "dataRescue", Content: (record, opRes, setOpRes) => <DataRescueWindow Meter={record} key={CreateGuid()} /> },
        { Label: "Data Merge", Id: "dataMerge", Content: (record, opRes, setOpRes) => <DataMergeWindow Meter={record} key={CreateGuid()} OnMerge={() => { const navigate = useNavigate(); navigate(GetURL(SCUrl.Meters)) }} /> },
        { Label: "Data Delete", Id: "dataDelete", Content: (record, opRes, setOpRes) => <DataDeleteWindow Meter={record} key={CreateGuid()} OnDelete={() => { const navigate = useNavigate();  navigate(GetURL(SCUrl.Meters))}} /> },
        { Label: "Asset Groups", Id: "assetGroups", Content: (record, opRes, setOpRes) => <AssetGroupRelation Record={record} OperationResults={opRes} SetOperationResults={setOpRes} ParentType={'Meter'} /> },
        { Label: "Customers", Id: "customers", Content: (record, opRes, setOpRes) => <CustomerRelation Record={record} OperationResults={opRes} SetOperationResults={setOpRes} ParentType={'Meter'} /> }
    ]
}

interface IProps { Roles: Array<Application.Types.SecurityRoleName>, ID: number, Tab: Tab }

const Meter = ({ Roles, ID }: IProps) => {
    const [showAdvanced, setShowAdvanced] = React.useState<boolean>(false);

    return (
        <>
            <GenericRecord<OpenXDA.Types.Meter>
                RecordID={ID}
                RecordType={'Meter'}
                DefaultSort={'Name'}
                DefaultTab={'meterInfo'}
                GetOnePath={`${GetAPI(API.Meter)}/One/`}
                TabLocalStorage={'Meter.Tab'}
                ControllerPath={GetAPI(API.Meter)}
                Redirect={GetURL(SCUrl.Meters)}
                GetName={(item) => item?.Name ?? ''}
                Tabs={MeterTabs}
                HasDeletePermission={() => Roles.indexOf('Administrator') > -1 || Roles.indexOf('Engineer') > -1}
                HasPatchPermission={() => Roles.indexOf('Administrator') > -1 || Roles.indexOf('Engineer') > -1}
            />
            <div className="col" style={{ maxHeight: 50 }} hidden={Roles.indexOf('Administrator') < 0 && Roles.indexOf('Engineer') < 0}>
                <button className="btn btn-danger pull-right" onClick={() => {/** */ }}>Delete Meter</button>
                <button className="btn btn-info pull-right mr-2" onClick={() => setShowAdvanced(true)}>Advanced</button>
            </div>

            <Modal Title={'Advanced Options'} Show={showAdvanced} CallBack={() => setShowAdvanced(false)} ShowCancel={false} ShowConfirm={false} ShowX={true}>
                <button className="btn btn-info btn-block" onClick={() => {/** */ }}>Data Rescue</button>
                <button className="btn btn-info btn-block" onClick={() => {/** */ }}>Merge Data</button>
                <button className="btn btn-danger btn-block" onClick={() => {/** */ }}>Delete Data</button>
            </Modal>
            
        </>
    )
}

export default Meter;
/**
import * as React from 'react';
import * as _ from 'lodash';
import { OpenXDA } from '@gpa-gemstone/application-typings';
import MeterEventChannelWindow from '../Meter/MeterEventChannel';
import MeterTrendChannelWindow from '../Meter/MeterTrendChannel';
import ChannelScalingWindow from './ChannelScaling/ChannelScalingWindow';
import MeterAssetWindow from '../Meter/MeterAsset';
import MeterMaintenanceWindow from '../Meter/MeterMaintenance';
import AdditionalFieldsWindow from '../Common/CommonComponents/AdditionalFieldsWindow';
import MeterConfigurationHistoryWindow from './MeterConfigurationHistory';
import { CreateGuid } from '@gpa-gemstone/helper-functions';
import { useAppSelector } from '../hooks';
import { SelectRoles } from '../Store/UserSettings';
import AssetGroupRelation from '../AssetGroups/AssetGroupRelation';
import CustomerRelation from '../Customer/CustomerRelation';
import { OperationResult } from '../Common/CommonComponents/ResultAlert';

import { SCUrl } from '../constants';
import { GetURL } from '../Common/HelperFunctions';
 
declare var homePath: string;
declare type Tab = 'notes' | 'meterInfo' | 'additionalFields' | 'substation' | 'assets' | 'eventChannels' | 'trendChannels' | 'channelScaling' | 'configurationHistory' | 'extDB' | 'maintenance' | 'dataRescue' | 'dataMerge' | 'dataDelete' | 'assetGroups' | 'customers';

interface IProps { MeterID: number, Tab: Tab }

function Meter(props: IProps) {

    const [meter, setMeter] = React.useState<OpenXDA.Types.Meter>(null);
    const [tab, setTab] = React.useState(getTab());
    const [showAdvanced, setShowAdvanced] = React.useState<boolean>(false);
    const [showDelete, setShowDelete] = React.useState<boolean>(false);
    const [loadDelete, setLoadDelete] = React.useState<boolean>(false);
    const [operationResults, setOperationResults] = React.useState<OperationResult[]>([]);

    const roles = useAppSelector(SelectRoles);
    
    React.useEffect(() => {
        let handle = getMeter();
        handle.then((data: OpenXDA.Types.Meter) => setMeter(data));
        return () => { if (handle != null && handle.abort != null) handle.abort(); }
    }, [props.MeterID]);

    function getTab(): Tab {
        if (props.Tab != undefined) return props.Tab;
        else if (localStorage.hasOwnProperty('Meter.InfoTab')) {
            const tab = localStorage.getItem('Meter.InfoTab') as Tab;
            localStorage.removeItem('Meter.InfoTab')
            return tab;
        }
        else if (sessionStorage.hasOwnProperty('Meter.Tab'))
            return JSON.parse(sessionStorage.getItem('Meter.Tab'));
        else
            return 'notes';
    }

    React.useEffect(() => {
        const saved = getTab();
        if (saved !== tab)
            sessionStorage.setItem('Meter.Tab', JSON.stringify(tab));
    }, [tab]);

    function getMeter(): JQuery.jqXHR<OpenXDA.Types.Meter> {
        if (props.MeterID == undefined) return null;
        return $.ajax({
            type: "GET",
            url: `${homePath}api/OpenXDA/Meter/One/${props.MeterID}`,
            contentType: "application/json; charset=utf-8",
            dataType: 'json',
            cache: false,
            async: true
        })
    }

    function deleteMeter(): JQuery.jqXHR {
        setLoadDelete(true);
        let handle = $.ajax({
            type: "DELETE",
            url: `${homePath}api/OpenXDA/Meter/Delete`,
            contentType: "application/json; charset=utf-8",
            data: JSON.stringify(meter),
            dataType: 'json',
            cache: true,
            async: true
        });
        handle.done(() => {
            navigate(GetURL(SCUrl.Meters));
        })
        handle.then((d) => setLoadDelete(false))
        return handle;
    }


    if (meter == null) return null;

    const Tabs = [
        { Id: "notes", Label: "Notes" },
        { Id: "meterInfo", Label: "Meter Info" },
        { Id: "additionalFields", Label: "Additional Fields" },
        { Id: "substation", Label: "Substations" },
        { Id: "assets", Label: "Assets" },
        { Id: "eventChannels", Label: "Event Channels" },
        { Id: "trendChannels", Label: "Trend Channels" },
        { Id: "channelScaling", Label: "Scale Channels" },
        { Id: "configurationHistory", Label: "Configuration History" },
        { Id: "maintenance", Label: "Maintenance" },
        { Id: "assetGroups", Label: "Asset Groups" },
        { Id: "customers", Label: "Customers" }
    ];

    return (
        <div style={{ width: '100%', height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="row p-2">
                <div className="col">
                    <h2>{meter.Name} ({meter.AssetKey})</h2>
                </div>
                <div className="col" style={{ maxHeight: 50 }} hidden={roles.indexOf('Administrator') < 0 && roles.indexOf('Engineer') < 0}>
                    <button className="btn btn-danger pull-right" onClick={() => setShowDelete(true)}>Delete Meter</button>
                    <button className="btn btn-info pull-right mr-2" onClick={() => setShowAdvanced(true)}>Advanced</button>
                </div>
            </div>
            <hr />
            <TabSelector CurrentTab={tab} SetTab={(t: Tab) => { setTab(t); setOperationResults([]); }} Tabs={Tabs} />
            {tab === 'notes' ? <NoteWindow ID={props.MeterID} Type='Meter' /> : null}
            {tab === 'meterInfo' ? <MeterInfoWindow Meter={meter} StateSetter={(meter: OpenXDA.Types.Meter) => setMeter(meter)} /> : null}
            {tab === 'additionalFields' ? <AdditionalFieldsWindow ID={props.MeterID} Type='Meter' Tab={tab} /> : null}
            {tab === 'substation' ? <MeterLocationWindow Meter={meter} StateSetter={(meter: OpenXDA.Types.Meter) => setMeter(meter)} /> : null}
            {tab === 'eventChannels' ? <MeterEventChannelWindow Meter={meter} IsVisible={tab === "eventChannels"} /> : null}
            {tab === 'trendChannels' ? <MeterTrendChannelWindow Meter={meter} IsVisible={tab === "trendChannels"} /> : null}
            {tab === 'channelScaling' ? <ChannelScalingWindow Meter={meter} IsVisible={tab === "channelScaling"} /> : null}
            {tab === 'assets' ? <MeterAssetWindow Meter={meter} /> : null}
            {tab === 'configurationHistory' ? <MeterConfigurationHistoryWindow Meter={meter} /> : null}
            {tab === 'dataRescue' ? dataRescueWindow : null}
            {tab === 'dataMerge' ? dataMergeWindow : null}
            {tab === 'dataDelete' ? dataDeleteWindow : null}
            {tab === 'maintenance' ? <MeterMaintenanceWindow Meter={meter} /> : null}
            {tab === 'assetGroups' ? <AssetGroupRelation Record={meter} OperationResults={operationResults} SetOperationResults={setOperationResults} ParentType={'Meter'} /> : null}
            {tab === 'customers' ? <CustomerRelation Record={meter} OperationResults={operationResults} SetOperationResults={setOperationResults} ParentType={'Meter'} /> : null}

            <Modal Title={'Advanced Options'} Show={showAdvanced} CallBack={() => setShowAdvanced(false)} ShowCancel={false} ShowConfirm={false} ShowX={true}>
                <button className="btn btn-info btn-block" onClick={showDataRescueWindow}>Data Rescue</button>
                <button className="btn btn-info btn-block" onClick={showDataMergeWindow}>Merge Data</button>
                <button className="btn btn-danger btn-block" onClick={showDataDeleteWindow}>Delete Data</button>
            </Modal>

            <Warning Message={'This will permanently delete this Meter and cannot be undone.'} Show={showDelete} Title={'Delete ' + (meter?.Name ?? 'Meter')} CallBack={(conf) => { if (conf) deleteMeter(); setShowDelete(false); }} />
            <LoadingScreen Show={loadDelete} />
        </div>
    )
}

export default Meter;
 */