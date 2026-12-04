// ******************************************************************************************************
//  UserGroup.tsx - Gbtc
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
//  02/23/2023 - C. Lackner
//       Generated original version of source code.
// ******************************************************************************************************

import * as React from 'react';
import { LoadingScreen, ServerErrorIcon, TabSelector, Warning, GenericController } from '@gpa-gemstone/react-interactive';
import * as _ from 'lodash';
import { Application } from '@gpa-gemstone/application-typings';
import { useNavigate } from "react-router-dom";
import { ISecurityGroup } from '../Types';
import GroupInfo from './Info';
import GroupUser from './GroupUsers';
import GroupPermission from './Permissions';
import { SCUrl } from '../../constants';
import { GetURL } from '../../Common/HelperFunctions';

declare type Tab = 'info' | 'users' | 'roles'

interface IProps { GroupID: string,	Tab: Tab }

function UserGroup(props: IProps) {
	const navigate = useNavigate();
	const [group, setGroup] = React.useState<ISecurityGroup | null>(null)
	const [status, setStatus] = React.useState<Application.Types.Status>('uninitiated');
	const [tab, setTab] = React.useState(getTab());
	const [showWarning, setShowWarning] = React.useState<boolean>(false);
	const [refreshTrigger, setRefreshTrigger] = React.useState<boolean>(false);

	function getTab(): Tab {
		if (props.Tab != undefined) return props.Tab;
		else if (sessionStorage.hasOwnProperty('UserGroup.Tab'))
			return JSON.parse(sessionStorage.getItem('UserGroup.Tab'));
		else
			return 'info';
	}

	React.useEffect(() => {
		setStatus('loading');
		const handle = $.ajax({
			type: "GET",
			url: `${homePath}api/SystemCenter/FullSecurityGroup/One/${props.GroupID}`,
			contentType: "application/json; charset=utf-8",
			dataType: 'json',
			cache: true,
			async: true
		})
		handle.done((d) => {
			setStatus('idle');
			setGroup(d);
		})
		handle.fail(() => {
			setStatus('error')
		})
		return () => {
			if (handle != null && handle.abort != null)
				handle.abort()
		}
	}, [props.GroupID, refreshTrigger])

	React.useEffect(() => {
		const saved = getTab();
		if (saved !== tab)
			sessionStorage.setItem('UserGroup.Tab', JSON.stringify(tab));
	}, [tab]);

	if (status === 'error')
		return <div style={{ width: '100%', height: '100%' }}>
			<ServerErrorIcon Show={true} Label={'A Server Error Occurred. Please Reload the Application.'} />
		</div>;

	const Tabs = [
		{ Id: "info", Label: "User Group Info" },
		{ Id: "users", Label: "Users" },
		{ Id: "roles", Label: "Roles" }
	];

	return (
		<div style={{ width: '100%', height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
			<div className="row p-2">
				<div className="col">
					<h2>{group != null ? `${group.DisplayName} (${group.Type})` : 'Groups'}</h2>
				</div>
				<div className="col">
					<button className="btn btn-danger pull-right" hidden={group == null} onClick={() => setShowWarning(true)}>Delete User Group</button>
				</div>
			</div>
			<LoadingScreen Show={status === 'loading'} />
			<hr />

			<TabSelector CurrentTab={tab} SetTab={(t: Tab) => setTab(t)} Tabs={Tabs} />
			{tab === "info" ? <GroupInfo Group={group} SetRefreshTrigger={setRefreshTrigger} RefreshTrigger={refreshTrigger} /> : null}
			{tab === "users" ? (group == null ? null : <GroupUser Group={group} />) : null}
			{tab === "roles" ? (group != null ? <GroupPermission GroupID={group.ID} /> : null) : null}

			<Warning Message={'This will permanently delete the User Group. Users in this Group will not be deleted, but may lose their roles. Are you sure you want to continue?'} Title={'Delete ' + (group?.DisplayName ?? 'User Group')} Show={showWarning} CallBack={(c) => {
				setShowWarning(false);
				if (c) {
					new GenericController<ISecurityGroup>(`${homePath}api/SystemCenter/FullSecurityGroup`, "DisplayName").DBAction('DELETE', group).then(() => navigate(GetURL(SCUrl.UserGroups)));
				}
			}} />
		</div>
	)

}

export default UserGroup;
