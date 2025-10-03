

import { client } from '@/server/axios'

export async function GetLocationsList() {
	// Send a GET request to get all locations
	return client.get("/getlocations/", {
	})
		.then(function (res) {
			return res.data
		})
		.catch(function () {
			return []
		});
}



export async function GetEmployeesListWithLocation(storeId) {
	// Send a GET request to get employees at certain location
	const url = "getemployeeswithlocation/?locationid=" + storeId
	return client.get(url, {
	})
		.then(function (res) {
			return res.data
		})
		.catch(function () {
			return []
		});
}

export async function SendAddEmployee(name, date, email, address, number, selectedLocations, selectedSkills, editingEmployee, employeeId, isManager) {
	// Send a POST request to add or edit an employee
	return client.post(
		"/addoreditemployee/",
		{
			firstName: name,
			dob: date,
			email: email,
			address: address,
			phoneNumber: number,
			locations: selectedLocations,
			skills: selectedSkills,
			isEditing: editingEmployee,
			employeeId: employeeId,
			isManager: isManager,
		}
	).then(async function () {
		return [true, ""]
	}).catch(function (res) {
		return [false, res?.response?.data]
	})
}

export async function SendRemoveEmployee(employeeId) {
	// Send a POST request to delete an employee
	return client.post(
		"/removeemployee/",
		{
			employeeId: employeeId
		}
	).then(async function () {
		return true
	}).catch(function () {
		return false
	})
}

export async function GetEmployeesList() {
	// Send a GET request to get all employees
	return client.get("/getemployees/", {

	})
		.then(function (res) {
			return res.data
		})
		.catch(function () {
			return []
		});
}