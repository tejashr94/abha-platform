import { Spinner } from "@/components/ui";
export default function PharmacyLoading() {
    return (<div className="flex min-h-[40vh] items-center justify-center">
      <Spinner label="Loading pharmacy dispensing desk..."/>
    </div>);
}
