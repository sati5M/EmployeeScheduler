



import { Button } from "@/components/ui/button"
import { GetLocationsList } from "@/server/employees"

import React, { useState, useEffect } from 'react';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	DropdownMenuRadioItem,
	DropdownMenuRadioGroup
} from "@/components/ui/dropdown-menu"
import useMainContext from "@/context/useMainContext"



export function ManagerSelectLocation() {
	// Main context is a global variable state used for storeId
	// Used because I used a component for setting the storeId so I didn't have mass duplicate code for the location selector
	const { setStoreId, storeId, setStoreName, storeName } = useMainContext();
	// Initalise variable required with a setter
	const [availableLocations, setAvailableLocations] = useState<any[]>([]) // All locations that are available to be picked

	useEffect(() => {
		async function GetLocations() { // Get new list of locations
			var res = await GetLocationsList();
			// Sets storeId to storeId if it isn't 0 or to the first value in the result or to 0 if that doesn't exist
			setStoreId(storeId != 0 && storeId || res[0]?.value || 0) 
			// Sets storeName to storeName if it isn't "" or to the first value in the result or to "" if that doesn't exist
			setStoreName(storeName != "" && storeName || res[0]?.label || "")

			setAvailableLocations(res);
		}
		GetLocations()
	}, [])

	function GetStoreId(name) { // Get the storeId based on the name (Names are unique)
		for (var i = 0; i < availableLocations.length; i++) {
			if (name == availableLocations[i].label) {
				return availableLocations[i].value
			}
		}
		return ""
	}

	function onChangeSelectedStore(storeName) { // Changes the selected store
		var storeId = GetStoreId(storeName)
		setStoreId(storeId);
		setStoreName(storeName);
	}

	return (
		<div className="flex justify-between">
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button className="bg-indigo-600 hover:bg-indigo-500 transition-colors ml-auto" style={{ color: "white" }}>
						<MenuIcon className="w-4 h-4 mr-2"></MenuIcon>
						Select Location: {storeName}
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent className="w-56">
					<DropdownMenuLabel>Location</DropdownMenuLabel>
					<DropdownMenuSeparator />
					<DropdownMenuRadioGroup value={storeName} onValueChange={onChangeSelectedStore} >
						{availableLocations.map(item => (<DropdownMenuRadioItem key={item.value} value={item.label}>{item.label}</DropdownMenuRadioItem>))}
					</DropdownMenuRadioGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	)


}


// All icons
function MenuIcon(props) {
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
			<line x1="4" x2="20" y1="12" y2="12" />
			<line x1="4" x2="20" y1="6" y2="6" />
			<line x1="4" x2="20" y1="18" y2="18" />
		</svg>
	)
}
