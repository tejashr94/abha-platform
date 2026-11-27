import { Spinner } from "@/components/ui";
export default function DoctorLoading() {
    return (<div className="flex min-h-[40vh] items-center justify-center">
      <Spinner label="Loading clinical console..."/>
    </div>);
}
