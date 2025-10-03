import ManagerChat from "../../components/component/manager/managerchat"
import { ReactElement} from "react"
import ManagerLayout from "@/components/component/manager/managerlayout"

export default function Page() {
	return <ManagerChat></ManagerChat>
}

Page.getLayout = function getLayout(page: ReactElement) {
	return <ManagerLayout>{page}</ManagerLayout>
}