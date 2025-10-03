
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { GetRotaForEmployee } from "@/server/rota"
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
import { GetBoxColour, GetRotaForMonth } from "@/lib/schedule"

const months = { // Used as a lookup table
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


const govLink = 'https://www.gov.uk/bank-holidays.json'; 

function GetDataForDay(rotaData, dateNo) {
	if (rotaData != undefined) {
		let rotaDayData = rotaData.find((rotaDayData) => { // Finds where date numbers match
			return rotaDayData[0] == dateNo 
		})
		if (rotaDayData == undefined) {
			return "" // If date entry not found, return ""
		}
		
		rotaDayData[1].inFuture = (rotaDayData[1].inFuture == true && 1) || 0 // Is date in future or not
		return [rotaDayData[1].locationName, rotaDayData[1].time, rotaDayData[1].inFuture] // Returns the location of where they are working, the times, and if it's in the future
	}
	return ""
}


export default function EmployeeSchedule() {
	// Initalise all variables required with a setter 
	const [selectedMonth, setSelectedMonth] = useState((new Date().getMonth() + 1).toString()) // The month selected
	const [rotaData, setRotaData] = useState<any>(); // The data for the employee of that month (Is working, where they are working, the times)
	const [rota, setRota] = useState<any>(false) // The data of the boxes (Does date exist, is it a holiday)


	useEffect(() => { // Gets data from the UK Goverment for national holidays information
		fetch(govLink)
			.then(data => data.json())
			.then((data) => {
				setRota(GetRotaForMonth(selectedMonth, data))
			})
	}, [selectedMonth])


	async function onChangeSelectedMonth(month) { // Changes their selected month
		// Only changes if the month selected is different
		if (month != selectedMonth) {
			setSelectedMonth(month)
		}
	}

	useEffect(() => {
		async function SetRotaData() { // Gets the rota data for the employee for that month
			setRotaData(await GetRotaForEmployee(selectedMonth))
		}
		SetRotaData()
	}, [selectedMonth]) // Refreshs whenever the month changes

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



							</CardTitle>
						</CardHeader>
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

										// Gets data for the day
										let [locationName, time, inFuture] = GetDataForDay(rotaData, rotaDay.dateNo)

										// Sets variable used to determine what is shown in the box and the style of the box
										const isWorking = locationName != undefined
										const boxColour = GetBoxColour(isWorking, inFuture)
										return <div key={selectedMonth + "_" + rotaDay.dateNo.toString()} className={`flex flex-col items-start p-8 rounded-md relative ${boxColour}`}>
											{rotaDay.holidayTitle != "" && <span className="text-sm text-gray-500">{rotaDay.holidayTitle}</span>}
											{((rotaDay.dateNo - 1) % 7 == 0) && <span className="text-sm text-gray-500">Week of {months[rotaDay.date.getMonth() + 1]} {rotaDay.dateNo}</span>}
											<span className="text-lg font-bold absolute top-0 right-0 mr-2 mt-2">{rotaDay.dateNo}</span>
											{locationName && <div className="text-lg font-bold w-full text-center right-0">{locationName}</div>}
											{time && <div className="text-lg font-bold w-full text-center right-0">{time} </div>}

										</div>
									})}

								</div>
							})}
						</CardContent>
					</Card>

				</div>


			</div>

		</div>
	)
}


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