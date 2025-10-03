
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input"

import { AcceptHolidayRequest, GetCurrentHolidaysList, GetHolidaysRequestListManager } from "@/server/holidayrequests";
import useMainContext from "@/context/useMainContext";
import { ManagerSelectLocation } from "./managerselectlocation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangleIcon } from "lucide-react";

export function ManagerHolidayRequests() {
	// Main context is a global variable state used for storeId and storeName
	// Used because I used a component for setting the storeId and storeName so I didn't have mass duplicate code for the location selector
	const { storeId } = useMainContext();

	// Initalises all variables required with a setter
	const [requestedHolidays, setRequestedHolidays] = useState<any>([]); // Holidays requested by employees at location
	const [currentHolidays, setCurrentHolidays] = useState<any>([]); // Employees currently on holiday
	const [selectedRow, setSelectedRow] = useState<number>() // Selected holiday data
	const [showErrorBox, setShowErrorBox] = useState(false); // Shows error if true
	const [errorMessage, setErrorMessage] = useState(""); // Error message to be shown


	useEffect(() => {
		async function GetHolidayRequests() {
			var res = await GetHolidaysRequestListManager(storeId); // Gets all holiday requests at location
			setRequestedHolidays(res);
		}

		async function GetCurrentHolidays() {
			var res = await GetCurrentHolidaysList(storeId); // Gets all current holidays at location
			setCurrentHolidays(res);
		}

		GetCurrentHolidays();

		GetHolidayRequests();
	}, [storeId]) // Refreshes when storeId value is changed

	function highlightRow(rowToSelect) { // Selects holiday data
		setSelectedRow(rowToSelect)
	}

	async function AcceptHoliday(reqHolidayId, accepted) { // Accepts/decline holiday request based on accepted value
		const reason = (document.getElementById('reason') as HTMLInputElement).value
		if (!accepted && reason == "") { // If declined, reason can not be empty string
			setErrorMessage("You must provide a reason if you are denying the request.")
			setShowErrorBox(true)
			return
		}

		// Sends a POST request to accept/decline holiday based on accepted value
		let success = await AcceptHolidayRequest(reqHolidayId, accepted, reason)
		if (success) {
			var holidayData = await GetHolidaysRequestListManager(storeId);
			setRequestedHolidays(holidayData);
			setErrorMessage("")
			setShowErrorBox(false)
		}
		return false
	}

	return (
		<>
			<div className="flex-grow flex flex-row">
				<div className="flex-grow flex flex-col m-4">
					<ManagerSelectLocation></ManagerSelectLocation>
					<div className="flex-grow flex flex-row">
						<div className="flex-grow flex flex-col m-4 mr-64">
							<Card>
								<CardHeader>
									<CardTitle className="text-2xl text-center flex justify-center items-center">
										Pending Holiday Requests
									</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									{requestedHolidays.map((requestedHoliday, requestedHolidayIndex) => // Loops through all requestedHolidays at location
										<div onClick={() => highlightRow(requestedHolidayIndex)} key={requestedHolidayIndex} className={` bg-gray-200 p-4 rounded-md ${selectedRow == requestedHolidayIndex ? 'bg-blue-200' : ''}`}>
											<span>Request: {requestedHoliday.name} </span>
											<span>Date: {requestedHoliday.startDate} - {requestedHoliday.endDate}</span>
											{selectedRow == requestedHolidayIndex && // Shows accept/decline if row is selected
												<span className="flex justify-between mt-2">
													<Button onClick={() => AcceptHoliday(requestedHoliday.reqHolidayId, true)} className="bg-green-500 hover:bg-green-400 transition-colors mr-1">Accept</Button>
													<Button onClick={() => AcceptHoliday(requestedHoliday.reqHolidayId, false)} className="bg-red-500 hover:bg-red-400 transition-colors">Decline</Button>
													<Input id="reason" name="reason" className="w-full ml-5" placeholder="Reason" />

												</span>}
										</div>
									)}
								</CardContent>
								{showErrorBox &&
									<div className="content-center items-center mb-5 ml-5 mr-5">
										<Alert id="incorrectAlert" variant="destructive" className="">
											<AlertTriangleIcon />
											<AlertTitle>Error</AlertTitle>
											<AlertDescription>{errorMessage}</AlertDescription>
										</Alert>
									</div>
								}
							</Card>
						</div>
						<div className="flex-grow flex flex-col m-4">
							<Card>
								<CardHeader>
									<CardTitle className="text-2xl text-center flex justify-center items-center">
										Current Holidays
									</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">

									{currentHolidays.map((currentHoliday, currentHolidayIndex) => // Loops through all current holidays at location
										<div key={currentHolidayIndex} className="bg-gray-200 p-4 rounded-md">
											<span>Employee: {currentHoliday.name}</span>
											<span> Dates: {currentHoliday.startDate} - {currentHoliday.endDate}</span>
										</div>
									)}
								</CardContent>


							</Card>
						</div>
					</div>
				</div>
			</div>
		</>
	)
}