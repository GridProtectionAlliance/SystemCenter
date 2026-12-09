//******************************************************************************************************
//  NewMeterWizard.tsx - Gbtc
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
//  01/03/2020 - Billy Ernest
//       Generated original version of source code.
//
//******************************************************************************************************

import * as React from 'react';
import * as _ from 'lodash';
import { Application, OpenXDA, SystemCenter } from '@gpa-gemstone/application-typings';
import { LoadingScreen, ServerErrorIcon, Warning, Modal, ProgressBar } from '@gpa-gemstone/react-interactive';
import { ToolTip } from '@gpa-gemstone/react-forms';
import { useAppDispatch, useAppSelector } from '../hooks';
import { ReactIcons } from '@gpa-gemstone/gpa-symbols';
import { SelectMeterStatus, FetchMeter } from '../Store/MeterSlice';
import { useNavigate } from "react-router-dom";
import { LocationSlice } from '../Store/Store';
import MeterInfoPage from './MeterInfoPage';
import LocationPage from './LocationPage';
import ChannelPage from './ChannelPage';
import AssetPage from './AssetPage';
import ConnectionPage from './ConnectionPage';
import ExternalDBUpdate from '../Common/CommonComponents/ExternalDBUpdate';
import AdditionalFieldsTable from '../Common/CommonComponents/AdditionalFieldsTable';
import MultipleAssetsPage from './MultipleAssetsPage';
import CustomerAssetGroupPage from './CustomerAssetGroupPage';
import LineSegmentWindow from '../AssetAttribute/LineSegmentWindow';
import LocationDrawings from '../Meter/PropertyUI/LocationDrawings';
import AdditionalFieldsPage from './AdditionalFieldsPage'
import { SCUrl } from '../constants';
import { GetURL } from '../Common/HelperFunctions';

// Define Step Numbers
const generalStep: number = 1;
const locationStep: number = generalStep + 1;
const eventChannelsStep: number = locationStep + 1;
const trendChannelsStep: number = eventChannelsStep + 1;
const assetStep: number = trendChannelsStep + 1;
const connectionStep: number = assetStep + 1;
const additionalFieldMeterStep: number = connectionStep + 1;
const externalFieldStep: number = additionalFieldMeterStep + 1;
const customerAssetGroupMeterStep: number = externalFieldStep + 1;
const additionalFieldAssetStep: number = customerAssetGroupMeterStep + 1;
const customerAssetGroupAssetStep: number = additionalFieldAssetStep + 1;
const lineSegmentStep: number = customerAssetGroupAssetStep + 1;

// Page ID
const assetPageID: string = "NewMeterWizard.AssetPage";

// Define Special Steps
const saveStepNoAsset: number = assetStep;
const saveStep: number = connectionStep;
const finalStepNoLine: number = customerAssetGroupAssetStep;
const finalStep: number = lineSegmentStep;

export interface AssetLists {
    Breakers: Array<OpenXDA.Types.Breaker>,
    Buses: Array<OpenXDA.Types.Breaker>,
    CapBanks: Array<OpenXDA.Types.CapBank>,
    Lines: Array<OpenXDA.Types.Line>,
    Transformers: Array<OpenXDA.Types.Transformer>
}

export default function NewMeterWizard(props: {IsEngineer: boolean}) {
    let navigate = useNavigate();
    const dispatch = useAppDispatch();

    const mStatus = useAppSelector(SelectMeterStatus);
    const lStatus = useAppSelector(LocationSlice.Status);

    const nextStepCallback = React.useRef<{ OnExit: () => PromiseLike<void>, OnEnter: () => PromiseLike<void> } | undefined>(undefined);


    // Meter Info
    const [currentStep, setCurrentStep] = React.useState<number>(getCurrentStep());
    const [meterID, setMeterID] = React.useState<number>(getMeterID()); // This in particular indicates a post submission state, we want to seperate this out to ensure we don't use old data
    const [meterInfo, setMeterInfo] = React.useState<OpenXDA.Types.Meter>(getMeterInfo());
    const [locationInfo, setLocationInfo] = React.useState<OpenXDA.Types.Location>(getLocationInfo());
    const [channels, setChannels] = React.useState<OpenXDA.Types.Channel[]>(getChannels());
    const [assets, setAssets] = React.useState<OpenXDA.Types.Asset[]>(getAssets());
    const [lines, setLines] = React.useState<OpenXDA.Types.Asset[]>();
    const [assetConnections, setAssetConnections] = React.useState<OpenXDA.Types.AssetConnection[]>(getAssetConnections());

    // Wizard Page Control
    const [error, setError] = React.useState<string[]>([]);
    const [warning, setWarning] = React.useState<string[]>([]);
    const [hover, setHover] = React.useState<'None' | 'Next' | 'Prev'>('None');
    const [showSubmit, setShowSubmit] = React.useState<boolean>(false);
    const [status, setStatus] = React.useState<Application.Types.Status>('uninitiated');

    const [addlFldValues, setAddlFldValues] = React.useState<SystemCenter.Types.AdditionalFieldValue[]>([]);

    // Callback for saving additional fields
    React.useEffect(() => {
        if (mStatus === 'uninitiated' || mStatus === 'changed')
            dispatch(FetchMeter());
    }, [mStatus, dispatch]);

    React.useEffect(() => {
        if (lStatus === 'uninitiated' || lStatus === 'changed')
            dispatch(LocationSlice.Fetch());
    }, [lStatus, dispatch]);

    React.useEffect(() => {
        localStorage.setItem('NewMeterWizard.CurrentStep', currentStep.toString())
    }, [currentStep]);

    React.useEffect(() => {
        if (meterID > 0) {
            localStorage.setItem('NewMeterWizard.MeterID', JSON.stringify(meterID));
            let handle = loadAssetsFromServer(meterID);
            return () => {
                if (handle != null && handle.abort != null)
                    handle.abort();
            };
        }
    }, [meterID]);

    React.useEffect(() => {
        if (meterID <= 0)
            localStorage.setItem('NewMeterWizard.MeterInfo', JSON.stringify(meterInfo));
    }, [meterInfo]);

    React.useEffect(() => {
        if (meterID <= 0)
            localStorage.setItem('NewMeterWizard.LocationInfo', JSON.stringify(locationInfo));
    }, [locationInfo]);

    React.useEffect(() => {
        if (meterID <= 0)
            localStorage.setItem('NewMeterWizard.Channels', JSON.stringify(channels));
    }, [channels]);

    React.useEffect(() => {
        if (meterID <= 0)
            localStorage.setItem('NewMeterWizard.Assets', JSON.stringify(assets));
        else
            setLines(assets.filter((asset) => asset.AssetType == 'Line'));
    }, [assets]);

    React.useEffect(() => {
        if (meterID <= 0)
            localStorage.setItem('NewMeterWizard.AssetConnections', JSON.stringify(assetConnections));
    }, [assetConnections]);

    function returnToMeters() {
        navigate(GetURL(SCUrl.Meters));
    }

    function getCurrentStep(): number {
        if (localStorage.hasOwnProperty('NewMeterWizard.CurrentStep'))
            return JSON.parse(localStorage.getItem('NewMeterWizard.CurrentStep'))
        else
            return 1
    }

    function getMeterID(): number {
        if (localStorage.hasOwnProperty('NewMeterWizard.MeterID'))
            return JSON.parse(localStorage.getItem('NewMeterWizard.MeterID'))
        else
            return 0
    }

    function getMeterInfo(): OpenXDA.Types.Meter {
        if (localStorage.hasOwnProperty('NewMeterWizard.MeterInfo'))
            return JSON.parse(localStorage.getItem('NewMeterWizard.MeterInfo'));
        else
            return {
                ID: 0,
                AssetKey: null,
                Name: null,
                ShortName: null,
                Alias: null,
                Make: null,
                Model: null,
                TimeZone: "UTC",
                Description: null,
                LocationID: 0
            }
    }

    function getLocationInfo(): OpenXDA.Types.Location {
        if (localStorage.hasOwnProperty('NewMeterWizard.LocationInfo'))
            return JSON.parse(localStorage.getItem('NewMeterWizard.LocationInfo'));
        else
            return {
                ID: 0,
                LocationKey: null,
                Name: null,
                Alias: null,
                ShortName: null,
                Latitude: null,
                Longitude: null,
                Description: null,
            }
    }

    function getChannels(): Array<OpenXDA.Types.Channel> {
        if (localStorage.hasOwnProperty('NewMeterWizard.Channels'))
            return JSON.parse(localStorage.getItem('NewMeterWizard.Channels'));
        else
            return [];
    }

    function getAssets(): Array<OpenXDA.Types.DetailedAsset >
    {
        if (localStorage.hasOwnProperty('NewMeterWizard.Assets'))
            return JSON.parse(localStorage.getItem('NewMeterWizard.Assets'));
        else
            return [];
    }

    function getAssetConnections(): Array<OpenXDA.Types.AssetConnection> {
        if (localStorage.hasOwnProperty('NewMeterWizard.AssetConnections'))
            return JSON.parse(localStorage.getItem('NewMeterWizard.AssetConnections'));
        else
            return [];
    }

    function isFinalStep(): boolean {
        return currentStep === ((lines ?? []).length > 0 ? finalStep : finalStepNoLine);
    }

    function isSubmitStep(): boolean {
        return currentStep === ((assets ?? []).length > 0 ? saveStep : saveStepNoAsset);
    }

    function addNewMeter() {
        setStatus('loading');
        let handle = $.ajax({
            type: "POST",
            url: `${homePath}api/OpenXDA/Meter/New`,
            contentType: "application/json; charset=utf-8",
            data: JSON.stringify({
                MeterInfo: meterInfo,
                LocationInfo: locationInfo,
                Channels: channels,
                Assets: assets,
                AssetConnections: assetConnections
            }),
            dataType: 'json',
            cache: true,
            async: true
        }).done((meterID) => {
            clearLocalStorage();
            setStatus('idle');
            setMeterID(meterID);
            next();
        }).fail(() => {
            setStatus('error');
        });

        return () => {
            if (handle != null && handle.abort != null) handle.abort();
        };
    }

    function loadAssetsFromServer(meterID: number): JQuery.jqXHR<OpenXDA.Types.Asset[]> {
        setStatus('loading');
        let handle = $.ajax({
            type: 'POST',
            url: `${homePath}api/OpenXDA/ByAsset/SearchableList`,
            contentType: "application/json; charset=utf-8",
            data: JSON.stringify({
                Searches: [{ FieldName: "ID", Operator: "in", SearchText: `(SELECT AssetID FROM MeterAsset WHERE MeterID = ${meterID})`, Type: 'query', IsPivotColumn: false }],
                OrderBy: "ID",
                Ascending: "true"
            }),
            dataType: 'json',
            cache: false,
            async: true
        });
        handle.done((data) => {
            setAssets(JSON.parse(data.toString()));
            setStatus('idle');
        }).fail(() => {
            setStatus('error');
        });
        return handle;
    }

    function next() {
        if (disableNext())
            return;

        // Handle Additional Fields
        if (currentStep === additionalFieldAssetStep || currentStep === additionalFieldMeterStep) {
            
            const handle = nextStepCallback.current?.OnExit().then(() => { setCurrentStep(currentStep + 1);});
            setError([]);
            setWarning([]);
            return;
        }
       
        setError([]);
        setWarning([]);
        
        // Make sure currentStep is set to something reasonable
        if (isSubmitStep())
            setCurrentStep(saveStep + 1);
        else if (currentStep >= finalStep)
            setCurrentStep(finalStep);
        else
            setCurrentStep(currentStep + 1);

        if (isFinalStep())
            clearData();
    }

    function prev() {
        setError([]);
        setWarning([]);
        if (currentStep == saveStep + 1) return;
        if (currentStep <= 1) {
            setCurrentStep(1);
        } else {
            setCurrentStep(currentStep - 1);
        }

        localStorage.setItem('NewMeterWizard.CurrentStep', currentStep.toString())
    }

    function openMeterDetails() {
        // Construct the URL with the meterID
        localStorage.setItem('Meter.InfoTab', 'meterInfo');
        const params = new URLSearchParams({ MeterID: meterID.toString() });
        const url = GetURL(SCUrl.Meter, params);
        // Open the new URL in a new tab
        window.open(url, '_blank');
    }

    function clearData(): void {
        clearLocalStorage();

        setMeterInfo(getMeterInfo());
        setLocationInfo(getLocationInfo());
        setChannels(getChannels());
        setCurrentStep(getCurrentStep());
        setAssets(getAssets());
        setStatus('uninitiated');
        setError([])
        //Take us back to meter page when done
        if (currentStep > saveStep)
            returnToMeters();
    }

    function clearLocalStorage() {
        if (localStorage.hasOwnProperty('NewMeterWizard.MeterInfo'))
            localStorage.removeItem('NewMeterWizard.MeterInfo')
        if (localStorage.hasOwnProperty('NewMeterWizard.LocationInfo'))
            localStorage.removeItem('NewMeterWizard.LocationInfo')
        if (localStorage.hasOwnProperty('NewMeterWizard.Channels'))
            localStorage.removeItem('NewMeterWizard.Channels')
        if (localStorage.hasOwnProperty('NewMeterWizard.Assets'))
            localStorage.removeItem('NewMeterWizard.Assets')
        if (localStorage.hasOwnProperty('NewMeterWizard.AssetConnections'))
            localStorage.removeItem('NewMeterWizard.AssetConnections')
        if (localStorage.hasOwnProperty('NewMeterWizard.CurrentStep'))
            localStorage.removeItem('NewMeterWizard.CurrentStep')
        if (localStorage.hasOwnProperty('NewMeterWizard.MeterID'))
            localStorage.removeItem('NewMeterWizard.MeterID')
        if (localStorage.hasOwnProperty(assetPageID))
            localStorage.removeItem(assetPageID);
        if (localStorage.hasOwnProperty('NewMeterWizard.AssetPage.Filters'))
            localStorage.removeItem('NewMeterWizard.AssetPage.Filters');
    }

    const header = React.useMemo(() => {

        const getDesc = () => {
            switch (currentStep) {
                case generalStep:
                    return 'New Meter Information';
                case locationStep:
                    return `Add New Meter to Substation`;
                case eventChannelsStep:
                    return `Add Event Channels`;
                case trendChannelsStep:
                    return `Add Trend Channels`;
                case assetStep:
                    return `Add Assets`;
                case connectionStep:
                    return `Add Asset Connections`;
                case additionalFieldMeterStep:
                    return `Add Additional Field Values (Meter)`;
                case externalFieldStep:
                    return `Update Info from External Databases`;
                case lineSegmentStep:
                    return `Line Segment Wizard`;
                case additionalFieldAssetStep:
                    return `Add Additional Field Values (Assets)`;
                case customerAssetGroupMeterStep:
                    return `Add Meter to Asset Groups/Customers`;
                case customerAssetGroupAssetStep:
                    return `Add Assets to Asset Groups/Customers`;
                default:
                    return `Error, no page found`;
            }
        }
        return `Step ${currentStep}: ${getDesc()}`;

    }, [currentStep])

    const secondaryHeader = React.useMemo(() => {
        if (currentStep === eventChannelsStep)
            return <p className="pull-right">
                Number of Event Channels: {channels.reduce((p, c) => c.Trend ? p : (p + 1), 0)}
            </p>;
        else if (currentStep === trendChannelsStep)
            return <p className="pull-right">
                Number of Trend Channels: {channels.reduce((p, c) => c.Trend ? (p + 1) : p, 0)}
            </p>;
        else if (currentStep === assetStep)
            return <LocationDrawings LocationID={locationInfo.ID} />
        else if (currentStep >= additionalFieldMeterStep) {
            return (
                <div>
                    <button
                        className="btn btn-secondary pull-right"
                        onClick={openMeterDetails}
                    >
                        Meter Details
                    </button>
                </div>
            );
        }
        return null;
    }, [currentStep, channels]);

    function getPage() {
        if (status === 'error')
            return (
                <div style={{ width: '100%', height: '200px' }}>
                    <div style={{ height: '40px', marginLeft: 'auto', marginRight: 'auto', marginTop: 'calc(50% - 20 px)' }}>
                        <ServerErrorIcon Show={true} Size={40} Label={'A server error has occurred. Please contact your administrator.'} />
                    </div>
                </div>);
        switch (currentStep) {
            case generalStep:
                return <MeterInfoPage MeterInfo={meterInfo} UpdateMeterInfo={setMeterInfo} SetError={setError} />
            case locationStep:
                return <LocationPage LocationInfo={locationInfo} UpdateLocationInfo={setLocationInfo} SetError={(e) => { setError(e) }} SetWarning={setWarning} />
            case eventChannelsStep:
                // The uses the same page as the next step for now
            case trendChannelsStep:
                return <ChannelPage IsEngineer={props.IsEngineer}  MeterKey={meterInfo.AssetKey} Channels={channels} UpdateChannels={setChannels} 
                    UpdateAssets={setAssets} SetError={setError} SetWarning={setWarning} TrendChannels={currentStep == 4} />
            case assetStep:
                return <AssetPage AssetConnections={assetConnections} Location={locationInfo} Channels={channels} Assets={assets} UpdateChannels={setChannels} 
                    UpdateAssets={setAssets} UpdateAssetConnections={setAssetConnections} SetWarning={setWarning} PageID={assetPageID} />
            case connectionStep:
                return <MultipleAssetsPage SkipExisting={false} Assets={assets.filter(asset => asset.AssetType != 'LineSegment')} 
                    GetInnerComponent={(currentAsset) => <ConnectionPage AllAssets={assets} CurrentAsset={currentAsset} AssetConnections={assetConnections} UpdateAssetConnections={setAssetConnections} />} />
            case additionalFieldMeterStep:
                return <AdditionalFieldsPage
                    ref={nextStepCallback}
                    ID={meterID} Type='Meter' 
                    AddlFieldValues={addlFldValues}
                    SetAddlFieldValues={setAddlFldValues}
                    SetError={setError} />
            case externalFieldStep:
                return <ExternalDBUpdate ID={meterID} Type='Meter'/>
            case lineSegmentStep:
                return <MultipleAssetsPage Assets={lines} SkipExisting={false} GetInnerComponent={(currentAsset) => <LineSegmentWindow ID={currentAsset.ID} 
                    LineKey={currentAsset.AssetKey} LineName={currentAsset.AssetName} InnerOnly={true} />} />
            case additionalFieldAssetStep:
                return <MultipleAssetsPage Assets={assets} SkipExisting={true}
                    GetInnerComponent={(currentAsset) =>
                        <AdditionalFieldsPage
                            ref={nextStepCallback}
                            ID={currentAsset.ID}
                            Type={currentAsset.AssetType} 
                            AddlFieldValues={addlFldValues}
                            SetAddlFieldValues={setAddlFldValues}
                            SetError={setError} />
                    }/>
            case customerAssetGroupMeterStep:
                return <CustomerAssetGroupPage ID={meterID} Type={'Meter'} Name={meterInfo.AssetKey} SetWarning={setWarning} />
            case customerAssetGroupAssetStep:
                return <MultipleAssetsPage Assets={assets} SkipExisting={true} GetInnerComponent={(currentAsset) => <CustomerAssetGroupPage ID={currentAsset.ID} 
                    Type={'Asset'} Name={currentAsset.AssetKey} SetWarning={setWarning} />} />
        }
    };

    function getNextButton() {
        if (isSubmitStep())
            return (<button className="btn btn-success pull-right" onClick={() => setShowSubmit(true)}>Create Meter</button>);
        else
            return (
                <button className={"btn btn-success pull-right" + (disableNext() ? ' disabled' : '')} onClick={next}
                    data-tooltip='Next' onMouseEnter={() => setHover('Next')} onMouseLeave={() => setHover('None')}
                >{isFinalStep() ? 'Finish Editing' : 'Next'}</button>);
    };
    
    function disableNext() { return error.length > 0 };

    return (
        <div className="container-fluid d-flex h-100 flex-column" style={{ height: 'inherit' }}>
            <div className="row">
                <div className="col-8 col-xl-2 align-self-center">
                        <h2 style={{ display: 'inline-block' }}>New Meter Wizard</h2>
                    </div>
                    <div className="d-none col-xl-8 d-xl-block">
                        <ProgressBar width={'100%'} height={80}
                            steps={[
                                { id: generalStep, long: 'Meter Information', short: 'Meter' },
                                { id: locationStep, long: 'Substation Information', short: 'Substation' },
                                { id: eventChannelsStep, long: 'Event Channel Configuration', short: 'Event' },
                                { id: trendChannelsStep, long: 'Trend Channel Configuration', short: 'Trend' },
                                { id: assetStep, long: 'Asset Configuration', short: 'Asset' },
                                { id: connectionStep, long: 'Asset Connection', short: 'Connection*' },
                                { id: additionalFieldMeterStep, long: 'Additional Meter Information', short: 'Addl Meter' },
                                { id: externalFieldStep, long: 'External Meter Information', short: 'Ext Info' },
                                { id: lineSegmentStep, long: 'Line Segement Configuration', short: 'Line Seg*' },
                                { id: additionalFieldAssetStep, long: 'Additional Asset Information', short: 'Addl Asset*' },
                                { id: customerAssetGroupMeterStep, long: 'Meter Groups and Customer', short: 'Group Meter' },
                                { id: customerAssetGroupAssetStep, long: 'Asset Groups and Customer', short: 'Group Asset*' }
                            ]}
                            activeStep={currentStep}
                        />
                    </div>
                <div className="col-4 col-xl-2 align-self-center">
                        <button className="btn btn-block btn-warning pull-right" onClick={clearData} >{(currentStep > saveStep) ? "Save and Close" : "Reset Wizard"}</button>
                    </div>
                </div>
            <div className="row" style={{flex: 1, overflow: 'hidden'}}>
                <div className="card" style={{width: '100%', height: '100%'}}>
                    <LoadingScreen Show={status === 'loading'} />
                    <div className="card-header">
                        <div className="row">
                            <div className="col-6">
                                <h4>{header}</h4>
                            </div>
                            <div className="col-6">
                                {secondaryHeader}
                            </div>
                        </div>
                    </div>
                    <div className="card-body" style={{ paddingTop: 10, paddingBottom: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            {getPage()}
                    </div>
                    <div className="card-footer">
                        {currentStep > 1 && currentStep !== saveStep + 1 ? <button className="btn btn-danger pull-left" onClick={prev}
                            data-tooltip='Prev' onMouseEnter={() => setHover('Prev')} onMouseLeave={() => setHover('None')}
                        >Prev</button> : null}
                        {getNextButton()}
                    </div>
                </div>
                <ToolTip Show={hover == 'Next' && (warning.length > 0 || error.length > 0)} Position={'top'} Target={"Next"}>
                    {error.map((item, index) => <p key={index}> <ReactIcons.CrossMark Color="var(--danger)" /> {item} </p>)}
                    {warning.map((item, index) => <p key={index + 'w'}> <ReactIcons.Warning Color="var(--warning)" /> {item} </p>)}
                </ToolTip>
                <ToolTip Show={hover == 'Prev' && currentStep === saveStep + 1} Position={'top'} Target={"Prev"}>
                    <p> <ReactIcons.CrossMark Color="var(--danger)" /> Cannot return to steps prior to submission. </p>
                </ToolTip>
                <Warning Title="Create Meter" Message="Save Meter configuration to openXDA? Meter creation is required for additional configuration." Show={showSubmit} CallBack={(confirmed) => {
                    setShowSubmit(false);
                    if (confirmed)
                        addNewMeter();
                }} />
                </div>
            </div>
    );
}
