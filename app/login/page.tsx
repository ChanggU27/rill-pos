import * as React from "react";
import { LoginForm } from "./_components/login-form";

export default function LoginPage() {
  const isDemoMode = process.env.DEMO_MODE === "true";

  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center bg-neutral-50/70">
          <div className="w-10 h-10 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin shadow-md bg-white"></div>
        </div>
      }
    >
      <LoginForm isDemoMode={isDemoMode} />
    </React.Suspense>
  );
}
