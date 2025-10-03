import { client } from '@/server/axios'

export async function GetRotaForEmployee(month) {
	// Send a GET request to get the rota for an employee for that month
	return client.get("/getrotaforemployee/", {
		params: {
			month: month
		}
	})
		.then(function (res) {
			return res.data
		})
		.catch(function () {
			return []
		});
}

export async function GetRotaForLocation(locationId, month) {
	// Send a GET request to get the rota for a location for that month
	return client.get("/getrotaforlocation/", {
		params: {
			locationId: locationId,
			month: month
		}
	})
		.then(function (res) {
			return res.data
		})
		.catch(function () {
			return []
		});
}


export async function SendRemoveEmployeeFromDay(employeeId, day, month, year) {
	// Send a POST request to remove employee from certain date
	return client.post(
		"/removeemployeefromday/",
		{
			employeeId: employeeId,
			day: day,
			month: month,
			year: year,
		}
	).then(function () {
		return true
	}).catch(function () {
		return false
	})
}

export async function SendRegenerateRota(storeId, selectedMonth) {
	// Send a POST request to regenerate the rota
	return client.post(
		"/regeneraterota/",
		{
			locationId: storeId,
			month: selectedMonth
		}
	).then(function () {
		return true
	}).catch(function () {
		return false
	})
}

export async function SendAddEmployeeToDay(locationId, employeeId, day, month, year) {
	// Send a POST request to set employee as working on certain date
	return client.post(
		"/addemployeetoday/",
		{
			locationId: locationId,
			employeeId: employeeId,
			day: day,
			month: month + 1,
			year: year,
		}
	).then(function () {
		return true
	}).catch(function () {
		return false
	})

}
