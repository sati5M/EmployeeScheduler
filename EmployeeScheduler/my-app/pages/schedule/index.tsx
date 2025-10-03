import EmployeeLayout from "@/components/component/employee/employeelayout"
import EmployeeSchedule from "../../components/component/employee/employeeschedule"
import { ReactElement } from "react"

export default function Page() {
	return <EmployeeSchedule></EmployeeSchedule>
}


Page.getLayout = function getLayout(page: ReactElement) {
	// Renders page with Employee Layout
	return <EmployeeLayout>{page}</EmployeeLayout>
}