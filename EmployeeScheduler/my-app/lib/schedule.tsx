export function GetHolidayTitle(fullDate, govData) { 
    // Checks if their is a national holiday on that date and returns the title if so
    let bankHolidays = govData["england-and-wales"].events;
    let holidayDataDay = bankHolidays.find((holidayData) => {
        const checkForDate = fullDate.getFullYear() + "-" + (fullDate.getMonth() + 1).toString().padStart(2, "0") + "-" + fullDate.getDate().toString().padStart(2, "0")
        return holidayData.date == checkForDate
    })
    if (holidayDataDay != undefined) {
        return holidayDataDay.title
    }
    return ""

}

export const dayNamesStartingMonday = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",];
export function FormatDate(date, govData) {
    // Formats data into useable format
    let currentDay = GetDayOfWeekStartingMonday(date)
    return { day: dayNamesStartingMonday[currentDay], date: date, dateNo: date.getDate(), holidayTitle: GetHolidayTitle(date, govData) }
}

export function GetRotaForMonth(month, govData) {
    var currentYear = new Date().getFullYear()
    const firstDateOfMonth = new Date(currentYear, month - 1, 1);
    const lastDateOfMonth = new Date(currentYear, month, 0);
    let firstDayOfMonth = GetDayOfWeekStartingMonday(firstDateOfMonth)
    const daysInMonth = lastDateOfMonth.getDate()

    let days: any = []
    // Initalises first week of rota
    for (let i = 0; i <= 6; i++) {
        if (i < firstDayOfMonth) {
            // Day of the month doesn't exist
            // February 2024 started on a Thursday so that week's
            // Monday, Tuesday and Wednesday was January
            // This sets that day to null
            SmartPush(days, null)
        } else {
            // Day exists in month and therefore is added to table
            let currentDate = new Date(currentYear, month - 1, i - firstDayOfMonth + 1)
            SmartPush(days, FormatDate(currentDate, govData))
        }
    }

    // Gets the first day of the second week
    let firstDateInSecondWeek = 7 - firstDayOfMonth + 1 
    // Loops from the first day of the second week to the last day of the month
    for (let i = firstDateInSecondWeek; i <= daysInMonth; i++) {
        let currentDate = new Date(currentYear, month - 1, i)
        SmartPush(days, FormatDate(currentDate, govData))
    }

    let lastWeek = days[days.length - 1]
    // Remaining boxes don't exist in that month and are set to null
    for (let i = lastWeek.length; i <= 6; i++) {
        SmartPush(days, null)
    }
    return days
}
export function GetDayOfWeekStartingMonday(date) {
    // date.getDay() starts the week as Sunday, this sets it back to Monday
    // 1 = Monday, 2 = Tuesday etc
    let dayOfWeek = date.getDay() - 1;
    if (dayOfWeek == -1) {
        dayOfWeek = 6
    }
    return dayOfWeek
}

export function SmartPush(days, data) {
	if (days.length == 0) {
		days.push([data])
	} else {
		if (days[days.length - 1].length < 7) {
			days[days.length - 1].push(data)
		} else {
			days.push([data])
		}
	}
}

export function GetBoxColour(isWorking, inFuture) {
	if (!isWorking) {
		return "bg-gray-200"
	}

	if (inFuture) {
		return "bg-green-400"
	}
	return "bg-green-500"
}