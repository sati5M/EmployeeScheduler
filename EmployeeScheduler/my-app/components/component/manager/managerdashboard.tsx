
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TableHead, TableRow, TableHeader, TableCell, TableBody, Table } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import useMainContext from "@/context/useMainContext";
import { useEffect, useState } from "react";
import { GetDashboardDataManager } from "@/server/dashboard";
import { ManagerSelectLocation } from "./managerselectlocation";

export default function ManagerDashboard() {
	// Main context is a global variable state used for storeId
	// Used because I used a component for setting the storeId so I didn't have mass duplicate code for the location selector
	const { storeId } = useMainContext();
	// Initalise all variables required with setters
	const [currentHolidays, setCurrentHolidays] = useState<any>([]) // Employees currently on holiday
	const [holidayRequests, setHolidayRequests] = useState<any>([]) // All holiday requests that are pending
	const [employeesWorking, setEmployeesWorking] = useState<any>([]) // All employees that are working today


	useEffect(() => {
		async function GetDashboardData() { // Gets the dashbaord data through a GET request
			const [validData, dashboardData] = await GetDashboardDataManager(storeId)
			// If data is valid
			if (validData) {
				// Used optional chaining (?.). Will return the data if it exists or undefined
				setEmployeesWorking(dashboardData?.employeesWorkingToday?.[0])
				setHolidayRequests(dashboardData?.holidayRequests)
				setCurrentHolidays(dashboardData?.currentHolidays)
			}


		}
		GetDashboardData()

	}, [storeId]) // Refreshes whenever storeId changes
	return (

		<div className="flex-grow flex flex-col">
			<ManagerSelectLocation></ManagerSelectLocation>
			<div className="flex-grow flex flex-row justify-center items-start">
				<Card className="w-1/3 m-4">
					<CardHeader>
						<CardTitle className="text-2xl">Employees On Holiday</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Employee Name</TableHead>
									<TableHead>Return date</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>

								{currentHolidays && currentHolidays.map((holidayData) => { // Loops through currentHolidays if it isn't undefined
									return <TableRow key={holidayData.holidayId}><TableCell>{holidayData.name}</TableCell>
										<TableCell>{holidayData.endDate}</TableCell>
									</TableRow>
								})}

							</TableBody>
						</Table>
					</CardContent>
				</Card>
				<Card className="w-1/3 m-4">
					<CardHeader>
						<CardTitle className="text-2xl">Employees Working Today</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Employee Name</TableHead>
									<TableHead>Working Time</TableHead>
									<TableHead>Role</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{employeesWorking && Object.entries<any>(employeesWorking).map((employee) => { // Loops through employeesWorking if it isn't undefined

									return <TableRow key={employee[1].employeeId}>
										<TableCell>{employee[1].name}</TableCell>
										<TableCell>{employee[1].times}</TableCell>
										<TableCell>Chef</TableCell>
									</TableRow>
								})}

							</TableBody>
						</Table>
					</CardContent>
				</Card>
				<Card className="w-1/3 m-4">
					<CardHeader>
						<CardTitle className="text-2xl">Pending Holiday Requests</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Employee Name</TableHead>
									<TableHead>Dates Requested Away</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{holidayRequests && holidayRequests.map((holidayData) => { // Loops through holidayRequests if it isn't undefined
									return <TableRow key={holidayData.reqHolidayId}><TableCell>{holidayData.name}</TableCell>
										<TableCell>{holidayData.startDate} to {holidayData.endDate}</TableCell>
									</TableRow>
								})}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
				<Card className="w-1/3 m-4">
					<CardHeader>
						<CardTitle className="text-2xl">Submit Money made today</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex items-center space-x-2">
							<span className="text-lg font-bold">£</span>
							<Input placeholder="Enter amount" type="text" />
						</div>
						<Button className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors" type="submit">
							Submit
						</Button>
					</CardContent>
				</Card>
			</div>
		</div>
	)
}
