
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FormEvent, useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertTriangleIcon } from "lucide-react"
import { GetHolidayRequestsList, SendDeleteHolidayRequest, SendRequestHoliday } from "@/server/holidayrequests"

function ValidateHTMLData(startDate, endDate) { // Ensures dates are not empty (Other checks are done on backend)

	if (startDate != "" && endDate != "") {
		return true
	}
	return false
}

export default function EmployeeRequestHoliday() {
	// Initalise all variables required with a setter
	const [reason, setReason] = useState(""); // The reason for holiday
	const [showOtherBox, setShowOtherBox] = useState(false); // If reason is other, it'll show a text box to input a reason
	const [error, setError] = useState<any>(""); // The error message to show
	const [showErrorBox, setShowErrorBox] = useState(false); // If error message should be shown
	const [requestedHolidays, setRequestedHolidays] = useState<any>([]); // Current holiday requests sent by you.

	async function SubmitHolidayRequest(event: FormEvent<HTMLFormElement>) { // Submits holiday request
		event.preventDefault(); // Prevents page from refreshing
		
		// Gets all data from the form and validates it
		const formData = new FormData(event.currentTarget);
		let startDate = formData.get("startdate")
		let endDate = formData.get("enddate")
		let reasonData = formData.get("reason") || reason
		if (!ValidateHTMLData(startDate, endDate)) {
			setError("You didn't provide the start or end date")
			setShowErrorBox(true)
			return
		}

		// Don't show error as all data looks good
		setError("")
		setShowErrorBox(false)
		// Send a POST request to request a holiday
		let [success, errorMessage] = await SendRequestHoliday(startDate, endDate, reasonData)
		// If successful, get all holidays requested by employee
		if (success) {
			var holidayData = await GetHolidayRequestsList();
			setRequestedHolidays(holidayData);
		} else {
			// Show error message on why their request failed
			setError(errorMessage)
			setShowErrorBox(true)
		}

		return false

	}

	async function DeleteRequest(reqHolidayId) { // Deletes a request that the user had previously created
		// Sets the error message to not show
		setError("")
		setShowErrorBox(false)

		// Send a POST request to delete the holiday request.
		let [success, errorMessage] = await SendDeleteHolidayRequest(reqHolidayId)
		if (success) {
			// Gets list of holidays after deleting one of them
			var holidayData = await GetHolidayRequestsList();
			setRequestedHolidays(holidayData);
		} else {
			// Show reason why request failed
			setError(errorMessage)
			setShowErrorBox(true)
		}
		return false

	}


	useEffect(() => {
		async function GetHolidayRequests() { // Gets holiday requests on rerendering of the page
			var res = await GetHolidayRequestsList();
			setRequestedHolidays(res);
		}

		GetHolidayRequests();
	}, [])

	function SetSelectedReason(selectedReason) {
		// Shows the other box if the reaon they selected is other.
		if (selectedReason == "other") {
			setShowOtherBox(true)
		} else {
			setShowOtherBox(false)
		}
		setReason(selectedReason) // Used later when sending the email
	}



	return (

		<div className="flex-grow flex flex-row mt-4">
			<div className="flex-grow flex flex-col m-4">
				<Card>
					<CardHeader>
						<CardTitle className="text-2xl text-center flex justify-center items-center">
							Current Requests
						</CardTitle>
					</CardHeader>


					<CardContent className="space-y-4">

						{requestedHolidays.map((requestedHoliday, requestedHolidayIndex) => // Loops through their current requested holidays and displays them
							<div key={requestedHolidayIndex} className="flex flex-row justify-between items-center bg-gray-200 p-4 rounded-md">
								<span>Start Date: {requestedHoliday.startDate}</span>
								<span>End Date: {requestedHoliday.endDate}</span>
								<span>Reason: {requestedHoliday.reason}</span>
								<Button onClick={() => DeleteRequest(requestedHoliday.reqHolidayId)} className="bg-red-600 hover:bg-red-500 transition-colors">
									<TrashIcon className="w-4 h-4 mr-2" />
									Delete Request
								</Button>
							</div>
						)}

					</CardContent>
				</Card>
			</div>
			<div className="flex-grow flex flex-col m-4">
				<Card>
					<CardHeader>
						<CardTitle className="text-2xl text-center flex justify-center items-center">Create Request</CardTitle>
					</CardHeader>
					<form onSubmit={SubmitHolidayRequest}>

						<CardContent className="space-y-4">

							<div className="flex flex-col bg-gray-200 p-4 rounded-md">
								<label className="mb-2" htmlFor="startdate">
									Start Date:
								</label>
								<input name="startdate" className="p-2 rounded-md" id="startdate" type="date" />
							</div>
							<div className="flex flex-col bg-gray-200 p-4 rounded-md">
								<label className="mb-2" htmlFor="enddate">
									End Date:
								</label>
								<input name="enddate" className="p-2 rounded-md" id="enddate" type="date" />
							</div>
							<div className="flex flex-col bg-gray-200 p-4 rounded-md">
								<label className="mb-2" htmlFor="reason">
									Reason:
								</label>

								<Select onValueChange={SetSelectedReason}>
									<SelectTrigger className="w-full mb-5">
										<SelectValue>Reason</SelectValue>
									</SelectTrigger>
									<SelectContent>
										<SelectItem value={"personal"}>Personal</SelectItem>
										<SelectItem value={"holiday"}>Holiday</SelectItem>
										<SelectItem value={"sick"}>Sick</SelectItem>
										<SelectItem value={"other"}>Other</SelectItem>
									</SelectContent>
								</Select>

							</div>


							{showOtherBox && // Shows the reason box if reason is set to other
							<div className="flex flex-col bg-gray-200 p-4 rounded-md">
								<Input name="reason" className="w-full mb-4" placeholder="Reason" />
							</div>}

							{showErrorBox && // Shows the error box if it's true
								<div className="content-center items-center">
									<Alert id="incorrectAlert" variant="destructive" className="">
										<AlertTriangleIcon />
										<AlertTitle>Error</AlertTitle>
										<AlertDescription>{error}</AlertDescription>
									</Alert>
								</div>
							}



							<Button type="submit" className="bg-indigo-600 hover:bg-indigo-500 transition-colors w-full mt-4">
								<PlaneIcon className="w-4 h-4 mr-2" />
								Submit Request
							</Button>
						</CardContent>
					</form>
				</Card>
			</div>
		</div>
	)
}

function TrashIcon(props) {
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
			<path d="M3 6h18" />
			<path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
			<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
		</svg>
	)
}


function PlaneIcon(props) {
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
			<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
		</svg>
	)
}
