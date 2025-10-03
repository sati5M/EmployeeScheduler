import { client } from "./axios";

export async function GetPreferredDaysList() {
	// Send a GET request to get employee preferred days
	return client.get("/getpreferreddays/", {

	})
		.then(function (res) {
			return res.data
		})
		.catch(function () {
			return []
		});
}


export async function SendSetPreferredDay(dayName) {
	// Send a POST request to set a day as preferred/not preferred
	return client.post(
		"/setpreferredday/",
		{
			dayName: dayName
		}
	).then(function() {
		return true
	}).catch(function() {
		return false
	})
}