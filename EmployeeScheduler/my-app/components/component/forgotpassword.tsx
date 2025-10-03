import { CardTitle, CardDescription, CardHeader, CardContent, CardFooter, Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { AlertTitle, AlertDescription, Alert } from "@/components/ui/alert"
import { FormEvent } from "react"
import { AttemptResetPassword, GetResetPasswordCodeSent } from "@/server/password"


import React, { useState } from 'react';

import { useRouter } from 'next/navigation'

export default function ResetPassword() {
	// Initalises router
	const router = useRouter()
	
	// Initalises all variables required with a setter
	const [errorMessage, setErrorMessage] = useState<any>() // Error message to show
	const [showSentEmail, setShowSentEmail] = useState(false) // Show message that email has been sent with code

	async function SubmitOTPForm(event: FormEvent<HTMLFormElement>) {
		event.preventDefault(); // Stops page from refreshing
		const formData = new FormData(event.currentTarget);
		const email = formData.get("email"); // Gets the email from form data

		if (email == "") { // Checks if email is blank
			setErrorMessage("Email can not be blank")
		}

		if (!showSentEmail) { // Sends a code to email if it hasn't already been sent
			// Sends a POST request to get backend to send email to user
			var codeSent = await GetResetPasswordCodeSent(email)
			if (!codeSent) {
				setShowSentEmail(false)
				setErrorMessage("Email could not be found in the system.")
				return
			}

			setErrorMessage(undefined)
			setShowSentEmail(true)
			return
		}
		// Code must be sent by this point
		const otp = formData.get("otp");
		const newPassword = formData.get("newpassword");
		// Sends a POST request to see if code sent by user matches one on backend
		var [resetPassword, errorMsg] = await AttemptResetPassword(email, otp, newPassword)
		if (resetPassword) {
			// Resets password and takes them to login page
			router.push("/")
		} else {
			// Code submitted was incorrect
			setErrorMessage(errorMsg)
		}
		return false
	}


	return (
		<div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
			<Card>
				<CardHeader>
					<CardTitle className="text-2xl">Reset password</CardTitle>
					<CardDescription>Enter your email</CardDescription>
				</CardHeader>

				<form onSubmit={SubmitOTPForm}>
					<CardContent className="space-y-2">
						<div className="space-y-2">
							<Label htmlFor="username">Email</Label>
							<Input name="email" id="email" placeholder="Email" />
							{showSentEmail && <Label htmlFor="username">Code was sent to email.</Label>}
							{showSentEmail && <Input name="otp" id="otp" placeholder="OTP Code" />}
							{showSentEmail && <Input name="newpassword" id="newpassword" placeholder="New password" type="password" />}
						</div>


						{errorMessage && // Shows error message if errorMessage is not undefined
							<Alert id="incorrectAlert" variant="destructive">
								<AlertTriangleIcon />
								<AlertTitle>Error</AlertTitle>
								<AlertDescription>{errorMessage}</AlertDescription>
							</Alert>
						}

					</CardContent>
					<CardFooter className="flex justify-between items-center">

						{!showSentEmail && <Button type="submit" className="w-52 bg-indigo-600 hover:bg-indigo-500 transition-colors item-center">Get reset password code</Button>}
						{showSentEmail && <Button type="submit" className="w-52 bg-indigo-600 hover:bg-indigo-500 transition-colors item-center">Reset password</Button>}
					</CardFooter>
				</form>
			</Card>
		</div>
	)
}

function AlertTriangleIcon(props) {
	return (
		<svg
			{...props}
			xmlns="http://www.w3.org/2000/svg"
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
			<path d="M12 9v4" />
			<path d="M12 17h.01" />
		</svg>
	)
}
