
import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { useEffect, useState } from "react"
import { GetPreferredDaysList, SendSetPreferredDay } from "@/server/preferreddays"


// Days table used as a lookup
const days: any[] = [
	"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
];

export default function EmployeePreferredDays() {
	// Initalise variable required with a setter
	const [preferredDays, setPreferredDays] = useState<any>({}); // User's preferred days

	useEffect(() => {
		async function GetPreferredDays() {
			var res = await GetPreferredDaysList(); // Gets current preferred days
			setPreferredDays(res);
		}

		GetPreferredDays();
	}, [])

	async function SetPreferredDay(dayName) { // Sets a day as preferred
		let success = await SendSetPreferredDay(dayName) // Sends a POST request
		if (success) {
			var preferredDaysData = await GetPreferredDaysList(); // Gets the new and updated preferred days
			setPreferredDays(preferredDaysData);
		}
	}

	return (

		<div className="flex-grow flex flex-col">
			<div className="flex flex-row justify-center items-start card-deck">
				<div className="flex-grow flex flex-col justify-center items-center">
					<Card className="w-full m-4">
						<CardHeader>
							<CardTitle className="text-2xl text-center flex justify-center items-center">
								Preferred Days
							</CardTitle>
						</CardHeader>
						<CardContent className="flex justify-center">

							<div className="grid grid-cols-1 gap-4">
								{Object.values(preferredDays).map(function (key, index) { // Loops through all preferred days
									return <div className="flex items-center space-x-2" key={index} >
										<Checkbox checked={key as boolean} onClick={() => SetPreferredDay(days[index])} />
										<Label>{days[index]}</Label>
									</div>
								})}
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	)
}

