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
import * as _ from 'lodash';
import { Application, SystemCenter } from '@gpa-gemstone/application-typings';
import ExternalDBUpdate from '../Common/CommonComponents/ExternalDBUpdate';
import { Modal } from '@gpa-gemstone/react-interactive';
import { useNavigate } from "react-router-dom";
import { SCUrl, API } from '../constants';
import { GetURL, GetAPI } from '../Common/HelperFunctions'; 
import GenericByPage from '../Common/CommonComponents/GenericByPage';
import { SystemCenter as SC } from '../global';

declare var homePath: string;

const Columns: SC.IByCol<SystemCenter.Types.DetailedMeter>[] = [
    { Field: "Name", Label: "Name", Type: "string" },
    { Field: "AssetKey", Label: "Key", Type: "string" },
    { Field: "Location", Label: "Substation", Type: "string" },
    { Field: "MappedAssets", Label: "Assets", Type: "number" },
    { Field: "Make", Label: "Make", Type: "string" },
    { Field: "Model", Label: "Model", Type: "string" }
]

const ByMeter: Application.Types.iByComponent = (props) => {
    const navigate = useNavigate();
    const [showEXTModal, setShowExtModal] = React.useState<boolean>(false);

    function goNewMeterWizard() {
        navigate(GetURL(SCUrl.NewMeterWizard));
    }

    function handleSelect(item) {
        navigate(GetURL(SCUrl.Meter, new URLSearchParams({ MeterID: item.row.ID.toString() })));
    }

    return (
        <GenericByPage<SystemCenter.Types.DetailedMeter>
            Columns={Columns}
            ControllerPath={GetAPI(API.ByMeter)}
            OnClick={handleSelect}
            DefaultSearchAscending={true}
            DefaultSearchKey={'Name'}
            DefaultSortKey={'Name'}
            PagingID={'ByMeters'}
            QueryAdditionalFields={getAdditionalFields}
        >
            <li className="nav-item" style={{ width: '15%', paddingRight: 10 }}>
                <fieldset className="border" style={{ padding: '10px', height: '100%' }}>
                    <legend className="w-auto" style={{ fontSize: 'large' }}>Wizards:</legend>
                    <button className="btn btn-info btn-block" data-tooltip onClick={goNewMeterWizard} hidden={props.Roles.indexOf('Administrator') < 0 && props.Roles.indexOf('Transmission SME') < 0}>New Meter</button>
                </fieldset>
            </li>
            <li className="nav-item" style={{ width: '20%', paddingRight: 10 }}>
                <fieldset className="border" style={{ padding: '10px', height: '100%' }}>
                    <legend className="w-auto" style={{ fontSize: 'large' }}>Actions:</legend>
                    <form>
                        <div className="form-group">
                            <button className="btn btn-info btn-block" hidden={props.Roles.indexOf('Administrator') < 0 && props.Roles.indexOf('Transmission SME') < 0}
                                onClick={(event) => { event.preventDefault(); setShowExtModal(true); }}>External Database</button>
                        </div>
                    </form>
                </fieldset>
            </li>

            <Modal Show={showEXTModal} Size={'xlg'} Title={'Meter External Database Fields'}
                ShowCancel={false} ShowX={true} ShowConfirm={false} CallBack={(c) => {
                    if (!c) setShowExtModal(false);
                }}>
                <ExternalDBUpdate Type='Meter' />
            </Modal>
        </GenericByPage>
    )
}

export default ByMeter;

function getAdditionalFields() {
    return $.ajax({
        type: "GET",
        url: `${homePath}api/SystemCenter/AdditionalFieldView/ParentTable/Meter/FieldName/0`,
        contentType: "application/json; charset=utf-8",
        cache: false,
        async: true
    });

}