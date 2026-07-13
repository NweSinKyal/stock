import { Loader2 } from "lucide-react";

export default function PageLoading() {
  return (
    <div className="p-8 flex items-center bg-slate-200 justify-center min-h-screen">
      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
    </div>
  );
}
