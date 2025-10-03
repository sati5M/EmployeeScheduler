

import { client } from '@/server/axios'


export async function GetSettingsList() {
	// Send a GET request to get current employee settings
	return client.get("/getsettings/", {

	})
		.then(function (res) {
			return res.data
		})
		.catch(function () {
			return []
		});
}

export async function ToggleSetting(setting) {
	// Send a POST request to toggle a setting
	return client.post("/togglesettings/",
		{
			setting: setting,
		})
		.then(function () {
			return true
		})
		.catch(function () {
			return false
		});
}

