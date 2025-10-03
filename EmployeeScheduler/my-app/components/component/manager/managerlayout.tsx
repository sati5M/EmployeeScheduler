import useMainContext from "@/context/useMainContext";
import ManagerNavbar from "./managernavbar";

export default function ManagerLayout({ children }: any) {
    // Layout for all manager pages including navigation bar

    const {name} = useMainContext();

    return <div className="min-h-screen flex flex-col bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center mb-12">
            <h1 className="text-4xl font-bold">Welcome {name}</h1>
        </div>
        <div className="flex-grow flex items-start">
            <div className="mt-8 mr-5">
                <ManagerNavbar></ManagerNavbar>
            </div>
            {children}
        </div>
    </div>
}