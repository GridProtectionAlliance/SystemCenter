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
import AssetRelation from '../Asset/AssetRelation'; 

type Tab = 'notes' | 'meterInfo' | 'additionalFields' | 'substation' | 'assets' | 'eventChannels' | 'trendChannels' | 'channelScaling' | 'configurationHistory' | 'extDB' | 'maintenance' | 'dataRescue' | 'dataMerge' | 'dataDelete' | 'assetGroups' | 'customers';

type AdvancedTab = 'dataRescue' | 'dataMerge' | 'dataDelete';

const MeterTabs: IRecordTabs<OpenXDA.Types.Meter> = {
    MainRecordTab: {
        Label: "Info",
        Id: "meterInfo",
        Content: (_, record, setRecord) => <MeterInfoWindow Meter={record} StateSetter={setRecord} />
    },
    RelationTabs: [
        { Label: "Notes", Id: 'notes', Content: (record) => <NoteWindow ID={record.ID} Type='Meter' /> },
        { Label: "Additional Fields", Id: "additionalFields", Content: (record) => <AdditionalFieldsWindow ID={record.ID} Type='Meter' Tab={"additionalFields"} /> },
        { Label: "Substations", Id: "substation", Content: (record, _a, _b) => <MeterLocationWindow Meter={record} StateSetter={() => {/** */ }} /> },
        { Label: "Assets", Id: "assets", Content: (record, opRes, setOpRes) => <AssetRelation Record={record} OperationResults={opRes} SetOperationResults={setOpRes} ParentType={'Meter'} /> },
        { Label: "Event Channels", Id: "eventChannels", Content: (record) => <MeterEventChannelWindow Meter={record} IsVisible={true} /> },
        { Label: "Trend Channels", Id: "trendChannels", Content: (record) => <MeterTrendChannelWindow Meter={record} IsVisible={true} /> },
        { Label: "Channel Scaling", Id: "channelScaling", Content: (record) => <ChannelScalingWindow Meter={record} IsVisible={true} /> },
        { Label: "Configuration History", Id: "configurationHistory", Content: (record) => <MeterConfigurationHistoryWindow Meter={record} /> },
        { Label: "Maintenance", Id: "maintenance", Content: (record) => <MeterMaintenanceWindow Meter={record} /> },
        { Label: "Asset Groups", Id: "assetGroups", Content: (record, opRes, setOpRes) => <AssetGroupRelation Record={record} OperationResults={opRes} SetOperationResults={setOpRes} ParentType={'Meter'} /> },
        { Label: "Customers", Id: "customers", Content: (record, opRes, setOpRes) => <CustomerRelation Record={record} OperationResults={opRes} SetOperationResults={setOpRes} ParentType={'Meter'} /> }
    ]
}

interface IProps { Roles: Array<Application.Types.SecurityRoleName>, ID: number, Tab: Tab }

const Meter = ({ Roles, ID, Tab }: IProps) => {
    const navigate = useNavigate(); 
    const [showAdvanced, setShowAdvanced] = React.useState<boolean>(false);
    const [advancedTab, setAdvancedTab] = React.useState<AdvancedTab | null>();

    const cardContentOverride: null | ((record: OpenXDA.Types.Meter) => React.ReactNode) = React.useMemo(() => {
        if (advancedTab == null) return null;
        const guid = CreateGuid();
        switch (advancedTab) {
            case 'dataDelete':
                return (record: OpenXDA.Types.Meter) => <DataDeleteWindow Meter={record} key={guid} OnDelete={() => { navigate(GetURL(SCUrl.Meters)) }} />
            case 'dataMerge':
                return (record: OpenXDA.Types.Meter) => <DataMergeWindow Meter={record} key={guid} OnMerge={() => { navigate(GetURL(SCUrl.Meters)) }} />
            case 'dataRescue':
                return (record: OpenXDA.Types.Meter) => <DataRescueWindow Meter={record} key={guid} />
        }
    }, [advancedTab])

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
                CardContentOverride={cardContentOverride}
                OnTabChange={() => setAdvancedTab(null)}
                InitialTab={Tab}
            >
                <button className="btn btn-info pull-right mr-2" onClick={() => setShowAdvanced(true)} hidden={Roles.indexOf('Administrator') < 0 && Roles.indexOf('Engineer') < 0}>Advanced</button>
            </GenericRecord>
            <Modal Title={'Advanced Options'} Show={showAdvanced} CallBack={() => setShowAdvanced(false)} ShowCancel={false} ShowConfirm={false} ShowX={true}>
                <button className="btn btn-info btn-block" onClick={() => { setAdvancedTab('dataRescue'); setShowAdvanced(false); }}>Data Rescue</button>
                <button className="btn btn-info btn-block" onClick={() => {setAdvancedTab('dataMerge'); setShowAdvanced(false); }}>Merge Data</button>
                <button className="btn btn-danger btn-block" onClick={() => {setAdvancedTab('dataDelete'); setShowAdvanced(false); }}>Delete Data</button>
            </Modal>
            
        </>
    )
}

export default Meter;