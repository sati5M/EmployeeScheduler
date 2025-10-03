

import { client } from '@/server/axios'

export async function GetDashboardDataManager(storeId) {
	// Send a GET request to backend to get dashboard data for location
	const url = "/getdashboarddatamanager/?locationid=" + storeId
	return client.get(url, {
	})
		.then(function (res) {
			return [true, res.data]
		})
		.catch(function (error) {
			return [false, error]
		});
}


export async function GetDashboardDataEmployee() {
	// Send a GET request to backend to get dashboard data for employee
	return client.get("/getdashboarddata/", {
	})
		.then(function (res) {
			return [true, res.data]
		})
		.catch(function (error) {
			return [false, error]
		});
}

