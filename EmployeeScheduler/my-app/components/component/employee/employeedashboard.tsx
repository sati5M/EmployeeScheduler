// Import all necessary utils
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { TableHead, TableRow, TableHeader, TableCell, TableBody, Table } from "@/components/ui/table"
import { GetDashboardDataEmployee } from "@/server/dashboard";
import { useEffect, useState } from "react";

export default function EmployeeDashboard() {
	// Initalise all variables required with a setter
	const [nextShift, setNextShift] = useState<any>([]) // Contains data about their next shift
	const [nextShifts, setNextShifts] = useState<any>([]) // Contains data about their next shifts
	const [shiftsWorked, setShiftsWorked] = useState<any>([]) // Contains a number with their shifts worked this month

	useEffect(() => {
		async function GetDashboardData() {
			// Checks if data for employee exists and gets it if it does through a GET request
			let [validData, dashboardData] = await GetDashboardDataEmployee()
			if (validData) {
				// If upcoming shifts exists
				if (dashboardData?.upcomingShifts?.length > 0) {
					setNextShift(dashboardData.upcomingShifts[0]) // Sets next shift as the nearest shift
					setNextShifts(dashboardData.upcomingShifts) // Sets next shifts as the three nearest shifts
				}
				setShiftsWorked(dashboardData?.workedShifts || 0) // Shifts worked this month or 0
			}
		}

		GetDashboardData()

	}, [])
	return (
		<div className="flex-grow flex flex-col">
			<div className="flex justify-end mb-4" />
			<div className="flex flex-row justify-center items-start card-deck">
				<Card className="w-1/4 m-4 h-full card-deck">
					<CardHeader>
						<CardTitle className="text-2xl text-center">Next Shift</CardTitle>
					</CardHeader>
					{nextShift && <CardContent className="space-y-4 text-center text-2xl">
						{nextShift.date}
						<br />
						{nextShift.times}
						<br />
						{nextShift.role}
					</CardContent>}
				</Card>
				<Card className="w-1/3 m-4 h-full">
					<CardHeader>
						<CardTitle className="text-2xl text-center">Next Shifts</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Date</TableHead>
									<TableHead>Shift Time</TableHead>
									<TableHead>Position</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{nextShifts && nextShifts.map((shift) => { // Loops through nextShifts and displays it in a table format
									return <TableRow key={shift.rotaId}>
										<TableCell>{shift.date}</TableCell>
										<TableCell>{shift.times}</TableCell>
										<TableCell>Chef</TableCell>
									</TableRow>
								})}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
				<Card className="w-1/3 m-4 h-full">
					<CardHeader>
						<CardTitle className="text-2xl text-center">Shifts worked this month</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<p className="text-center text-6xl">{shiftsWorked}</p>
					</CardContent>
				</Card>
			</div>
		</div>
	)

}