import { useEffect } from "react";
import { useNavigate } from "react-router";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    // TODO: Implement auth callback logic
    navigate("/");
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="animate-spin">
            <Loader2 className="w-6 h-6 text-purple-600" />
          </div>
          <span className="text-lg font-medium text-gray-700">Signing you in...</span>
        </div>
      </div>
    </div>
  );
}
