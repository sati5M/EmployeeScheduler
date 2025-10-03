import { client } from '@/server/axios'

export async function GetManagersList() {
	// Send a GET request to get list of managers
	return client.get("/getmanagers/", {
	})
		.then(function (res) {
			return res.data
		})
		.catch(function () {
			return []
		});
}


export async function SendAddLocation(name, address, number, selectedEmployees, selectedManagers) {
	// Send a POST request to create a location
	return client.post(
		"/addlocation/",
		{
			locationName: name,
			locationAddress: address,
			locationNumber: number,
			locationEmployees: selectedEmployees,
			locationManagers: selectedManagers,
		}
	).then(async function () {
		return [true, ""]
	}).catch(function (res) {
		return [false, res?.response?.data]
	})
}

export async function SendDeleteLocation(locationId) {
	// Send a POST request to delete a location
	return client.post(
		"/removelocation/",
		{
			locationId: locationId
		}
	).then(async function () {
		return true
	}).catch(function () {
		return false
	})
}