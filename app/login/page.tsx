"use client";

import * as React from "react";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginUser } from "@/lib/actions";

import { Droplets } from "lucide-react";

function safeRedirect(next: string | null): string {
  if (!next) return "/dashboard";
  try {
    const url = new URL(next, window.location.origin);
    const isSafePath =
      url.origin === window.location.origin &&
      (url.pathname === "/dashboard" || url.pathname.startsWith("/dashboard"));
    return isSafePath ? `${url.pathname}${url.search}` : "/dashboard";
  } catch {
    return "/dashboard";
  }
}

function LoginContent() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");



  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsPending(true);


    try {
      const result = await loginUser({ username, password, rememberMe });

      if (!result.success) {
        setError(result.error ?? "Invalid username or password.");
        return;
      }

      router.push(safeRedirect(next));
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-neutral-50/70 p-4">
      <div className="w-full max-w-sm sm:max-w-md bg-white rounded-xl border border-neutral-200 shadow-xs p-6 sm:p-8 space-y-6">
        {/* Brand Header */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Droplets className="w-7 h-7" />
            <span className="font-extrabold text-xl tracking-tight text-neutral-900 leading-none">
              RILL
            </span>
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-neutral-600 bg-neutral-100 border border-neutral-200 px-1.5 py-0.5 rounded">
              POS
            </span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 pt-2">
            Sign in to your account
          </h1>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium animate-in fade-in duration-150">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username */}
          <div className="space-y-1.5">
            <label
              htmlFor="username"
              className="text-xs font-semibold text-neutral-700 block"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              required
              autoFocus
              placeholder="Username123"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm text-neutral-900 transition-colors placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          {/* Password with Eye Toggle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-semibold text-neutral-700 block"
              >
                Password
              </label>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10 w-full rounded-lg border border-neutral-300 pl-3 pr-10 text-sm text-neutral-900 transition-colors placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 focus:outline-none cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              id="remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900 accent-neutral-900 cursor-pointer"
            />
            <label
              htmlFor="remember"
              className="text-xs text-neutral-600 cursor-pointer select-none"
            >
              Keep me signed in
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full h-10 mt-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center"
          >
            {isPending ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center bg-neutral-50/70">
          <div className="w-10 h-10 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin shadow-md bg-white"></div>
        </div>
      }
    >
      <LoginContent />
    </React.Suspense>
  );
}
