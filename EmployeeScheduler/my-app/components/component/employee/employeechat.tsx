// Import all necessary utils
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { GetManagersList } from "@/server/locations"
import { GetEmailsSentToEmployeeList } from "@/server/email"
import { FormEvent, useEffect, useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertTriangleIcon } from "lucide-react"
import { SendEmail, SetEmailAsRead } from "@/server/email"


export default function EmployeeChat() {
	// Initalise all variables required with a setter
	const [managersList, setManagersList] = useState<any>([]);  // List of managers
	const [emails, setEmails] = useState<any>([]); // Emails sent to employee
	const [selectedManager, setSelectedManager] = useState<any>(); // Manager to send email to
	const [subject, setSubject] = useState(""); // Subject of email
	const [content, setContent] = useState(""); // Content of email
	const [showErrorBox, setShowErrorBox] = useState(false); // If error message should be shown
	const [error, setError] = useState(""); // Error message to show
	const [showEmail, setShowEmail] = useState(false); // Show the email (if employee clicks it)
	const [currentEmailId, setCurrentEmailId] = useState(); // Email selected data

	useEffect(() => {
		// Gets all Managers
		async function GetManagers() {
			var res = await GetManagersList()
			setManagersList(res)
		}

		// Gets all emails sent to employee
		async function GetEmailsSentToEmployee() {
			var res = await GetEmailsSentToEmployeeList()
			setEmails(res)
		}

		GetEmailsSentToEmployee()
		GetManagers()
	}, [])

	function SetSelectedManager(manager) {
		// Finds manager data based off their name (Names are unique. It has to be name for the dropdown to function properly)
		let managerData = managersList.find(managers => {
			return managers.name == manager
		})

		setSelectedManager(managerData.employeeId)

	}

	async function SubmitSendEmail(event: FormEvent<HTMLFormElement>) {
		event.preventDefault(); // Prevents page from refreshing

		// Gets all data submitted by user
		const formData = new FormData(event.currentTarget);
		const subject = formData.get("subject");
		const content = formData.get("content");
		
		// Checks to ensure that no fields are empty
		if (selectedManager == null || content == "" || subject == "") {
			setError("No fields should be empty.")
			setShowErrorBox(true)
			return
		}
		// Closes the error box as all fields are correct
		setError("")
		setShowErrorBox(false)


		// Sends a POST request to the backend to send the email
		let emailSent = await SendEmail(subject, content, selectedManager)
		if (emailSent) {
			var emailData = await GetEmailsSentToEmployeeList()
			setEmails(emailData)
		}

	}

	async function SelectEmail(emailId, isRead, subject, content) {
		if (currentEmailId == emailId) { // Unselects email so you can see the send email tab again
			setContent("")
			setSubject("")
			setCurrentEmailId(undefined)
			setShowEmail(false)
			return
		}

		if (!isRead) { // Sets the email as read by sending a POST request to backend
			let setAsRead = await SetEmailAsRead(emailId)
			if (setAsRead) {
				var emailData = await GetEmailsSentToEmployeeList()
				setEmails(emailData)
			}
		}
		// Show the content of the email instead of the "Send email" tab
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
						{emails.map((email) => {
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
									Manager:
								</label>
								<Select onValueChange={SetSelectedManager} >
									<SelectTrigger className="w-full mb-5">
										<SelectValue>Managers</SelectValue>
									</SelectTrigger>
									<SelectContent>
										{managersList.map((manager) => { // Loops through the Manager list 
											return <SelectItem key={manager.employeeId} value={manager.name}>{manager.name}</SelectItem>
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


							{showErrorBox && // Shows error box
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

// Icons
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
