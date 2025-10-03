import { ReactElement} from "react"
import ManagerEmployees from "../../components/component/manager/manageremployees"
import ManagerLayout from "@/components/component/manager/managerlayout"


export default function Page() {
	return <ManagerEmployees></ManagerEmployees>
}
Page.getLayout = function getLayout(page: ReactElement) {
	// Renders page with Manager Layout
	return <ManagerLayout>{page}</ManagerLayout>
}