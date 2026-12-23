"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useLogin } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api-client";
import { safeNextPath } from "@/types/auth";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

const GOOGLE_ERROR_MESSAGES: Record<string, string> = {
  google_state:
    "Google sign-in session expired or did not match. Please try again.",
  google_email_unverified:
    "Your Google account email must be verified to sign in.",
  account_blocked: "Your account is blocked. Please contact support.",
  google_failed:
    "Could not complete Google sign-in. Please try again or use your password.",
};

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@pitchora.com", password: "Admin@123" },
  { label: "Owner", email: "owner@pitchora.com", password: "Owner@123" },
  { label: "Player", email: "player@pitchora.com", password: "Player@123" },
] as const;

export function LoginForm() {
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const nextPath = safeNextPath(rawNext);
  const googleErrorCode = searchParams.get("error");
  const googleError = googleErrorCode
    ? (GOOGLE_ERROR_MESSAGES[googleErrorCode] ??
      GOOGLE_ERROR_MESSAGES.google_failed)
    : null;

  const loginMutation = useLogin(nextPath);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const serverError =
    loginMutation.error instanceof ApiError
      ? loginMutation.error.message
      : loginMutation.error
        ? "Sign-in failed. Please try again."
        : null;

  const displayError = serverError ?? googleError;

  const onSubmit = (values: LoginValues) => {
    loginMutation.mutate(values, {
      onError: (error) => {
        const message =
          error instanceof Error ? error.message : "Sign-in failed.";
        toast.error(message);
      },
    });
  };

  const fillDemo = (email: string, password: string) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", password, { shouldValidate: true });
  };

  const registerHref = nextPath
    ? `/register?next=${encodeURIComponent(nextPath)}`
    : "/register";

  return (
    <Card className="border border-border shadow-none">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold tracking-tight">
          Welcome back
        </CardTitle>
        <CardDescription>
          Sign in to manage bookings, turfs, or your player profile.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {displayError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{displayError}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField
            id="login-email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            disabled={loginMutation.isPending}
            {...register("email")}
          />

          <FormField
            id="login-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            error={errors.password?.message}
            disabled={loginMutation.isPending}
            {...register("password")}
          />

          <Button
            type="submit"
            size="lg"
            className="h-10 w-full font-semibold"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign in"
            )}
          </Button>
        </form>

        <div className="relative flex items-center py-1">
          <Separator className="flex-1" />
          <span className="px-3 text-xs uppercase text-muted-foreground">
            or
          </span>
          <Separator className="flex-1" />
        </div>

        <GoogleAuthButton />

        <div className="rounded-lg border border-border bg-muted/50 p-3.5 space-y-2.5">
          <p className="text-xs font-medium text-muted-foreground">
            Demo accounts for evaluation
          </p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((demo) => (
              <Button
                key={demo.label}
                type="button"
                variant="outline"
                size="sm"
                className="bg-background text-xs font-medium"
                disabled={loginMutation.isPending}
                onClick={() => fillDemo(demo.email, demo.password)}
              >
                {demo.label}
              </Button>
            ))}
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          New to Pitchora?{" "}
          <Link
            href={registerHref}
            className="font-semibold text-primary hover:underline"
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
