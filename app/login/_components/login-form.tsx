"use client";

import * as React from "react";
import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { loginDemoUser, loginUser } from "@/lib/actions";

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

interface LoginFormProps {
  isDemoMode: boolean;
}

export function LoginForm({ isDemoMode }: LoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isDemoPending, setIsDemoPending] = useState(false);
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

  const handleDemoLogin = async () => {
    setError(null);
    setIsDemoPending(true);

    try {
      const result = await loginDemoUser();

      if (!result.success) {
        setError(result.error ?? "Unable to start demo session.");
        return;
      }

      router.push(safeRedirect(next));
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsDemoPending(false);
    }
  };

  const busy = isPending || isDemoPending;

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-neutral-50/70 p-4">
      <div className="w-full max-w-sm sm:max-w-md bg-white rounded-xl border border-neutral-200 shadow-xs p-6 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center">
            <Image
              src="/rill-llogo.png"
              alt="Rill Logo"
              width={160}
              height={52}
              className="w-36 h-auto object-contain object-left"
              priority
            />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900">
            Sign in to your account
          </h1>
          {isDemoMode && (
            <p className="mt-1.5 text-xs text-neutral-500">
              Demo environment with sample data.
            </p>
          )}
        </div>

        {error && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium animate-in fade-in duration-150 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm text-neutral-900 transition-colors placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
            />
          </div>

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

          <button
            type="submit"
            disabled={busy}
            className="w-full h-10 mt-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center"
          >
            {isPending ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {isDemoMode && (
          <div className="space-y-3">
            <div className="relative flex items-center">
              <div className="grow border-t border-neutral-200" />
              <span className="shrink mx-3 text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                or
              </span>
              <div className="grow border-t border-neutral-200" />
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={busy}
              className="w-full h-10 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-900 font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isDemoPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Starting Demo...
                </>
              ) : (
                "Try Demo"
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
