import { ReactElement } from "react"
import ManagerLocations from "../../components/component/manager/managerlocations"
import ManagerLayout from "@/components/component/manager/managerlayout"


export default function Page() {
	return <ManagerLocations></ManagerLocations>
}
Page.getLayout = function getLayout(page: ReactElement) {
	// Renders page with Manager Layout
	return <ManagerLayout>{page}</ManagerLayout>
}