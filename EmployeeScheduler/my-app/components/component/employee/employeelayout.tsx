import useMainContext from "@/context/useMainContext";
import EmployeeNavbar from "./employeenavbar";

export default function EmployeeLayout({ children }: any) {
    // Layout for all employee pages including navigation bar
    
	const {name} = useMainContext();

    return <div className="min-h-screen flex flex-col bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center">
            <h1 className="text-4xl font-bold">Welcome {name}</h1>
        </div>
        <div className="flex-grow flex items-start">
            <div className="mt-8">
                <EmployeeNavbar></EmployeeNavbar> 
            </div>
            {children}
        </div>
    </div>
}