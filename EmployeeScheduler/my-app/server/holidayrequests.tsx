import { client } from "./axios";

export async function GetHolidayRequestsList() {
	// Send a GET request to get all holiday requests sent by user
	return client.get("getholidayrequests/", {
	})
		.then(function (res) {
			return res.data
		})
		.catch(function () {
			return []
		});
}


export async function GetHolidaysRequestListManager(storeId) {
	// Send a GET request to get all holiday requests sent by all employees at store
	const url = "getholidayrequestsmanager/?locationId=" + storeId
	return client.get(url, {
	})
		.then(function (res) {
			return res.data
		})
		.catch(function () {
			return []
		});
}

export async function GetCurrentHolidaysList(storeId) {
	// Send a GET request to get current holidays at location
	const url = "getcurrentholidays/?locationId=" + storeId
	return client.get(url, {
	})
		.then(function (res) {
			return res.data
		})
		.catch(function () {
			return []
		});
}
export async function AcceptHolidayRequest(reqHolidayId, accepted, reason) {
	// Send a POST request to accept/decline a holiday request
	return client.post(
		"/acceptholidayrequest/",
		{
			reqHolidayId: reqHolidayId,
			accepted: accepted,
			reason: reason
		}
	).then(async function () {
		return true
	}).catch(function () {
		return false
	})
}

export async function SendRequestHoliday(startDate, endDate, reasonData) {
	// Send a POST request to submit a holiday request
	return client.post(
		"/requestholiday/",
		{
			startDate: startDate,
			endDate: endDate,
			reason: reasonData
		}
	).then(async function () {
		return [true, ""]
	}).catch(function (res) {
		return [false, res.response.data]
	})
}

export async function SendDeleteHolidayRequest(reqHolidayId) {
	// Send a POST request to delete a holiday request
	return client.post(
		"/deleteholidayrequest/",
		{
			reqHolidayId: reqHolidayId
		}
	).then(async function () {
		return [true, ""]
	}).catch(function (res) {
		return [false, res.response.data]
	})
}