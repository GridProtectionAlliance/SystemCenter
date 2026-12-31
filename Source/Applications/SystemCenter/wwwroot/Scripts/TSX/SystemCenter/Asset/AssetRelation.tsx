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
import { GenericController, Search } from '@gpa-gemstone/react-interactive'; 
import { OperationResult } from '../Common/CommonComponents/ResultAlert';
import GenericRelation from '../Common/CommonComponents/GenericRelation';
import { SystemCenter as SC } from '../global'


/**
 *  <ConfigurableColumn Key={'AssetName'} Label={'AssetName'} Default={true}>
                                <Column<OpenXDA.Types.MeterAsset>
                                    Key={'AssetName'}
                                    AllowSort={true}
                                    Field={'AssetName'}
                                    HeaderStyle={{ width: 'auto' }}
                                    RowStyle={{ width: 'auto' }}
                                    > Name
                                </Column>
                            </ConfigurableColumn>
                            <ConfigurableColumn Key={'AssetKey'} Label={'AssetKey'} Default={true}>
                                <Column<OpenXDA.Types.MeterAsset>
                                    Key={'AssetKey'}
                                    AllowSort={true}
                                    Field={'AssetKey'}
                                    HeaderStyle={{ width: 'auto' }}
                                    RowStyle={{ width: 'auto' }}
                                > Key
                                </Column>
                            </ConfigurableColumn>
                            <ConfigurableColumn Key={'VoltageKV'} Label={'VoltageKV'} Default={true}>
                                <Column<OpenXDA.Types.MeterAsset>
                                    Key={'VoltageKV'}
                                    AllowSort={true}
                                    Field={'VoltageKV'}
                                    HeaderStyle={{ width: 'auto' }}
                                    RowStyle={{ width: 'auto' }}
                                > Voltage (kV)
                                </Column>
                            </ConfigurableColumn>
                            <ConfigurableColumn Key={'AssetType'} Label={'AssetType'} Default={true}>
                                <Column<OpenXDA.Types.MeterAsset>
                                    Key={'AssetType'}
                                    AllowSort={true}
                                    Field={'AssetType'}
                                    HeaderStyle={{ width: 'auto' }}
                                    RowStyle={{ width: 'auto' }}
                                > Type
                                </Column>
                            </ConfigurableColumn>
                            <ConfigurableColumn Key={'FaultDetectionLogic'} Label={'FaultDetectionLogic'} Default={false}>
                                <Column<OpenXDA.Types.MeterAsset>
                                    Key={'FaultDetectionLogic'}
                                    AllowSort={true}
                                    Field={'FaultDetectionLogic'}
                                    HeaderStyle={{ width: 'auto' }}
                                    RowStyle={{ width: 'auto' }}
                                > Fault Detection Logic
                                </Column>
                            </ConfigurableColumn>
                            <ConfigurableColumn Key={'Designation'} Label={'Designation'} Default={false}>
                                <Column<OpenXDA.Types.MeterAsset>
                                    Key={'Designation'}
                                    AllowSort={true}
                                    Field={'Designation'}
                                    HeaderStyle={{ width: 'auto' }}
                                    RowStyle={{ width: 'auto' }}
                                > Designation
                                </Column>
                            </ConfigurableColumn>
                            <Column<OpenXDA.Types.MeterAsset>
                                Key={'EditDelete'}
                                AllowSort={false}
                                HeaderStyle={{ width: 'auto', paddingLeft: 0, paddingRight: 5 }}
                                RowStyle={{ width: 'auto', paddingLeft: 0, paddingRight: 5 }}
                                Content={({ item }) => <>
                                    <button className={"btn btn-sm" + (hasPermissions() ? '' : ' disabled')}
                                        onClick={(e) => {
                                            if (hasPermissions()) {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                setActiveAsset(item.ID, item.AssetType);
                                                setShoweditNew(true);
                                            }
                                        }}><span><ReactIcons.Pencil Color="var(--warning)" Size={20} /></span></button>
                                    <button className={"btn btn-sm" + (hasPermissions() ? '' : ' disabled')}
                                        onClick={(e) => {
                                            if (hasPermissions()) {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                setActiveAsset(item.ID, item.AssetType);
                                                setShowDeleteWarning(true);
                                            }
                                        }}><span><ReactIcons.TrashCan Color="var(--danger)" Size={20} /></span></button>
                                </>}
                            > <p></p>
                            </Column>
 * 
 * 
 */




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
        { Field: "AssetName", Label: "Asset Name", Type: "string"}
    ]

    return (
        <GenericRelation<R>
            RecordType={"Assets"}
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
            IsColumnDefault={(field) => field === 'AssetName' }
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