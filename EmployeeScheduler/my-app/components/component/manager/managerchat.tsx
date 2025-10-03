
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { GetEmailsSentToEmployeeList } from "@/server/email"
import { FormEvent, useEffect, useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertTriangleIcon } from "lucide-react"
import { GetEmployeesListWithLocation, GetLocationsList } from "@/server/employees"
import { SendEmail, SetEmailAsRead } from "@/server/email"


export default function ManagerChat() {
	// Initalises all variables required with a setter
	const [availableEmployees, setSelectedAvailableEmployees] = useState<any>([]); // Employees that they can email
	const [emails, setEmails] = useState<any>([]); // Emails they have received
	const [selectedLocation, setSelectedLocation] = useState<any>(); // The location they have selected
	const [selectedEmployee, setSelectedEmployee] = useState<any>(); // The employee they have selected
	const [showErrorBox, setShowErrorBox] = useState(false); // If an error should be shown
	const [error, setError] = useState(""); // The error message to show
	const [subject, setSubject] = useState(""); // Subject of email
	const [content, setContent] = useState(""); // Content of email
	const [currentEmailId, setCurrentEmailId] = useState(); // Selects an email's ID to show the data for it later
	const [showEmail, setShowEmail] = useState(false); // If true, shows the emails data
	const [availableLocations, setAvailableLocations] = useState<any>([]); // Locations that they can choose employees from

	useEffect(() => {
		async function GetLocations() {
			var res = await GetLocationsList(); // Gets a list of locations using a GET request
			setAvailableLocations(res);
		}

		async function GetEmailsSentToEmployee() {
			var res = await GetEmailsSentToEmployeeList() // Gets a list of employees using a GET request
			setEmails(res)
		}

		GetEmailsSentToEmployee()
		GetLocations()
	}, [])

	async function SetSelectedLocation(label) {
		let locationData = availableLocations.find(location => {
			return location.label == label // Finds location based off its name (All names are unique)
		})
		let employeeData = await GetEmployeesListWithLocation(locationData.value) // Gets all employee data at that location
		setSelectedAvailableEmployees(employeeData)
		setSelectedLocation(locationData.value)

	}

	function SetSelectedEmployee(label) {
		let employeeData = availableEmployees.find(employee => {
			return employee.name == label // Gets employee based off name (All names are unique)
		})
		setSelectedEmployee(employeeData.employeeId)

	}

	async function SubmitSendEmail(event: FormEvent<HTMLFormElement>) {
		// Stops the page from refreshing when submitted
		event.preventDefault();
		// Validates all the data
		
		const formData = new FormData(event.currentTarget);
		const subject = formData.get("subject");
		const content = formData.get("content");
		if (selectedLocation == null || selectedEmployee == null || content == "" || subject == "") {
			setError("No fields should be empty.")
			setShowErrorBox(true)
			return
		}
		// Don't show error box as all validations were fine
		setError("")
		setShowErrorBox(false)

		// Send email using a POST request
		let emailSent = await SendEmail(subject, content, selectedEmployee)
		if (emailSent) {
			var emailData = await GetEmailsSentToEmployeeList()
			setEmails(emailData)
		}
	}

	async function SelectEmail(emailId, isRead, subject, content) {
		// If current email is selected, unselect all emails so that Send Email tab can be seen
		if (currentEmailId == emailId) {
			setContent("")
			setSubject("")
			setCurrentEmailId(undefined)
			setShowEmail(false)
			return
		}


		if (!isRead) {
			// Sends a POST request to set an email as read
			let setAsRead = await SetEmailAsRead(emailId)
			if (setAsRead) {
				var emailData = await GetEmailsSentToEmployeeList()
				setEmails(emailData)
			}
		}

		// Sets the subject, content, id and if it should show the email data
		setContent(content)
		setSubject(subject)
		setCurrentEmailId(emailId)
		setShowEmail(true)


	}

	return (

		<div className="flex-grow flex flex-row">
			<div className="flex-grow flex flex-col m-4 mt-6">
				<Card>
					<CardHeader>
						<CardTitle className="text-2xl text-center flex justify-center items-center">Inbox</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{emails.map((email) => { // Loops through all emails sent to manager
							return <div onClick={() => SelectEmail(email.emailId, email.isRead, email.emailSubject, email.emailContent)} key={email.emailSubject} className={`p-4 rounded-md mb-2 ${email.isRead == true ? 'bg-gray-200' : 'bg-red-200'}`} >
								<span>Subject: {email.emailSubject}</span>
								<span> From: {email.senderName}</span>
							</div>
						})}

					</CardContent>
				</Card>
			</div>
			<div className="flex-grow flex flex-col m-4">
				{!showEmail && <Card>
					<CardHeader>
						<CardTitle className="text-2xl text-center flex justify-center items-center">Send Email</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<form onSubmit={SubmitSendEmail}>
							<div className="flex flex-col bg-gray-200 p-4 rounded-md mb-2">
								<label className="mb-2" htmlFor="manager">
									Location:
								</label>
								<Select onValueChange={SetSelectedLocation} >
									<SelectTrigger className="w-full mb-5">
										<SelectValue>Locations</SelectValue>
									</SelectTrigger>
									<SelectContent>
										{availableLocations.map((location) => { // Loops through all locations manager can choose from
											return <SelectItem key={location.label} value={location.label}>{location.label}</SelectItem>
										})}
									</SelectContent>
								</Select>
							</div>
							<div className="flex flex-col bg-gray-200 p-4 rounded-md mb-2">
								<label className="mb-2" htmlFor="manager">
									Employees:
								</label>
								<Select onValueChange={SetSelectedEmployee} >
									<SelectTrigger className="w-full mb-5">
										<SelectValue>Employees</SelectValue>
									</SelectTrigger>
									<SelectContent>
										{availableEmployees.map((employee) => { // Loops through all employees manager can choose from
											return <SelectItem key={employee.employeeId} value={employee.name}>{employee.name}</SelectItem>
										})}
									</SelectContent>
								</Select>
							</div>
							<div className="flex flex-col bg-gray-200 p-4 rounded-md mb-4 ">
								<label className="mb-2" htmlFor="subject">
									Subject:
								</label>
								<input className="p-2 rounded-md" name="subject" id="subject" type="text" />
							</div>
							<div className="flex flex-col bg-gray-200 p-4 rounded-md">
								<label className="mb-2" htmlFor="reason">
									Content:
								</label>
								<input className="p-2 rounded-md" name="content" id="content" type="text" />
							</div>
							<Button type="submit" className="bg-indigo-600 hover:bg-indigo-500 transition-colors w-full mt-4">
								<PlaneIcon className="w-4 h-4 mr-2" />
								Send Email
							</Button>


							{showErrorBox && // Show if showErrorBox is true
								<div className="content-center items-center mt-5">
									<Alert id="incorrectAlert" variant="destructive" className="">
										<AlertTriangleIcon />
										<AlertTitle>Error</AlertTitle>
										<AlertDescription>{error}</AlertDescription>
									</Alert>
								</div>
							}
						</form>
					</CardContent>
				</Card>}


				{showEmail && <div className="flex-grow flex flex-col m-4">
					<Card>
						<CardHeader>
							<CardTitle className="text-2xl text-center flex justify-center items-center">Selected Email</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="flex flex-col bg-gray-200 p-4 rounded-md">
								<label className="mb-2" htmlFor="subject">
									Subject:
								</label>
								<div className="p-2 rounded-md" id="subject">
									{subject}
								</div>
							</div>
							<div className="flex flex-col bg-gray-200 p-4 rounded-md">
								<label className="mb-2" htmlFor="content">
									Content:
								</label>
								<div className="p-2 rounded-md" id="content">
									{content}
								</div>
							</div>
						</CardContent>
					</Card>
				</div>}
			</div>
		</div>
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
