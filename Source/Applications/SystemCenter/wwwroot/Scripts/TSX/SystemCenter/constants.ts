//******************************************************************************************************
//  constants.ts - Gbtc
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
//  11/09/2026 - Natalie Beatty
//       Generated original version of source code.
//
//******************************************************************************************************

export namespace Format {
    export const Date = "YYYY-MM-DD" 
}

export namespace SCUrl {

export namespace TimeFormatting {

}

export namespace SystemCenterURL {

    // Monitors and Assets
    export const Meters = "Meters"
    export const Meter = "Meter"
    export const NewMeterWizard = "NewMeterWizard"
    export const ConfigurationHistory = "ConfigurationHistory"

    export const Locations = "Locations"
    export const Location = "Location"

    export const Assets = "Assets"
    export const Asset = "Asset"

    export const LineSegments = "LineSegments"
    export const LineSegment = "LineSegment"

    export const AssetGroups = "AssetGroups"
    export const AssetGroup = "AssetGroup"

    export const Customers = "PQViewCustomers"
    export const Customer = "Customer"

    export const DeviceHealthReport = "DeviceHealthReport"
    export const DeviceIssues = "DeviceIssuesPage"
    export const DeviceContacts = "DeviceContacts"

    // File Processing
    export const DataFiles = "DataFiles";
    export const DataOperationFailures = "DataOperationsFailures"
    export const DataOperations = "DataOperations"
    export const DataReaders = "DataReaders"

    export const MATLABAnalytics = "MATLABAnalytics"
    export const MATLABAnalytic = "MATLABAnalytic"

    export const DatabaseCleanup = "DBCleanup"

    export const MATLABAnalyticByPage = "index.cshtml?name=MATLABAnalytics";
    export const MATLABAnalyticDetails = "index.cshtml?name=MATLABAnalytic";

    export const DatabaseCleanup = "index.cshtml?name=DBCleanup";

    // External Links
    export const RemoteXDAInstances = "RemoteXDAInstanceMain"
    export const RemoteXDAInstance = "RemoteXDAInstance"

    export const ExternalDatabases = "ByExternalDB"
    export const ExternalDatabase = "ExternalDB"

    export const ExternalTables = "ByExternalTable"
    export const ExternalTable = "ExternalTable"

    // UI Configuration
    export const EventTypes = "EventType"

    export const ValueLists = "ValueLists"
    export const ValueList = "ValueListGroup"

    export const ChannelGroups = "ChannelGroups"
    export const ChannelGroup = "ChannelGroup"

    export const PQBrowserTabs = "SEBrowserTabs"
    export const PQBrowserTab = "SEBrowserTab"

    export const PQBrowserWidgets = "SEBrowserWidget"

    export const PQBrowserDigest = "PQDigestHomePage"
    export const PQBrowserDigestWidgets = "PQDigestWidget"

    export const MagDurCurves = "MagDurCurves"

    export const EventTags = "EventTags"

    export const ApplicationCategories = "ByApplicationCategory"
    export const ApplicationCategory = "ApplicationCategory"

    // System Settings
    export const Nodes = "AppHost" // legacy URL 

    export const TaskRunners = "TaskRunners"
    export const TaskRunner = "Node" // legacy URL 

    export const Settings = "Settings"

    export const AdditionalFields = "ByAdditionalField"

    // Access
    export const UserStatistics = "UserStatistics"

    export const SSOApplications = "ApplicationNodes"

    export const APIKeys = "APIAccessKey"

    export const Users = "Users"
    export const User = "User"

    export const UserGroups = "Groups"
    export const UserGroup = "Group"    

    export const UserGroupByPage = "index.cshtml?name=Groups";
    export const UserGroupDetails = "index.cshtml?name=Group";
}

export const Base = "index.cshtml?name=";
