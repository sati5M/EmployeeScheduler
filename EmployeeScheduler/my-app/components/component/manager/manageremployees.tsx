
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TableHead, TableRow, TableHeader, TableCell, TableBody, Table } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { GetLocationsList, GetEmployeesListWithLocation, SendAddEmployee, SendRemoveEmployee } from "@/server/employees"
import { ManagerSelectLocation } from "@/components/component/manager/managerselectlocation"
import { FormEvent, useEffect, useState } from "react"
import { MultiSelect } from "react-multi-select-component"
import { AlertTitle, AlertDescription, Alert } from "@/components/ui/alert"
import useMainContext from "@/context/useMainContext"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"


const skills = [ // All the skills
	{ label: "Kebab", value: "kebab" },
	{ label: "Pizza", value: "pizza" },
	{ label: "Sauce", value: "sauce" },
];


export default function ManagerEmployees() {
	// Main context is a global variable state used for storeId and storeName
	// Used because I used a component for setting the storeId and storeName so I didn't have mass duplicate code for the location selector
	const { storeId, storeName } = useMainContext();

	// Initalise all variables
	
	const [selectedSkills, setSelectedSkills] = useState([]); // The skills selected in the dropdown
	const [selectedLocations, setSelectedLocations] = useState([]); // The locations selected in the dropdown
	const [availableLocations, setAvailableLocations] = useState([]); // The locations available for selection in the dropdown
	const [showError, setShowError] = useState(false); // Shows error message if true
	const [errorMessage, setErrorMessage] = useState(""); // Error message that is shown
	const [employeesList, setEmployeesList] = useState<any>([]); // List of employees at location
	const [selectedRow, setSelectedRow] = useState<any>() // Selected row of employee 
	const [showConfirmBox, setShowConfirmBox] = useState(false) // Shows a confirm box when deleting employee


	const [name, setName] = useState<string>(""); // Value of name input box
	const [address, setAddress] = useState<string>(""); // Value of address input box
	const [number, setNumber] = useState<string>(""); // Value of number input box
	const [email, setEmail] = useState<string>(""); // Value of email input box
	const [dob, setDob] = useState<any>(""); // Value of DOB input box
	const [isManager, setIsManager] = useState<any>(false); // Value of Is Manager checkbox
	const [editingEmployee, setEditingEmployee] = useState(false) // Is editing an employee

	function ValidateAddEmployee(): any { // Checks all data and if it any value is empty, it returns false

		var failedValidation = false
		var failedValidationMessage = ""
		if (selectedLocations.length == 0) { // Checks if selectedLocation's length is 0
			failedValidationMessage = "Select location(s) for the employee"
			failedValidation = true
		}

		if (selectedSkills.length == 0) {  // Checks if selectedSkills's length is 0
			failedValidationMessage = "Select skill(s) for the employee"
			failedValidation = true
		}

		if (name == "") { // Checks if name is an empty string
			failedValidationMessage = "Name can not be left empty"
			failedValidation = true
			return false
		}

		if (address == "") { // Checks if address is an empty string
			failedValidationMessage = "Address can not be left empty"
			failedValidation = true
		}

		if (number == "") { // Checks if number is an empty string
			failedValidationMessage = "Number can not be left empty"
			failedValidation = true
		}

		if (email == "") { // Checks if email is an empty string
			failedValidationMessage = "Email can not be left empty"
			failedValidation = true
		}

		if (dob == "") { //  Checks if dob is an empty string
			failedValidationMessage = "Date of birth can not be left empty"
			failedValidation = true
		}

		if (failedValidation) { // If failed validation, show an error message that is set above
			setErrorMessage(failedValidationMessage)
			setShowError(true)
			return false
		}
		return true // Validation was all good
	}

	async function AddEmployee(event: FormEvent<HTMLFormElement>) {
		event.preventDefault(); // Stops page from refreshing
		const validated = ValidateAddEmployee() // Checks if validation is all good
		if (validated) {
			// Sends a POST request to add employee
			let [employeeAdded, errorMessage] = await SendAddEmployee(name, dob, email, address, number, selectedLocations, selectedSkills, editingEmployee, selectedRow?.employeeId || 0, isManager)
			
			if (employeeAdded) {
				// Gets list of employees again to show new employee using GET request
				var empList = await GetEmployeesListWithLocation(storeId);
				setEmployeesList(empList);
				// Sets error to false
				setShowError(false)
				setErrorMessage("")
				highlightRow(selectedRow)
				return true

			} else {
				// Shows error because POST request failed
				setShowError(true)
				setErrorMessage(errorMessage)
			}
			return false
		}

	}

	function setEditData(employee) { // Selects an employee to be edited
		if (employee != undefined) { // If employee data exists
			setSelectedLocations(employee.locations)
			setSelectedSkills(employee.skills)
			setName(employee.name)
			setEmail(employee.email)
			setNumber(employee.phoneNumber)
			setAddress(employee.address)
			setDob(employee.dob)
			setEditingEmployee(true)
			setIsManager(employee.isManager)
			return
		}
		// Used to unselect employee after editing
		setSelectedLocations([])
		setSelectedSkills([])
		setName("")
		setEmail("")
		setNumber("")
		setAddress("")
		setDob("")
		setIsManager(false)
		setEditingEmployee(false)



	}

	function highlightRow(employee) { // Selects an employee's row for editing
		if (selectedRow == employee) {
			setEditData(undefined);
			setSelectedRow(undefined);
			return
		}
		setSelectedRow(employee)
		setEditData(employee)

	}


	useEffect(() => { // Gets all locations using GET request
		async function GetLocations() {
			var res = await GetLocationsList();
			setAvailableLocations(res);
		}

		GetLocations();
	}, [])

	useEffect(() => {


		async function GetEmployeesAtLocations(storeId) { // Gets list of employees using GET request
			var res = await GetEmployeesListWithLocation(storeId);
			setEmployeesList(res);
		}

		GetEmployeesAtLocations(storeId);

	}, [storeId]); // Refreshes on storeId change

	async function removeEmployee() {
		// Sends POST request to remove employee
		let success = await SendRemoveEmployee(selectedRow.employeeId)
		if (success) {
			var empList = await GetEmployeesListWithLocation(storeId); // Gets new employee list using GET request
			setEmployeesList(empList);
			setEditData(undefined) // Sets edit data as undefined
			
		}
		// Selected row and confirm box is set to false/undefined as employee is no longer being edited
		setShowConfirmBox(false)
		setSelectedRow(undefined)
	}

	function activateShowConfirmBox(bool) { 
		// Shows confirmation when deleting employee
		setShowConfirmBox(bool)
	}


	return (

		<div className="flex-grow flex flex-col ">
			<ManagerSelectLocation></ManagerSelectLocation>
			<div className="flex-grow flex flex-col p-6">
				<Card>
					<CardHeader>
						<CardTitle className="text-2xl ml-20">Employees at {storeName}</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4 flex justify-between">
						<div className="ml-20 border border-gray-200 py-5 px-6 max-w-md mx-auto space-y-4 my-6">

							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Name</TableHead>
										<TableHead>Role</TableHead>
										<TableHead>Location</TableHead>
										<TableHead>Contact Number</TableHead>
									</TableRow>
								</TableHeader>

								<TableBody>
									{employeesList.map((employee) => // Loops through all employees at location
										<TableRow key={employee.employeeId} onClick={() => highlightRow(employee)} className={selectedRow && selectedRow.employeeId == employee.employeeId ? 'bg-red-200' : ''}>
											<TableCell>{employee.name}</TableCell>
											<TableCell>{employee.isManager == 1 ? 'Manager' : 'Employee'}</TableCell>
											<TableCell>{storeName}</TableCell>
											<TableCell>{employee.phoneNumber}</TableCell>
										</TableRow>
									)}




								</TableBody>

							</Table>
							{selectedRow != undefined && // Show delete employee if employee is selected
								<div className="flex justify-end">
									<Button onClick={() => activateShowConfirmBox(true)} className="mx-auto " variant="destructive">
										Delete Employee
									</Button>
								</div>
							}

							{showConfirmBox &&
								<div className="fixed w-full h-full top-0 left-0 flex items-center justify-center bg-black bg-opacity-50">
									<div className="bg-white rounded-lg w-1/2">
										<div className="flex flex-col items-start p-4">
											<div className="flex items-center w-full">
												<div className="text-gray-900 font-medium text-lg">Confirm Deletion</div>
											</div>
											<div className="flex justify-between w-full mt-4">
												<Button onClick={removeEmployee} className="bg-red-600 hover:bg-red-500 transition-colors px-6 py-2 text-white font-semibold rounded-lg">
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


						<form onSubmit={AddEmployee}>
							<div className="mr-20 border border-gray-200 py-4 px-6 max-w-md mx-auto space-y-4">
								<Input id="name" name="name" className="w-full mb-4" placeholder="Name" value={name} onChange={name => setName(name.target.value)} />
								<Input id="address" name="address" className="w-full mb-4" placeholder="Address" value={address} onChange={address => setAddress(address.target.value)} />
								<Input id="number" name="number" className="w-full mb-4" placeholder="Number (+44)" value={number} onChange={number => setNumber(number.target.value)} />
								<Input id="email" name="email" className="w-full mb-4" placeholder="Email" value={email} onChange={email => setEmail(email.target.value)} />
								<Input type="date" id="dob" name="dob" className="w-full mb-4" placeholder="Date of Birth" value={dob} onChange={dob => setDob(dob.target.value)} />
								<MultiSelect
									className={showConfirmBox ? 'opacity-0' : ''}
									options={skills}
									value={selectedSkills}
									onChange={setSelectedSkills}
									labelledBy="Select"
								/>
								<MultiSelect
									className={showConfirmBox ? 'opacity-0' : ''}
									options={availableLocations}
									value={selectedLocations}
									onChange={setSelectedLocations}
									labelledBy="Select2"
								/>

								{editingEmployee && // If editing employee, show set manager option
									<div className="flex items-center space-x-2 ml-16">
										<Checkbox checked={isManager} onClick={() => setIsManager(!isManager)} />
										<Label>Is Manager</Label>
									</div>
								}

								<Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors mt-4">
									<PlusIcon className="w-4 h-4 mr-2" />
									{!editingEmployee && "Add Employee"}
									{editingEmployee && "Edit Employee"}
								</Button>

								<div className="w-100 text-center">Password is default for new users</div>
								{showError && // Shows error if showError is true
									<Alert id="incorrectAlert" variant="destructive" className="mb-5">
										<AlertTriangleIcon />
										<AlertTitle>Error</AlertTitle>
										<AlertDescription>{errorMessage}</AlertDescription>
									</Alert>
								}


							</div>
						</form>
					</CardContent>
				</Card>
			</div>
		</div>
	)
}

// All icons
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
