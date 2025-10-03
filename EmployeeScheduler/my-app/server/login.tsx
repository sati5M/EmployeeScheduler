
import { client } from '@/server/axios'

export async function AttemptLogin(email, password) {
	// Send a POST request to attempt login

	return client.post(
		"/login/",
		{
			email: email,
			password: password
		}
	).then(function (res) {
		return [true, res.data.isManager, res.data.setPassword, res.data.twoFA, res.data.name]
	}).catch(function () {
		return [false, false, false, false]
	})
}

export async function Logout() {
	// Send a POST request to attempt logout
	return client.post('/logout/', {
	})
		.then(function (response) {
			if (response?.status == 200) {
				return true
			}
		}).catch(function () {
			return true
		})
}