import { ReactElement} from "react"
import ManagerDashboard from "../../components/component/manager/managerdashboard"
import ManagerLayout from "@/components/component/manager/managerlayout"


export default function Page() {
	return <ManagerDashboard></ManagerDashboard>
}


Page.getLayout = function getLayout(page: ReactElement) {
	// Renders page with Manager Layout
	return <ManagerLayout>{page}</ManagerLayout>
}