import { ReactElement } from "react"
import ManagerLayout from "@/components/component/manager/managerlayout"
import { ManagerHolidayRequests } from "@/components/component/manager/managerholidayrequests"


export default function Page() {
	return <ManagerHolidayRequests></ManagerHolidayRequests>
}

Page.getLayout = function getLayout(page: ReactElement) {
	// Renders page with Manager Layout
	return <ManagerLayout>{page}</ManagerLayout>
}