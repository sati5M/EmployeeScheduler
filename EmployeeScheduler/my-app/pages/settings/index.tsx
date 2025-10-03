import { ReactElement } from "react"
import EmployeeSettings from "../../components/component/settings"
import EmployeeLayout from "@/components/component/employee/employeelayout"

export default function Page() {
	return <EmployeeSettings></EmployeeSettings>
}


Page.getLayout = function getLayout(page: ReactElement) {
	return <EmployeeLayout>{page}</EmployeeLayout>
}