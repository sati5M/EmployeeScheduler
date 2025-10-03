

import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useRouter } from 'next/navigation'
import { Logout } from "@/server/login"
import React from 'react';

export default function ManagerNavbar() {
	const router = useRouter()  // Router initalisation

	function NavigateNavbar(path) {
		router.push(path) // Sends user to path using Next Router
	}

	function StartLogout() { // Logs the user out.
		router.push("/")
		Logout()
	}

	return (
		
		<div className="w-64 flex-shrink-0 flex flex-col bg-white p-4">
			<Card>
				<CardHeader>
					{/* Sends them to dashboard */}
					<button><CardTitle onClick={() => NavigateNavbar("/managerdashboard")} className="text-2xl" data-path="/managerdashboard" >Manager Dashboard</CardTitle></button>
				</CardHeader>
				<CardContent className="space-y-4">
					{/* Sends them to employees */}
					<Button onClick={() => NavigateNavbar("/manageremployees")} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors" data-path="/manageremployees">
						<GroupIcon className="w-4 h-4 mr-2" />
						Employees
					</Button>
					{/* Sends them to locations */}
					<Button onClick={() => NavigateNavbar("/managerlocations")} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors" data-path="/managerlocations">
						<MapPinIcon className="w-4 h-4 mr-2" />
						Locations
					</Button>
					{/* Sends them to manager schedule */}
					<Button onClick={() => NavigateNavbar("/managerschedule")} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors" data-path="/managerschedule">
						<CalendarIcon className="w-4 h-4 mr-2" />
						Schedule
					</Button>
					{/* Sends them to manager holiday requests */}
					<Button onClick={() => NavigateNavbar("/managerholidayrequests")} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors" data-path="/managerholidayrequests">
						<CalendarCheckIcon className="w-4 h-4 mr-2" />
						Holiday Requests
					</Button>
					{/* Sends them to manager chat/emails */}
					<Button onClick={() => NavigateNavbar("/managerchat")} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors" data-path="/inbox">
						<MailboxIcon className="w-4 h-4 mr-2" />
						Inbox
					</Button>
					{/* Sends them to manager's settings */}
					<Button onClick={() => NavigateNavbar("/managersettings")} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors" data-path="/settings">
						<GaugeIcon className="w-4 h-4 mr-2" />
						Settings
					</Button>
					{/* Starts logging out process */}
					<Button onClick={StartLogout} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors">
						<DoorOpenIcon className="w-4 h-4 mr-2" />
						Logout
					</Button>
				</CardContent>
			</Card>
		</div>
	)


}

function GroupIcon(props) {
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
			<path d="M3 7V5c0-1.1.9-2 2-2h2" />
			<path d="M17 3h2c1.1 0 2 .9 2 2v2" />
			<path d="M21 17v2c0 1.1-.9 2-2 2h-2" />
			<path d="M7 21H5c-1.1 0-2-.9-2-2v-2" />
			<rect width="7" height="5" x="7" y="7" rx="1" />
			<rect width="7" height="5" x="10" y="12" rx="1" />
		</svg>
	)
}


function MapPinIcon(props) {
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
			<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
			<circle cx="12" cy="10" r="3" />
		</svg>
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


function CalendarCheckIcon(props) {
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
			<path d="m9 16 2 2 4-4" />
		</svg>
	)
}


function MailboxIcon(props) {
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
			<path d="M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.2 0 4 1.8 4 4v8Z" />
			<polyline points="15,9 18,9 18,11" />
			<path d="M6.5 5C9 5 11 7 11 9.5V17a2 2 0 0 1-2 2v0" />
			<line x1="6" x2="7" y1="10" y2="10" />
		</svg>
	)
}


function GaugeIcon(props) {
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
			<path d="m12 14 4-4" />
			<path d="M3.34 19a10 10 0 1 1 17.32 0" />
		</svg>
	)
}


function DoorOpenIcon(props) {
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
			<path d="M13 4h3a2 2 0 0 1 2 2v14" />
			<path d="M2 20h3" />
			<path d="M13 20h9" />
			<path d="M10 12v.01" />
			<path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z" />
		</svg>
	)
}
