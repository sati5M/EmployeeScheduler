
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { useEffect, useState } from "react";
import { GetSettingsList, ToggleSetting } from "@/server/settings";
import { Checkbox } from "@/components/ui/checkbox"

export default function EmployeeSettings() {
	// Initalises required variables with setter
	const [stayLoggedIn, setStayLoggedIn] = useState<any>({}); // Stay logged in is enabled
	const [twoFA, setTwoFA] = useState<any>({}); // 2FA in is enabled

	useEffect(() => {
		async function GetSettings() { // Sends a GET request to get user settings
			var res = await GetSettingsList();
			// Sets the settings based off backend
			setStayLoggedIn(res.stayloggedin)
			setTwoFA(res["2fa"])
		}

		GetSettings();
	}, [])

	async function SetSetting(setting) { // Sets a users setting
		 // Sends a POST request to get user settings
		await ToggleSetting(setting)
		// Sends a GET request to get updated user settings
		var res = await GetSettingsList();
		setStayLoggedIn(res.stayloggedin)
		setTwoFA(res["2fa"])
	}

	return (
		<div className="min-h-screen grow flex flex-col bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 ">
			<Card>
				<CardHeader>
					<CardTitle className="text-2xl text-center flex justify-center items-center">Settings</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4 text-center">
					<div className="flex items-center justify-center">
						<label className="mr-2" htmlFor="2fa">
							2FA:
						</label>
						<Checkbox checked={twoFA} onClick={() => SetSetting("2fa")} />
					</div>
					<div className="flex items-center justify-center">
						<label className="mr-2" htmlFor="stay-logged-in">
							Stay logged in:
						</label>
						<Checkbox checked={stayLoggedIn} onClick={() => SetSetting("stayloggedin")} />

					</div>
				</CardContent>
			</Card>
		</div>
	)
}