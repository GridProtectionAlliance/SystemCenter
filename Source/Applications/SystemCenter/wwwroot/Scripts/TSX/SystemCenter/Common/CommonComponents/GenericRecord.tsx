//******************************************************************************************************
//  GenericModel.tsx - Gbtc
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
//  09/09/2026 - Natalie Beatty
//       Generated original version of source code.
//
//******************************************************************************************************

import * as React from 'react';
import { GenericController, LoadingScreen, ServerErrorIcon, TabSelector, Warning } from '@gpa-gemstone/react-interactive'
import { useGetOne } from '../../hooks';
import { Application } from '@gpa-gemstone/application-typings';
import { OperationResult } from './ResultAlert'
import { ReactIcons } from '@gpa-gemstone/gpa-symbols';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';

declare var homePath: string;

interface IProps<T> {
    /**
     * ID of the record selected by the user.
     */
    RecordID: string | number,
    /**
     * String representation of the record type for user-facing messages.
     */
    RecordType: string,
    /**
     * Local storage key for storing the users' tab
     */
    TabLocalStorage: string,
    /**
     * Default tab to use if no tab is stored in local storage
     */
    DefaultTab: string,
    /**
     * API path for record patch, delete, or post functions.
     */
    ControllerPath: string,
    /**
     * Key to sort by default
     */
    DefaultSort: keyof T,
    /**
     * API path for 
     */
    GetOnePath: string,
    /**
     * URL to redirect the user to on record delete.
     */
    Redirect: string,
    /**
     * Function for deriving the user-facing name of this record.
     * @param record
     * @returns
     */
    GetName: (record: T) => string,
    /**
     * List of tabs to render with the record fetched in this component.
     */
    Tabs: IRecordTabs<T>,
    /**
     * Callback to determine whether or not user has permission to delete record.
     */
    HasDeletePermission: () => boolean
    /**
     * Callback to determine whether or not user has patch permission for the record.
     */
    HasPatchPermission: () => boolean
    /**
     * Initial tab to render, overriding locally stored tab.
     */
    InitialTab?: string
    /**
     * Defines labels for keys in record to use in user-facing messages.
     */  
    KeyLabelDictionary?: { [K in keyof T]?: string }
    /**
     * Overrides the content of the card, for special "tabs"
     */
    CardContentOverride?: (record: T) => React.ReactNode
    /**
     * Call on tab change.
     */
    OnTabChange?: (tab: string) => void
}

interface ITab {
    Label: string,
    Id: string
}

export interface IRecordTabs<T> {
    MainRecordTab: IMainRecordTab<T>
    RelationTabs: IRelationTab<T>[]
}

export interface IMainRecordTab<T> extends ITab {
    Content: (
        originalRecord: T,
        record: T,
        setRecord: React.Dispatch<React.SetStateAction<T>>,
        patch: () => JQuery.jqXHR<any> | null,
        clearChanges: () => void,
        errors: string[],
        setErrors: React.Dispatch<React.SetStateAction<string[]>>,
        warnings: string[],
        operationResults: OperationResult[],
        setOperationResults: React.Dispatch<React.SetStateAction<OperationResult[]>>
    ) => React.ReactNode
}

export interface IRelationTab<T> extends ITab {
    Content: (
        record: T,
        operationResults: OperationResult[],
        setOperationResults: React.Dispatch<React.SetStateAction<OperationResult[]>>
    ) => React.ReactNode
}

/**
 * Generic Record keeps a copy of the database record to pass along to the tabs for user view and interaction.
 * When changes are made to the record, that should happen in this component, so it can refresh and pass the updated database record into the tabs.
 * Renders the tabs passed into it.
 * This should also include other records? Like the AssetAttributes or the AdditionalFields?
 * @param props
 * @returns
 */
function GenericRecord<T>({
    RecordID,
    RecordType,
    TabLocalStorage,
    DefaultTab,
    ControllerPath,
    DefaultSort,
    GetOnePath,
    Redirect,
    GetName,
    Tabs,
    HasDeletePermission,
    HasPatchPermission,
    InitialTab,
    KeyLabelDictionary,
    CardContentOverride,
    OnTabChange,
    children
}: React.PropsWithChildren<IProps<T>>) {
    const navigate = useNavigate();
    const [tab, setTab] = React.useState<string>(() => getTab(TabLocalStorage, DefaultTab, InitialTab));
    const [showWarning, setShowWarning] = React.useState<boolean>(false);
    const [refreshCount, refreshData] = React.useState<number>(0);
    const [selectedRecord, setSelectedRecord] = React.useState<T | null>(null);
    const { Data: originalRecord, Status: originalRecordStatus } = useGetOne<T>(GetOnePath, RecordID, refreshCount);
    const [deleteStatus, setDeleteStatus] = React.useState<Application.Types.Status>('idle');
    const [errors, setErrors] = React.useState<string[]>([]);
    const [operationResults, setOperationResults] = React.useState<OperationResult[]>([]);

    React.useEffect(() => {
        setSelectedRecord(originalRecord);
    }, [originalRecord])

    const warnings: string[] = React.useMemo(() => {
        const result: string[] = [];
        if (selectedRecord == null || originalRecord == null) return [];
        Object.keys(selectedRecord).forEach((key) => {
            if (!(key in (originalRecord as object))) return
            const originalValue = originalRecord[key];
            const label = KeyLabelDictionary?.[key] ?? key;
            const warning = `Changes to ${label} will be lost.`;
            if (originalValue != selectedRecord[key]) result.push(warning);
        })
        return result;
    }, [originalRecord, selectedRecord, KeyLabelDictionary])

    const setAndSaveTab = React.useCallback((tabID: string) => {
        const saved = getTab(TabLocalStorage, DefaultTab);
        if (saved != tabID) sessionStorage.setItem(TabLocalStorage, JSON.stringify(tabID));
        setTab(tabID);
    }, [TabLocalStorage, DefaultTab])

    const clearChanges = React.useCallback(() => {
        setSelectedRecord(originalRecord);
    }, [originalRecord])

    const patch: () => JQuery.jqXHR | null = React.useCallback(() => {
        if (!HasPatchPermission()) return null;
        return new GenericController<T>(ControllerPath, DefaultSort).DBAction("PATCH", selectedRecord)
            .done(() => {
                refreshData(x => x + 1);
                setOperationResults((alerts) => [{ Result: 'success', RecordType: RecordType, OperationType: 'SAVE', Timestamp: moment().valueOf() }, ...alerts])
            })
            .fail(() => {
                setOperationResults((alerts) => [{ Result: 'failure', RecordType: RecordType, OperationType: 'SAVE', Timestamp: moment().valueOf() }, ...alerts]);
            })
    }, [ControllerPath, DefaultSort, selectedRecord, RecordType, HasPatchPermission])

    const card = React.useMemo(() => {
        if (CardContentOverride != null) return CardContentOverride(selectedRecord);
        if (selectedRecord == null) return null
        if (tab === Tabs.MainRecordTab.Id) return Tabs.MainRecordTab.Content(originalRecord, selectedRecord, setSelectedRecord, patch, clearChanges, errors, setErrors, warnings, operationResults, setOperationResults);
        const i = Tabs.RelationTabs.findIndex(t => t.Id === tab)
        if (i < 0) return null
        return Tabs.RelationTabs[i].Content(selectedRecord, operationResults, setOperationResults);
    }, [tab, Tabs, originalRecord, selectedRecord, setSelectedRecord, patch, clearChanges, errors, setErrors, warnings, operationResults, setOperationResults, CardContentOverride]);

    function deleteRecord() {
        if (!HasDeletePermission()) return
        setDeleteStatus('loading');
        new GenericController<T>(ControllerPath, DefaultSort).DBAction("DELETE", originalRecord)
            .done(() => navigate(Redirect))
            .fail(() => {
                setDeleteStatus('error');
                setOperationResults((alerts) => [{ Result: 'failure', RecordType: RecordType, OperationType: 'DELETE', Timestamp: moment().valueOf() }, ...alerts]);
            })
    }

    if (originalRecordStatus == 'error')
        return <ServerErrorIcon Show={true} Label={"Error occurred while retrieving record."} />;


    if (originalRecord == null)
        return <LoadingScreen Show={true} />;

    return (
        <div style={{ width: '100%', height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="row p-2">
                <div className="col">
                    <h2>{GetName(originalRecord)}</h2>
                </div>
                <div className="col">
                    <button className={`btn btn-danger pull-right ${deleteStatus === 'loading' ? 'disabled' : ''}`} hidden={(originalRecord == null) || !HasDeletePermission()} onClick={() => { if (HasDeletePermission()) setShowWarning(true) }}>
                        {deleteStatus === 'loading' ? <ReactIcons.SpiningIcon/> : `Delete ${RecordType}`}
                    </button>
                    {children}
                </div>
            </div>
            <hr />

            <TabSelector
                CurrentTab={tab}
                SetTab={(t) => { setOperationResults([]); if (OnTabChange != null) OnTabChange(t); setAndSaveTab(t); }}
                Tabs={[Tabs.MainRecordTab, ...Tabs.RelationTabs]} />
            {card}
            <Warning
                Title={'Delete ' + (GetName(originalRecord))}
                Show={showWarning}
                Message={`This will permanently delete this ${RecordType}.`}
                CallBack={(c) => {
                    if (c) deleteRecord();
                    setShowWarning(false);
                }} />
        </div>
    )
}

export default GenericRecord;

function getTab(storage: string, defaultTab: string, initialTab?: string): string {
    if (initialTab != null) return initialTab;
    const localTab = JSON.parse(sessionStorage.getItem(storage));
    if (localTab != null) return localTab;
    return defaultTab;
}