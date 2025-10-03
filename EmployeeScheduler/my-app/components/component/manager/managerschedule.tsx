
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ManagerSelectLocation } from "@/components/component/manager/managerselectlocation"
import { GetRotaForLocation, SendAddEmployeeToDay, SendRegenerateRota, SendRemoveEmployeeFromDay } from "@/server/rota"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	DropdownMenuRadioItem,
	DropdownMenuRadioGroup
} from "@/components/ui/dropdown-menu"
import { useEffect, useState } from "react"
import useMainContext from "@/context/useMainContext"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertTriangleIcon } from "lucide-react"
import { GetRotaForMonth, GetDayOfWeekStartingMonday, dayNamesStartingMonday } from "@/lib/schedule"

const months = { // Months lookup table
	1: "January",
	2: "February",
	3: "March",
	4: "April",
	5: "May",
	6: "June",
	7: "July",
	8: "August",
	9: "September",
	10: "October",
	11: "November",
	12: "December",
}


const govLink = 'https://www.gov.uk/bank-holidays.json'; // Goverment link to fetch holiday data from

function GetBackgroundColour(isPreferred) { // Gets background colour when adding employee based on if the day is preferred for them
	if (isPreferred == undefined) {
		return ""
	}

	if (isPreferred == true) {
		return "bg-green-400 hover:bg-green-400 focus:bg-green-500"
	}

	return "bg-red-400 hover:bg-red-400 focus:bg-red-500"
}

function GetEmployeesAmountWorkingOnDay(rotaData, dateNo) { // Get the amount of employees workingg on a certain day

	if (rotaData != undefined) {
		let rotaDayData = rotaData.find((rotaDayData) => {
			return rotaDayData[0] == dateNo
		})
		if (rotaDayData == undefined) {
			return ""
		}
		return rotaDayData[1][0].length
	}
	return ""
}

function GetDataForManagementMenu(rotaData, rotaDay) { // Gets all data required for the management menu (Employees working, employees not working)
	let dateNo = rotaDay.dateNo
	let rotaDayData = rotaData.find((rotaDayData) => {
		return rotaDayData[0] == dateNo
	})
	if (rotaDayData == undefined) {
		return [rotaDay, [], []]
	}
	return [rotaDay, rotaDayData[1][0], rotaDayData[1][1]] // [1][0] is Employees working, [1][1] is employees not working
}


export default function ManagerSchedule() {
	// Main context is a global variable state used for storeId
	// Used because I used a component for setting the storeId so I didn't have mass duplicate code for the location selector
	const { storeId } = useMainContext();

	// Initalises all variables required with a setter
	const [selectedMonth, setSelectedMonth] = useState((new Date().getMonth() + 1).toString()) // The month they have selected (By default, the current month)
	const [rotaData, setRotaData] = useState<any>(); // The data for that month (How many employees are working etc)
	const [managementMenuOpen, setOpenManagementMenu] = useState<any>(); // Opens the management menu to add/remove employees from day
	const [managementMenuData, setManagementMenuData] = useState<any>(); // All data required for the management menu
	const [selectedRow, setSelectedRow] = useState<any>() // Selects an employee in the management menu
	const [showUngeneratedError, setShowUngeneratedError] = useState<any>(false) // Shows message if user clicks on an ungenerated day
	const [rota, setRota] = useState<any>(false) // The data of the boxes (Does date exist, is it a holiday)


	useEffect(() => { // Gets data from the UK Goverment for national holidays information
		fetch(govLink)
			.then(data => data.json())
			.then((data) => {
				setRota(GetRotaForMonth(selectedMonth, data))
			})
	}, [selectedMonth]) // Refreshes whenever selectedMonth is changed


	async function onChangeSelectedMonth(month) { // Changes the selected month
		setSelectedMonth(month)
		// GET request that gets the rota at location for that month
		const rotaData = await GetRotaForLocation(storeId, month); 
		setRotaData(rotaData);
	}

	function CloseManagementMenu() { // Closes the management menu
		setOpenManagementMenu(false)
		setManagementMenuData([])
	}

	function OpenManagementOfDayMenu(rd, rotaDay) { // Opens the management menu
		let data = GetDataForManagementMenu(rd, rotaDay)
		if (data != undefined) {
			if(data[1]?.length > 0) { // If employees on day then keep menu open
				setOpenManagementMenu(true)
				setManagementMenuData(data)
				return
			}
		}
		// No employees working that day so set it as ungenerated (Requires generate rota button to be clicked)
		setOpenManagementMenu(false)
		setManagementMenuData([])
	
	}

	function setSelectedEmployee(employee) { // Selects an employee to add to a day
		if (selectedRow == employee) { setSelectedRow(undefined); return }
		setSelectedRow(employee)
	}

	async function AddEmployeeToDay(day, month, year, employee, locationId) {
		// Sends a POST request to add an employee to a day
		let success = await SendAddEmployeeToDay(locationId, employee.employeeId, day, month, year)
		if (success) {
			// Opens management menu again with new data
			const rotaData = await GetRotaForLocation(storeId, selectedMonth);
			setRotaData(rotaData);
			var date = new Date(year, month, day)
			var dayOnDate = GetDayOfWeekStartingMonday(date)
			OpenManagementOfDayMenu(rotaData, { day: dayNamesStartingMonday[dayOnDate], date: date, dateNo: day })
		}

	}

	async function RegenerateRota() { // Regenerates rota data
		// Sends a POST request to generate new rota
		let success = await SendRegenerateRota(storeId, selectedMonth)
		if (success) {
			// If successful, sets new rota data
			const rotaData = await GetRotaForLocation(storeId, selectedMonth);
			setRotaData(rotaData);
		}
	}

	async function RemoveEmployeeFromDay(day, month, year, employeeId) {
		// Sends a POST request to remove an employee to a day
		let success = await SendRemoveEmployeeFromDay(employeeId, day, month+1, year)
		if (success) {
			// Opens management menu again with new data
			const rotaData = await GetRotaForLocation(storeId, selectedMonth);
			setRotaData(rotaData);
			var date = new Date(year, month, day)
			var dayOnDate = GetDayOfWeekStartingMonday(date)
			OpenManagementOfDayMenu(rotaData, { day: dayNamesStartingMonday[dayOnDate], date: date, dateNo: day })
		}

	}


	useEffect(() => {
		async function SetRotaData() {
			setRotaData(await GetRotaForLocation(storeId, selectedMonth))
		}
		SetRotaData()
	}, [storeId, managementMenuData]) // Gets rota data whenever storeId or managementMenuData changes

	const onTileClick = (canClick, rotaDay) => { // Checks if day can be clicked based on if the rota is generated or not
		if (canClick) {
			// Open management menu
			OpenManagementOfDayMenu(rotaData, rotaDay)
			setShowUngeneratedError(false)
		} else {
			// Show error saying rota has not been generated
			setShowUngeneratedError(true)
			setTimeout(() => {
				setShowUngeneratedError(false)
			}, 3000);
		}
	}

	return (
		<div className="flex-grow flex flex-col">
			<div className="flex justify-end mb-4" />
			<div className="flex flex-row justify-center items-start card-deck">
				<div className="flex-grow flex flex-col justify-center items-center">

					<Card className="w-full m-4">
						<CardHeader>
							<CardTitle className="text-2xl text-center flex justify-center items-center">
								Schedule

								<DropdownMenu>

									<DropdownMenuTrigger asChild>
										<Button className="bg-indigo-600 hover:bg-indigo-500 transition-colors ml-auto" style={{ color: "white" }}>
											<CalendarIcon className="w-4 h-4 mr-2" />
											Select Month: {months[selectedMonth]}
										</Button>
									</DropdownMenuTrigger>

									<DropdownMenuContent className="w-56">
										<DropdownMenuLabel>Month</DropdownMenuLabel>
										<DropdownMenuSeparator />
										<DropdownMenuRadioGroup value={selectedMonth} onValueChange={onChangeSelectedMonth} >
											{Object.entries(months).map(month => (<DropdownMenuRadioItem key={month[0]} value={month[0]}>{month[1]}</DropdownMenuRadioItem>))}
										</DropdownMenuRadioGroup>
									</DropdownMenuContent>
								</DropdownMenu>

								<div className="ml-4">
									<ManagerSelectLocation></ManagerSelectLocation>
								</div>
								<div className="ml-4">
									<Button onClick={RegenerateRota} className="bg-indigo-600 hover:bg-indigo-500 transition-colors ml-auto" style={{ color: "white" }}>
										<CalendarIcon className="w-4 h-4 mr-2" />
										Regenerate Rota
									</Button>
								</div>

							</CardTitle>
						</CardHeader>
						{showUngeneratedError &&
							<div className="content-center items-center">
								<Alert id="incorrectAlert" variant="destructive" className="w-1/2 mt-5 mb-5 ml-96">
									<AlertTriangleIcon />
									<AlertTitle>Error</AlertTitle>
									<AlertDescription>Rota has not yet been generated, and therefore can not be edited. </AlertDescription>
								</Alert>
							</div>
						}
						<CardContent>
							<div className="grid grid-cols-7 gap-4">
								<div className="bg-gray-200 p-4 rounded-md">Monday</div>
								<div className="bg-gray-200 p-4 rounded-md">Tuesday</div>
								<div className="bg-gray-200 p-4 rounded-md">Wednesday</div>
								<div className="bg-gray-200 p-4 rounded-md">Thursday</div>
								<div className="bg-gray-200 p-4 rounded-md">Friday</div>
								<div className="bg-gray-200 p-4 rounded-md">Saturday</div>
								<div className="bg-gray-200 p-4 rounded-md">Sunday</div>
							</div>
							{rota && rota.map((rotaWeek, rotaWeekIndex) => { // Loops through each week

								return <div key={selectedMonth + "_" + rotaWeekIndex.toString()} className="grid grid-cols-7 gap-4 mt-4">
									{rotaWeek.map((rotaDay, rotaDayIndex) => { // Loops through each day

										if (rotaDay == null) { // Day doesn't exist, red box
											return <div key={selectedMonth + "_" + rotaWeekIndex.toString() + "_" + rotaDayIndex.toString()} className="flex flex-col items-start bg-red-200 p-8 rounded-md relative">
												<div className="absolute inset-0 flex items-center justify-center" />
											</div>
										}
										const employeesWorkingOnDay = GetEmployeesAmountWorkingOnDay(rotaData, rotaDay.dateNo)
										const canClick = employeesWorkingOnDay != ""
										return <div key={selectedMonth + "_" + rotaDay.dateNo.toString()} onClick={() => onTileClick(canClick, rotaDay)} className={`flex flex-col items-start bg-gray-200 p-8 rounded-md relative ${canClick ? 'cursor-pointer' : ''}`}>
											{((rotaDay.dateNo - 1) % 7 == 0) && <span className="text-sm text-gray-500">Week of {months[rotaDay.date.getMonth() + 1]} {rotaDay.dateNo}</span>}
											{rotaDay.holidayTitle != "" && // Show this text if considerded a national holiday
												<span className="text-sm text-gray-500">{rotaDay.holidayTitle}
													<br></br>
													<span className="text-gray-500">More employees may be needed</span>
												</span>
											}
											<span className="text-lg font-bold absolute top-0 right-0 mr-2 mt-2">{rotaDay.dateNo}</span>
											{rotaData && <div className="text-lg font-bold w-full text-center right-0">{employeesWorkingOnDay}</div>}
										</div>
									})}

								</div>
							})}
						</CardContent>
					</Card>

				</div>


			</div>

			{managementMenuOpen && // Show if managementMenuOpen is set to true
				<div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
					<div className="bg-white w-96 p-6 rounded-md">
						<div>
							<h2 className="text-2xl mb-4 flex justify-between">
								<span>{managementMenuData[0].dateNo}/{managementMenuData[0].date.getMonth() + 1}/{managementMenuData[0].date.getFullYear()}</span>
								<XIcon className="cursor-pointer" onClick={CloseManagementMenu} />
							</h2>


						</div>
						{managementMenuData[1].map((data) => { // Loops through employees working on that day
							return <div key={data.employeeId} className="m-2">
								{data.name}
								<XIcon onClick={() => { RemoveEmployeeFromDay(managementMenuData[0].dateNo, managementMenuData[0].date.getMonth(), managementMenuData[0].date.getFullYear(), data.employeeId) }} className="items-center justify-center w-4 h-4 ml-2 float-right cursor-pointer" />
							</div>
						})}

						<Select onValueChange={setSelectedEmployee}>
							<SelectTrigger className="w-full mb-5">
								<SelectValue>Employees</SelectValue>
							</SelectTrigger>
							<SelectContent>
								{managementMenuData[2].map((data) => { // Loops through list of employees not working on that day but are available
									const backgroundColour = GetBackgroundColour(data.isPreferred) // Change their background colour based on if this day is preferred to them
									return <SelectItem className={backgroundColour} key={data.employeeId} value={data}>{data.name}</SelectItem>

								})}
							</SelectContent>
						</Select>
						<Button onClick={() => AddEmployeeToDay(managementMenuData[0].dateNo, managementMenuData[0].date.getMonth(), managementMenuData[0].date.getFullYear(), selectedRow, storeId)} className="bg-indigo-600 hover:bg-indigo-500 transition-colors justify-center">Add Employee</Button>
					</div>
				</div>


			}
		</div>
	)
}

// All Icons
function CalendarIcon(props) {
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
			<rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
			<line x1="16" x2="16" y1="2" y2="6" />
			<line x1="8" x2="8" y1="2" y2="6" />
			<line x1="3" x2="21" y1="10" y2="10" />
		</svg>
	)
}

function XIcon(props) {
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
			<path d="M18 6 6 18" />
			<path d="m6 6 12 12" />
		</svg>
	)
}