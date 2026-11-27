import { Spinner } from "@/components/ui";
export default function PatientLoading() {
    return (<div className="flex min-h-[40vh] items-center justify-center">
      <Spinner label="Loading patient health locker..."/>
    </div>);
}
