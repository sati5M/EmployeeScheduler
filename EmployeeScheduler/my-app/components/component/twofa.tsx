import { CardTitle, CardDescription, CardHeader, CardContent, CardFooter, Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { AlertTitle, AlertDescription, Alert } from "@/components/ui/alert"
import { FormEvent } from "react"
import { AttemptTwoFALogin } from "@/server/password"


import React, { useState } from 'react';

import { useRouter } from 'next/navigation'

export default function TwoFA() {
	// Initalises router
	const router = useRouter()
	// Initalises variables with setters
	const [errorMessage, setErrorMessage] = useState<any>() // Error message to show

	async function SubmitOTPForm(event: FormEvent<HTMLFormElement>) {
		event.preventDefault(); // Prevents page refersh
		// Gets data from form
		const formData = new FormData(event.currentTarget);
		const code = formData.get("code");
		const email = formData.get("email");

		// Validates all data
		if (email == "") {
			setErrorMessage("Email can not be blank")
			return
		}

		if (code == "") {
			setErrorMessage("OTP code can not be blank")
			return
		}

		var [correctCode, errorMessage] = await AttemptTwoFALogin(email, code)
		if (!correctCode) {
			setErrorMessage(errorMessage)
			return
		}
		// If OTP code is correct, send to login page which will send them to the right dashboard
		router.push("/")
		return false
	}


	return (
		<div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
			<Card>
				<CardHeader>
					<CardTitle className="text-2xl">Two Factor Authentication</CardTitle>
					<CardDescription>A code has been sent to your email.</CardDescription>
				</CardHeader>

				<form onSubmit={SubmitOTPForm}>
					<CardContent className="space-y-2">
						<div className="space-y-2">
							<Label htmlFor="username">OTP</Label>
							<Input name="email" id="email" placeholder="Email" />
							<Input name="code" id="code" placeholder="OTP Code" />
						</div>


						{errorMessage &&
							<Alert id="incorrectAlert" variant="destructive">
								<AlertTriangleIcon />
								<AlertTitle>Error</AlertTitle>
								<AlertDescription>{errorMessage}</AlertDescription>
							</Alert>
						}

					</CardContent>
					<CardFooter className="flex justify-between items-center">

						<Button type="submit" className="w-52 bg-indigo-600 hover:bg-indigo-500 transition-colors item-center">Submit code</Button>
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
