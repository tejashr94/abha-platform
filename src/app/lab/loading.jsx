import { Spinner } from "@/components/ui";
export default function LabLoading() {
    return (<div className="flex min-h-[40vh] items-center justify-center">
      <Spinner label="Loading diagnostics lab hub..."/>
    </div>);
}
