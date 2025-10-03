import { CardTitle, CardDescription, CardHeader, CardContent, CardFooter, Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { AlertTitle, AlertDescription, Alert } from "@/components/ui/alert"
import { FormEvent } from "react"
import { AttemptLogin } from "@/server/login"


import React, { useState, useEffect } from 'react';

import { useRouter } from 'next/navigation'
import useMainContext from "@/context/useMainContext"


export default function Login() {
	// Initalises router
	const router = useRouter()
	// Main context is a global variable state used for storeId
	// Used because I used a component for setting the storeId so I didn't have mass duplicate code for the location selector
	const {setName} = useMainContext();
	// Initalises all variables required with a setter
	const [failedLoggedIn, setFailedLoggedIn] = useState(false) // True if details were invalid

	// Sends user to the page based on if they are manager, 2fa is enabled or if they are yet to set password
	function SendUserToPage(setPassword, twoFA, isManager) {
		if (setPassword) {
			router.push('/setpassword') // Sends them to set their password
			return
		}

		if (twoFA) {
			router.push('/twofa') // Starts 2FA process
			return
		}

		if (isManager) {
			router.push('/managerdashboard') // Sends to manager dashboard
		} else {
			router.push('/dashboard') // Sends to employee dashboard
		}
	}

	async function submitLoginForm(event: FormEvent<HTMLFormElement>) {
		event.preventDefault(); // Prevents page from refreshing
		
		// Gets all data from form
		const formData = new FormData(event.currentTarget);
		const email = formData.get("email");
		const password = formData.get("password");
		// Sends POST request to check if login was valid
		const [loggedIn, isManager, setPassword, twoFA, name] = await AttemptLogin(email, password);
		if (loggedIn) {
			// Sets their name
			setName(name)
			// Sends user to page
			SendUserToPage(setPassword, twoFA, isManager)
			// Don't show error message
			setFailedLoggedIn(false)
		} else {
			// Failed log in
			setFailedLoggedIn(true)
		}
		return false
	}

	useEffect(() => {
		async function IsLoggedIn() {
			const [loggedIn, isManager, setPassword, twoFA, name] = await AttemptLogin(undefined, undefined)

			if (loggedIn) {
				// Sets their name
				setName(name)
				// Sends user to page
				SendUserToPage(setPassword, twoFA, isManager)
				// Don't show error message
				setFailedLoggedIn(false)
			}
		}
		IsLoggedIn() // Checks if they are logged in when they first open page (For Stay Logged In Feature)
	}, [])


	return (
		<div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
			<Card>
				<CardHeader>
					<CardTitle className="text-2xl">Login</CardTitle>
					<CardDescription>Enter your credentials to access your account.</CardDescription>
				</CardHeader>

				<form onSubmit={submitLoginForm}>
					<CardContent className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="username">Email</Label>
							<Input name="email" id="email" placeholder="Email" type="text" />
						</div>
						<div className="space-y-2">
							<Label htmlFor="password">Password</Label>
							<Input name="password" id="password" type="password" placeholder="Password" autoComplete="on" />
						</div>


						{failedLoggedIn && // Show if failedLoggedIn is true 
							<Alert id="incorrectAlert" variant="destructive">
								<AlertTriangleIcon />
								<AlertTitle>Error</AlertTitle>
								<AlertDescription>Incorrect username or password. Please try again.</AlertDescription>
							</Alert>
						}

					</CardContent>
					<CardFooter className="flex justify-between items-center">
						<Link className="text-indigo-600 hover:text-indigo-500" href="/forgotpassword">
							Forgot Password?
						</Link>
						<Button type="submit" className="w-32 bg-indigo-600 hover:bg-indigo-500 transition-colors">Login</Button>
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
