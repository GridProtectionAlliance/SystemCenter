//******************************************************************************************************
//  SystemCenter.tsx - Gbtc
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
import * as ReactDOM from 'react-dom';
import { BrowserRouter as Router, Route, NavLink, Routes, Navigate } from 'react-router-dom';
import queryString from "querystring";
import { createBrowserHistory } from "history"
import { Application, SystemCenter as SCTypes } from '@gpa-gemstone/application-typings';
import { Application as App, Page, Section } from '@gpa-gemstone/react-interactive';
import { Provider } from 'react-redux';
import store, { SystemCenterSettingSlice } from './Store/Store';
import { useAppDispatch, useAppSelector } from './hooks';
import ApplicationCategory from './ApplicationCategory/ApplicationCategory';
import { Fetch as UserSettingsFetch, SelectRoles } from './Store/UserSettings';
import { SCUrl } from './constants'
import { GetPagePath } from './Common/HelperFunctions'
import Matcher from './Matcher';

declare var homePath: string;
declare var controllerViewPath: string;
declare var version: string;

const SystemCenter: React.FunctionComponent = (props: {}) => {
    const dispatch = useAppDispatch();
    const history = createBrowserHistory();

    const settings: SCTypes.Types.Setting[] = useAppSelector(SystemCenterSettingSlice.Data);
    const settingsStatus: Application.Types.Status = useAppSelector(SystemCenterSettingSlice.Status);
    const roles = useAppSelector(SelectRoles);

    const [ignored, forceUpdate] = React.useReducer((x: number) => x + 1, 0); // integer state for resize renders

    React.useEffect(() => {
        window.addEventListener('resize', (evt) => forceUpdate());

        return function cleanup() {
            window.removeEventListener('resize', (evt) => { });
        }
    }, []);

    React.useEffect(() => {
        if (settingsStatus == 'uninitiated' || settingsStatus == 'changed')
            dispatch(SystemCenterSettingSlice.Fetch());
    }, [settingsStatus]);

    React.useEffect(() => {
        dispatch(UserSettingsFetch())
    }, []);

    return (
        <Router>
            <div className="container-fluid" style={{ position: 'absolute', width: '100%', height: '100%', overflow: 'hidden' }}>
                <div className="row" style={{ height: '100%' }}>
                    <App
                        HomePath={homePath}
                        DefaultPath={"index.cshtml"}
                        Logo={`${homePath}Images/SystemCenter-TopLeft.png`}
                        Version={version}
                        OnSignOut={() => { window.location.href = `/@GSF/Web/Security/Views/Login.cshtml?logout=yes`; }}
                        UseLegacyNavigation={true} // Note: if we move away from legacy nav, we will have to add roles to pages that need them. Right now, access control is done in the matcher
                        UserRoles={roles}
                        AllowCollapsed={false}
                    >
                        <Section Style={{ width: '100%' }}>
                            <h5 style={{ alignSelf: 'center'}}>System Center</h5>
                        </Section>
                        <Section Label={"MONITORS AND ASSETS"} Style={{ marginLeft: "10px" }}>
                            <Page Name={GetPagePath(SCUrl.Meters)} Label={"Meters"}
                                OtherActivePages={[GetPagePath(SCUrl.Meter), GetPagePath(SCUrl.ConfigurationHistory), GetPagePath(SCUrl.NewMeterWizard)]} />
                            <Page Name={GetPagePath(SCUrl.Locations)} Label={"Substations"} OtherActivePages={[GetPagePath(SCUrl.Location)]} />
                            <Page Name={GetPagePath(SCUrl.Assets)} Label={"Assets"} OtherActivePages={[GetPagePath(SCUrl.Asset) + "&"]} /> {/** ampersand prevents it from matching asset group pages. */ }
                            <Page Name={GetPagePath(SCUrl.LineSegments)} Label={"Line Segments"} OtherActivePages={[GetPagePath(SCUrl.LineSegment)]} />
                            <Page Name={GetPagePath(SCUrl.AssetGroups)} Label={"Asset Groups"} OtherActivePages={[GetPagePath(SCUrl.AssetGroup)]} />
                            <Page Name={GetPagePath(SCUrl.Customers)} Label={"Customers"} OtherActivePages={[GetPagePath(SCUrl.Customer)]} />
                            <Page Name={GetPagePath(SCUrl.DeviceHealthReport)} Label={"Device Health Report"} OtherActivePages={[GetPagePath(SCUrl.DeviceIssues), GetPagePath(SCUrl.DeviceContacts)]} />
                        </Section>
                        <Section Label={"FILE PROCESSING"} Style={{ marginLeft: "10px" }} RequiredRoles={["Administrator", "Engineer"]}>
                            <Page Name={GetPagePath(SCUrl.DataFiles)} Label={"Data Files"} OtherActivePages={[GetPagePath(SCUrl.DataOperationFailures)]} />
                            <Page Name={GetPagePath(SCUrl.DataOperations)} Label={"Data Operations"} />
                            <Page Name={GetPagePath(SCUrl.DataReaders)} Label={"Data Readers"} />
                            <Page Name={GetPagePath(SCUrl.MATLABAnalytics)} Label={"MATLAB Analytics"} OtherActivePages={[GetPagePath(SCUrl.MATLABAnalytic)]} />
                            <Page Name={GetPagePath(SCUrl.DatabaseCleanup)} Label={"Database Cleanup"} />
                        </Section>
                        <Section Label={"EXTERNAL LINKS"} Style={{ marginLeft: "10px" }} RequiredRoles={["Administrator", "Engineer"]}>
                            <Page Name={GetPagePath(SCUrl.RemoteXDAInstances)} Label={"Remote openXDA Instances"} OtherActivePages={[GetPagePath(SCUrl.RemoteXDAInstance)]} />
                            <Page Name={GetPagePath(SCUrl.ExternalDatabases)} Label={"External Databases"} OtherActivePages={[GetPagePath(SCUrl.ExternalDatabase)]} />
                            <Page Name={GetPagePath(SCUrl.ExternalTables)} Label={"External Tables"} OtherActivePages={[GetPagePath(SCUrl.ExternalTable)]} />
                        </Section>
                        <Section Label={"UI CONFIGURATION"} Style={{ marginLeft: "10px" }} RequiredRoles={["Administrator"]}>
                            <Page Name={GetPagePath(SCUrl.EventTypes)} Label={"Event Types"} />
                            <Page Name={GetPagePath(SCUrl.ValueLists)} Label={"Value Lists"} OtherActivePages={[GetPagePath(SCUrl.ValueList)]} />
                            <Page Name={GetPagePath(SCUrl.ChannelGroups)} Label={"Channel Groups"} OtherActivePages={[GetPagePath(SCUrl.ChannelGroup)]} />
                            <Page Name={GetPagePath(SCUrl.PQBrowserTabs)} Label={"PQ Browser Tabs"} OtherActivePages={[GetPagePath(SCUrl.PQBrowserTab)]} />
                            <Page Name={GetPagePath(SCUrl.PQBrowserWidgets)} Label={"PQ Browser Widgets"} />
                            <Page Name={GetPagePath(SCUrl.PQBrowserDigest)} Label={"PQ Digest Home"} />
                            <Page Name={GetPagePath(SCUrl.PQBrowserDigestWidgets)} Label={"PQ Digest Widgets"} />
                            <Page Name={GetPagePath(SCUrl.MagDurCurves)} Label={"MagDur Curves"} />
                            <Page Name={GetPagePath(SCUrl.EventTags)} Label={"Event Tags"} />
                            <Page Name={GetPagePath(SCUrl.ApplicationCategories)} Label={"Application Categories"} OtherActivePages={[GetPagePath(SCUrl.ApplicationCategory)]} />
                        </Section>
                        <Section Label={"SYSTEM SETTINGS"} Style={{ marginLeft: "10px" }} RequiredRoles={["Administrator"]}>
                            <Page Name={GetPagePath(SCUrl.Nodes)} Label={"Nodes"} />
                            <Page Name={GetPagePath(SCUrl.TaskRunners)} Label={"Task Runners"} OtherActivePages={[GetPagePath(SCUrl.TaskRunner)]} />
                            <Page Name={GetPagePath(SCUrl.Settings) + "&System=SystemCenter"} Label={"System Center"} />
                            <Page Name={GetPagePath(SCUrl.Settings) + "&System=OpenXDA"} Label={"openXDA"} />
                            <Page Name={GetPagePath(SCUrl.Settings) + "&System=SEBrowser"} Label={"PQ Browser"} />
                            <Page Name={GetPagePath(SCUrl.Settings) + "&System=OpenSEE"} Label={"openSEE"} />
                            <Page Name={GetPagePath(SCUrl.Settings) + "&System=MiMD"} Label={"miMD"} />
                            <Page Name={GetPagePath(SCUrl.Settings) + "&System=PQDigest"} Label={"PQ Digest"} />
                            <Page Name={GetPagePath(SCUrl.AdditionalFields)} Label={"Additional Fields"} />
                        </Section>
                        <Section Label={"ACCESS"} Style={{ marginLeft: "10px" }} RequiredRoles={["Administrator"]}>
                            <Page Name={GetPagePath(SCUrl.UserStatistics) } Label={"User Statistics"} />
                            <Page Name={GetPagePath(SCUrl.SSOApplications)} Label={"SSO Applications"} />
                            <Page Name={GetPagePath(SCUrl.APIKeys)} Label={"API Keys"} />
                            <Page Name={GetPagePath(SCUrl.Users)} Label={"Users"} OtherActivePages={[GetPagePath(SCUrl.User) + '&']} /> {/** see 'asset details' from ampersand purpose.  */}
                            <Page Name={GetPagePath(SCUrl.UserGroups)} Label={"User Groups"} OtherActivePages={[GetPagePath(SCUrl.UserGroup)]} />
                        </Section>
                        <div className="col" style={{ width: '100%', height: '100%', padding: '0 0 0 0', overflow: 'hidden' }}>
                            <Routes>
                                <Route index element={<Navigate to={`${homePath}${GetPagePath(SCUrl.Meters)}`} />} />
                                <Route path="/index.cshtml" element={<Matcher />} />
                            </Routes>
                        </div>
                    </App>
                </div>
            </div>
        </Router>
    )
}

ReactDOM.render(<Provider store={store}><SystemCenter /></Provider>, document.getElementById('window'));
