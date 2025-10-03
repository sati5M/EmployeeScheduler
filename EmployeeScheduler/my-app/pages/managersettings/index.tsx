import { ReactElement } from "react"
import ManagerSettings from "../../components/component/settings"
import ManagerLayout from "@/components/component/manager/managerlayout"


export default function Page() {
	return <ManagerSettings></ManagerSettings>
}

Page.getLayout = function getLayout(page: ReactElement) {
	// Renders page with Manager Layout
	return <ManagerLayout>{page}</ManagerLayout>
}