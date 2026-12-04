//******************************************************************************************************
//  RemoteXDAInstance.tsx - Gbtc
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
//  05/04/2022 - Gabriel Santos
//       Generated original version of source code.
//
//******************************************************************************************************

import * as React from 'react';
import * as _ from 'lodash';
import { Application, OpenXDA } from '@gpa-gemstone/application-typings';
import SystemSettingsTab from './SystemSettingsTab'
import RemoteAssetTab from './RemoteAssetTab'
import RemoteMeterTab from './RemoteMeterTab';
import GenericRecord, { IRecordTabs } from '../Common/CommonComponents/GenericRecord';
import { SCUrl } from '../constants';
import { GetURL } from '../Common/HelperFunctions';

declare var homePath: string;
declare type Tab = 'systemSettings' | 'remoteMeter' | 'remoteAsset'

interface IProps { Roles: Array<Application.Types.SecurityRoleName>, ID: number, Tab: Tab }

const KeyLabelDictionary = {
    Address: "URL",
    RegistrationKey: "Registration Key",
    APIToken: "API Token"
}

const tabs: IRecordTabs<OpenXDA.Types.RemoteXDAInstance> = {
    MainRecordTab: {
        Id: 'systemSettings',
        Label: "System Settings",
        Content: (
            originalRecord,
            record,
            setter,
            patch,
            clear,
            errors,
            setErrors,
            warnings,
            operationResults,
            setOperationResults
        ) => <SystemSettingsTab
                OriginalRecord={originalRecord}
                SelectedRecord={record}
                SetSelectedRecord={setter}
                Patch={patch}
                ClearChanges={clear}
                Errors={errors}
                SetErrors={setErrors}
                Warnings={warnings}
                OperationResults={operationResults}
                SetOperationResults={setOperationResults}
            />
    },
    RelationTabs: [
        {
            Id: "remoteMeter",
            Label: "Remote Meter",
            Content: (rec, operationResults, setOperationResults) => <RemoteMeterTab
                ID={rec.ID}
                OperationResults={operationResults}
                SetOperationResults={setOperationResults}
            />
        },
        {
            Id: "remoteAsset",
            Label: "Remote Asset",
            Content: (rec, operationResults, setOperationResults) => <RemoteAssetTab
                ID={rec.ID}
                OperationResults={operationResults}
                SetOperationResults={setOperationResults}
            />
        }
    ]
}

function RemoteXDAInstance({ Roles, ID, Tab }: IProps) {
    return (
        <GenericRecord<OpenXDA.Types.RemoteXDAInstance>
            RecordID={ID}
            RecordType={"Remote XDA Instance"}
            TabLocalStorage={"RemoteXDAInstance.Tab"}
            ControllerPath={`${homePath}api/OpenXDA/remoteXDAInstance`}
            DefaultSort={"Name"}
            GetOnePath={`${homePath}api/OpenXDA/remoteXDAInstance/One/`}
            Redirect={GetURL(SCUrl.RemoteXDAInstances)}
            DefaultTab={"systemSettings"}
            GetName={(record) => record.Name}
            Tabs={tabs}
            HasDeletePermission={() => Roles.includes('Administrator')}
            HasPatchPermission={() => Roles.includes('Administrator')}
            InitialTab={Tab}
            KeyLabelDictionary={KeyLabelDictionary}
        />
    )
}
export default RemoteXDAInstance;