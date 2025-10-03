import { CardTitle, CardHeader, CardContent, Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useRouter } from 'next/navigation'
import { Logout } from "@/server/login"
import React from 'react';


export default function EmployeeNavbar() {
    const router = useRouter() // Router initalisation


    function NavigateNavbar(path) {
        router.push(path) // Sends user to path using Next Router
    }

    function StartLogout() { // Logs the user out.
        router.push("/")
        Logout()
    }

    return (
        <div className="w-64 flex-shrink-0 flex flex-col bg-white p-">
            <Card>
                <CardHeader>
					{/* Sends them to the dashboard */}
                    <button><CardTitle onClick={() => NavigateNavbar("/dashboard")} className="text-2xl">Employee Dashboard</CardTitle></button>
                </CardHeader>
                <CardContent className="space-y-4">
					{/* Sends them to schedule */}
                    <Button onClick={() => NavigateNavbar("/schedule")} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors">
                        <CalendarIcon className="w-4 h-4 mr-2" />
                        Schedule
                    </Button>
					{/* Sends them to preferred days */}
                    <Button onClick={() => NavigateNavbar("/preferreddays")} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors">
                        <CalendarHeartIcon className="w-4 h-4 mr-2" />
                        Preferred Days
                    </Button>
					{/* Sends them to request holiday */}
                    <Button onClick={() => NavigateNavbar("/requestholiday")} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors">
                        <CalendarCheckIcon className="w-4 h-4 mr-2" />
                        Holiday Requests
                    </Button>
					{/* Sends them to email/chat */}
                    <Button onClick={() => NavigateNavbar("/chat")} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors">
                        <MailboxIcon className="w-4 h-4 mr-2" />
                        Inbox
                    </Button>
					{/* Sends them to settings */}
                    <Button onClick={() => NavigateNavbar("/settings")} className="w-full bg-indigo-600 hover:bg-indigo-500 transition-colors">
                        <UserCogIcon className="w-4 h-4 mr-2" />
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

// All icons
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


function CalendarHeartIcon(props) {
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
            <path d="M21 10V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h7" />
            <path d="M16 2v4" />
            <path d="M8 2v4" />
            <path d="M3 10h18" />
            <path d="M21.29 14.7a2.43 2.43 0 0 0-2.65-.52c-.3.12-.57.3-.8.53l-.34.34-.35-.34a2.43 2.43 0 0 0-2.65-.53c-.3.12-.56.3-.79.53-.95.94-1 2.53.2 3.74L17.5 22l3.6-3.55c1.2-1.21 1.14-2.8.19-3.74Z" />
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


function UserCogIcon(props) {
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
            <circle cx="18" cy="15" r="3" />
            <circle cx="9" cy="7" r="4" />
            <path d="M10 15H6a4 4 0 0 0-4 4v2" />
            <path d="m21.7 16.4-.9-.3" />
            <path d="m15.2 13.9-.9-.3" />
            <path d="m16.6 18.7.3-.9" />
            <path d="m19.1 12.2.3-.9" />
            <path d="m19.6 18.7-.4-1" />
            <path d="m16.8 12.3-.4-1" />
            <path d="m14.3 16.6 1-.4" />
            <path d="m20.7 13.8 1-.4" />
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
