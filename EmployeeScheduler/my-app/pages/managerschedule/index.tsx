import { ReactElement} from "react"
import ManagerSchedule from "../../components/component/manager/managerschedule"
import ManagerLayout from "@/components/component/manager/managerlayout"


export default function Page() {
	return <ManagerSchedule></ManagerSchedule>
}

Page.getLayout = function getLayout(page: ReactElement) {
	// Renders page with Manager Layout
	return <ManagerLayout>{page}</ManagerLayout>
}