//******************************************************************************************************
//  AssetRelation.tsx - Gbtc
//
//  Copyright © 2026, Grid Protection Alliance.  All Rights Reserved.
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
//  12/30/2026 - Natalie Beatty
//       Generated original version of source code.
//
//******************************************************************************************************

import * as React from 'react';
import { OpenXDA } from '@gpa-gemstone/application-typings'; 
import { GenericController } from '@gpa-gemstone/react-interactive'; 
import { OperationResult } from '../Common/CommonComponents/ResultAlert';
import GenericRelation from '../Common/CommonComponents/GenericRelation';
import { SystemCenter as SC } from '../global'


type AssetRelationRecordType = OpenXDA.Types.Meter

interface MeterAsset extends OpenXDA.Types.MeterAsset {
    MeterID: number
}


interface IProps {
    Record: AssetRelationRecordType
    OperationResults: OperationResult[]
    SetOperationResults: React.Dispatch<React.SetStateAction<OperationResult[]>>
    ParentType: 'Meter'
}
interface IAssetRelation {
    AssetName: string
    ID: number
    AssetType: string
    AssetKey: string
    Description: string
    VoltageKV: number
    Designation: string
    FaultDetectionLogic: string
}

interface AssetRelationBaseProps<R extends IAssetRelation> {
    Controller: GenericController<R>
    BlankRecord: R
    ParentField: keyof R
}

const BlankMeterAsset: MeterAsset = {
    FaultDetectionLogic: '',
    ID: 0,
    Description: '',
    AssetKey: '',
    AssetName: '',
    AssetType: 'LineSegment',
    Designation: '',
    Channels: [],
    Spare: false,
    VoltageKV: 0,
    MeterID: 0
}

const MeterAssetController = new GenericController<MeterAsset>(`${homePath}api/OpenXDA/DetailedMeterAsset`, "AssetName", true);

function AssetRelationBase<R extends IAssetRelation>(props: IProps & AssetRelationBaseProps<R>) {

    const RelationColumns: SC.IByCol<R>[] = [
        { Field: "AssetName", Label: "Asset Name", Type: "string" },
        { Field: "AssetKey", Label: "Asset Key", Type: "string" }, 
        { Field: "VoltageKV", Label: "Voltage (kV)", Type: "number" }, 
        { Field: "AssetType", Label: "Asset Type", Type: "string" },  
        { Field: "FaultDetectionLogic", Label: "Fault Detection Logic", Type: "string" },
        { Field: "Designation", Label: "Designation", Type: "string" }, 
    ]

    return (
        <GenericRelation<R>
            RecordType={"Asset"}
            Controller={props.Controller}
            DefaultSort={props.Controller.DefaultSort}
            ParentID={props.Record.ID}
            BlankRecord={props.BlankRecord}
            OperationResults={props.OperationResults}
            SetOperationResults={props.SetOperationResults}
            Columns={RelationColumns}
            IsEditable={() => true}
            GetName={r => r.AssetName}
            HasPermissions={() => true}
            PrimaryKey={'ID'}
            AddStatus={'idle'}
            ConfigurableTableKey={`MeterAssetRelation`}
            IsColumnDefault={(field) => (field === 'AssetName' || field === 'AssetKey' || field === 'VoltageKV' || field === "AssetType") }
        />
    )
}

const AssetRelation = (props: IProps) => {
    return (
        <AssetRelationBase<MeterAsset>
            {...props}
            Controller={MeterAssetController}
            ParentField={'MeterID'}
            BlankRecord={BlankMeterAsset}
        />
    )
}

export default AssetRelation;