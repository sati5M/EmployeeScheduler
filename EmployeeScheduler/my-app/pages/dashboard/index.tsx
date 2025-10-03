import { ReactElement, } from "react"
import EmployeeDashboard from "../../components/component/employee/employeedashboard"
import EmployeeLayout from "@/components/component/employee/employeelayout"


export default function Page() {
	return <EmployeeDashboard></EmployeeDashboard>

}

Page.getLayout = function getLayout(page: ReactElement) {
	// Renders page with Employee Layout
	return <EmployeeLayout>{page}</EmployeeLayout>
}