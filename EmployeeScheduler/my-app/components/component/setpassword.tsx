import { CardTitle, CardDescription, CardHeader, CardContent, CardFooter, Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

import { Button } from "@/components/ui/button"
import { AlertTitle, AlertDescription, Alert } from "@/components/ui/alert"
import { FormEvent } from "react"


import React, { useState } from 'react';

import { useRouter } from 'next/navigation'
import { SendSetPassword } from "@/server/password"

export default function SetPassword() {
	// Initalises router
	const router = useRouter()

	// Initalises variables that are required with a setter
	const [showErrorBox, setShowErrorBox] = useState(false)  // If error should be shown
	const [errorMessage, setErrorMessage] = useState<any>("") // Error message to show


	async function SubmitSetPassword(event: FormEvent<HTMLFormElement>) {
		event.preventDefault(); // Stops page from refreshing

		// Gets data from form
		const formData = new FormData(event.currentTarget);
		const password = formData.get("password");
		const confirmPassword = formData.get("confirmpassword");
		// If passwords don't match, show error
		if (password != confirmPassword) {
			setErrorMessage("Passwords did not match. Try again.")
			setShowErrorBox(true)
			return
		}

		// Sets password with a POST request
		let [success, isManager, errorMessage] = await SendSetPassword(password)
		if (success) {
			if (isManager) {
				router.push("/managerdashboard")
			} else {
				router.push("/dashboard")
			}
			return
		} 
		// Shows error if there was an issue
		setErrorMessage(errorMessage)
		setShowErrorBox(true)

		return false

	}


	return (
		<div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
			<Card>
				<CardHeader>
					<CardTitle className="text-2xl">Set password</CardTitle>
					<CardDescription>Enter a new password.</CardDescription>
				</CardHeader>

				<form onSubmit={SubmitSetPassword}>
					<CardContent className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="username">Password</Label>
							<Input name="password" id="password" placeholder="Password" type="password" />
						</div>
						<div className="space-y-2">
							<Label htmlFor="password">Confirm Password</Label>
							<Input name="confirmpassword" id="confirmpassword" type="password" placeholder="Confirm password" autoComplete="off" />
						</div>


						{showErrorBox &&
							<Alert id="incorrectAlert" variant="destructive">
								<AlertTriangleIcon />
								<AlertTitle>Error</AlertTitle>
								<AlertDescription>{errorMessage}</AlertDescription>
							</Alert>
						}

					</CardContent>
					<CardFooter className="flex justify-between items-center">

						<Button type="submit" className="w-52 bg-indigo-600 hover:bg-indigo-500 transition-colors item-center">Set password</Button>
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
