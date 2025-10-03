
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MultiSelect } from "react-multi-select-component";
import { FormEvent, useEffect, useState } from "react"
import { GetEmployeesList, GetLocationsList } from "@/server/employees"
import { SendAddLocation, SendDeleteLocation } from "@/server/locations";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangleIcon } from "lucide-react";


// Used to override strings in Dropdown library that I used
var selectManangerOverride = { "selectSomeItems": "Select Manager(s)" }
var selectEmployeesOverride = { "selectSomeItems": "Select Employee(s)" }

export default function ManagerLocations() {
	// Initalises all variables required with a setter
	const [selectedManagers, setSelectedManagers] = useState([]); // Employees that are selected to be a manager at this location
	const [employeesList, setEmployeesList] = useState<any>([]); // List of available employees to choose for employee/manager
	const [selectedEmployees, setSelectedEmployees] = useState([]); // Employees that are selected to be an employee at this location
	const [locationsList, setLocationsList] = useState<any>([]); // List of existing locations
	const [selectedRow, setSelectedRow] = useState<number>() // Selects data of existing location when pressed
	const [showConfirmBox, setShowConfirmBox] = useState(false) // Shows a confirmation box when deleting location
	const [showErrorBox, setShowErrorBox] = useState(false) // Shows an error message if true
	const [errorMessage, setErrorMessage] = useState<any>("") // Error message that will be shown

	// Initalises all input box variables with setters
	const [locationName, setLocationName] = useState<any>("") // Name of location
	const [locationAddress, setLocationAddress] = useState<any>("") // Address of location
	const [locationNumber, setLocationNumber] = useState<any>("") // Number of location

	useEffect(() => {

		async function GetEmployees() {
			var res = await GetEmployeesList(); // Gets list of all employees with a GET request
			setEmployeesList(res);
		}

		async function GetLocations() { // Gets list of current locations with a GET request
			var res = await GetLocationsList();
			setLocationsList(res);
		}
		GetEmployees()
		GetLocations()

	}, []);

	async function AddLocation(event: FormEvent<HTMLFormElement>) {
		event.preventDefault(); // Prevents page from refreshing

		// Sends a POST request to add location
		let [success, errorMessage] = await SendAddLocation(locationName, locationAddress, locationNumber, selectedEmployees, selectedManagers)
		if (success) {
			// If successful, send GET request to get all locations to get new one
			var locationData = await GetLocationsList();
			setLocationsList(locationData);
			// Set all data back to default
			setSelectedManagers([])
			setSelectedEmployees([])
			setLocationNumber("")
			setLocationAddress("")
			setLocationName("")	
			setErrorMessage(undefined)
			setShowErrorBox(false)

		} else {
			// Show error as to why location could not be added.
			setErrorMessage(errorMessage)
			setShowErrorBox(true)
		}
	}

	async function DeleteLocation() {
		// Send POST request to delete location
		let success = await SendDeleteLocation(selectedRow)
		if (success) {
			// Get new list of locations after deleting
			var locationData = await GetLocationsList();
			setLocationsList(locationData);
			// Set all data back to default
			setSelectedManagers([])
			setSelectedEmployees([])
			setLocationNumber("")
			setLocationAddress("")
			setLocationName("")
			setErrorMessage(undefined)
			setShowErrorBox(false)

		}
		setShowConfirmBox(false)
		setSelectedRow(undefined)
	}

	function highlightRow(locationId) { // Selects a location id
		if (selectedRow == locationId) { setSelectedRow(undefined); return }
		setSelectedRow(locationId)
	}

	function activateShowConfirmBox(bool) { // Shows confirm delete box
		setShowConfirmBox(bool) 
	}

	return (
		<div className="flex-grow flex flex-col">
			<div className="flex justify-between mb-4" />
			<div className="flex-grow flex flex-col p-6">
				<Card>
					<CardHeader>
						<CardTitle className="text-2xl text-center font-bold text-4xl">Locations</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4 flex justify-between">
						<div
							className="border border-gray-200 py-4 px-6 max-w-md mx-auto space-y-4 my-4 overflow-auto"
							style={{
								float: "left",
								minWidth: '15%'
							}}
						>
							<ul>
								{locationsList.map(location => // Loops through locations

									<li onClick={() => highlightRow(location.value)} key={location.value} className={selectedRow == location.value ? 'py-2 border border-gray-300 rounded-md p-2 mb-4 bg-red-200' : 'py-2 border border-gray-300 rounded-md p-2 mb-4'}>
										<h2 className="text-lg font-bold">{location.label}</h2>
									</li>
								)}
							</ul>
							{selectedRow != undefined && // Shows delete location button if a row is seleted
								<Button onClick={() => activateShowConfirmBox(true)} className="w-full bg-red-600 hover:bg-red-500 transition-colors mt-auto">
									<TrashIcon className="w-4 h-4 mr-2" />
									Delete Location
								</Button>
							}

							{showConfirmBox &&
								<div className="fixed w-full h-full top-0 left-0 flex items-center justify-center bg-black bg-opacity-50">
									<div className="bg-white rounded-lg w-1/2">
										<div className="flex flex-col items-start p-4">
											<div className="flex items-center w-full">
												<div className="text-gray-900 font-medium text-lg">Confirm Deletion</div>
											</div>
											<div className="flex justify-between w-full mt-4">
												<Button onClick={DeleteLocation} className="bg-red-600 hover:bg-red-500 transition-colors px-6 py-2 text-white font-semibold rounded-lg">
													<TrashIcon className="w-4 h-4 mr-2" />
													Confirm Delete
												</Button>
												<Button onClick={() => activateShowConfirmBox(false)} className="bg-gray-300 hover:bg-gray-200 transition-colors px-6 py-2 text-black font-semibold rounded-lg">
													<CrossIcon className="w-4 h-4 mr-2" />
													Cancel
												</Button>
											</div>
										</div>
									</div>
								</div>
							}
						</div>
						<div className="border border-gray-200 py-4 px-6 max-w-md mx-auto space-y-4 my-20 mr-32">
							<form onSubmit={AddLocation}>
								<Input name="name" className="w-full mb-4" placeholder="Location name" value={locationName} onChange={name => setLocationName(name.target.value)}/>
								<Input name="address" className="w-full mb-4" placeholder="Location address" value={locationAddress} onChange={name => setLocationAddress(name.target.value)}/>
								<Input name="number" className="w-full mb-4" placeholder="Location number (+44)" value={locationNumber} onChange={name => setLocationNumber(name.target.value)} />
								<MultiSelect // Dropdown to select managers
									className={showConfirmBox ? 'opacity-0' : 'mb-4'}
									overrideStrings={selectManangerOverride} // Shows select manager text in the dropdown
									options={employeesList} // All employees as an option
									value={selectedManagers} // Currently selected managers
									onChange={setSelectedManagers} // Sets selected managers
									labelledBy="Select4"
								/>
								<MultiSelect // Dropdown to select employees
									className={showConfirmBox ? 'opacity-0 mb-4' : ''}
									overrideStrings={selectEmployeesOverride} // Shows select employees text in the dropdown
									options={employeesList} // All employees as an option
									value={selectedEmployees} // Sets selected employees
									onChange={setSelectedEmployees} // Sets selected employees
									labelledBy="Select3"
								/>
								<Button className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors mt-4">
									<PlusIcon className="w-4 h-4 mr-2" />
									Add Location
								</Button>
							</form>

							
							{showErrorBox && // Shows error message if is true
								<Alert id="incorrectAlert" variant="destructive">
									<AlertTriangleIcon />
									<AlertTitle>Error</AlertTitle>
									<AlertDescription>{errorMessage}</AlertDescription>
								</Alert>
							}
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	)
}


function CrossIcon(props) {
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
			<path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z" />
		</svg>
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


function PlusIcon(props) {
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
			<path d="M5 12h14" />
			<path d="M12 5v14" />
		</svg>
	)
}
