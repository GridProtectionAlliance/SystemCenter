//******************************************************************************************************
//  HelperFunctions.ts - Gbtc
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
//  12/04/2026 - Natalie Beatty
//       Generated original version of source code.
//
//******************************************************************************************************

import { URLBase, APIBase } from '../constants'

declare var homePath: string;

export const GetAPI = (path: string) => homePath + "api/" + path;

export const GetURL = (page: string, urlParams?: URLSearchParams) => homePath + URLBase + page + (urlParams ? '&' + urlParams.toString() : "");

export const GetPagePath = (page: string) => URLBase + page;