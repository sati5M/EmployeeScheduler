import { ReactElement } from "react"
import EmployeePreferredDays from "../../components/component/employee/employeepreferreddays"
import EmployeeLayout from "@/components/component/employee/employeelayout"

export default function Page() {
	return <EmployeePreferredDays></EmployeePreferredDays>
}

Page.getLayout = function getLayout(page: ReactElement) {
	// Renders page with Employee Layout
	return <EmployeeLayout>{page}</EmployeeLayout>
}