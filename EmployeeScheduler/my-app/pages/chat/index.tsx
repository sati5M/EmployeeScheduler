import EmployeeChat from "../../components/component/employee/employeechat"
import { ReactElement } from "react"
import EmployeeLayout from "@/components/component/employee/employeelayout"

export default function Page() {
	return <EmployeeChat></EmployeeChat>
}

Page.getLayout = function getLayout(page: ReactElement) {
	// Renders page with Employee Layout
	return <EmployeeLayout>{page}</EmployeeLayout>
}