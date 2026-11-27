import { Spinner } from "@/components/ui";
export default function RootLoading() {
    return (<div className="flex min-h-[60vh] items-center justify-center">
      <Spinner size="lg" label="Loading ABHA Health Portal..."/>
    </div>);
}
