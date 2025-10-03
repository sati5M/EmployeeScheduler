import { ReactElement } from "react"
import EmployeeRequestHoliday from "../../components/component/employee/employeereqholiday"
import EmployeeLayout from "@/components/component/employee/employeelayout"

export default function Page() {

	return <EmployeeRequestHoliday></EmployeeRequestHoliday>
}

Page.getLayout = function getLayout(page: ReactElement) {
	// Renders page with Employee Layout
	return <EmployeeLayout>{page}</EmployeeLayout>
}