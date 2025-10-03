import { client } from "./axios"

export async function GetResetPasswordCodeSent(email) {
	// Send a POST request to have a reset password code sent to their email
	return client.post(
		"/getresetcode/",
		{
			email: email
		}
	).then(function () {
		return true
	}).catch(function () {
		return false
	})
}


export async function AttemptResetPassword(email, otp, newPassword) {
	// Send a POST request to attempt resetting their password
	return client.post(
		"/attemptresetpassword/",
		{
			email: email,
			otp: otp,
			password: newPassword,
		}
	).then(function () {
		return [true, ""]
	}).catch(function (res) {
		return [false, res.response.data]
	})
}

export async function AttemptTwoFALogin(email, code) {
	// Send a POST request to attempt 2FA login
	return client.post(
		"/attempt2falogin/",
		{
			email: email,
			code: code,
		}
	).then(function () {
		return [true, ""]
	}).catch(function (res) {
		return [false, res.response.data]
	})
}

export async function SendSetPassword(password) {
	// Send a POST request to set password
	return client.post(
		"/setpassword/",
		{
			password: password
		}
	).then(function (res) {
		return [true, res.data.isManager, ""]

	}).catch(function (res) {
		return [false, [], res.response.data]
	})
}


