"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Building2, Loader2, Trophy } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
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
import { useRegister } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { safeNextPath } from "@/types/auth";

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["PLAYER", "TURF_OWNER"]),
});

type RegisterValues = z.infer<typeof registerSchema>;

const ROLE_OPTIONS = [
  {
    value: "PLAYER",
    title: "I want to play",
    description: "Browse turfs, book hourly slots, and track matches.",
    icon: Trophy,
  },
  {
    value: "TURF_OWNER",
    title: "I own a turf",
    description: "List your pitches, approve slots, and track earnings.",
    icon: Building2,
  },
] as const;

export function RegisterForm() {
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const initialRoleParam = searchParams.get("role");
  const defaultRole: "PLAYER" | "TURF_OWNER" =
    initialRoleParam === "TURF_OWNER" ? "TURF_OWNER" : "PLAYER";

  const registerMutation = useRegister(nextPath);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: defaultRole,
    },
  });

  const selectedRole = useWatch({ control, name: "role" });

  const serverError =
    registerMutation.error instanceof ApiError
      ? registerMutation.error.message
      : registerMutation.error
        ? "Registration failed. Please try again."
        : null;

  const onSubmit = (values: RegisterValues) => {
    registerMutation.mutate(values, {
      onError: (error) => {
        const message =
          error instanceof Error ? error.message : "Registration failed.";
        toast.error(message);
      },
    });
  };

  const loginHref = nextPath
    ? `/login?next=${encodeURIComponent(nextPath)}`
    : "/login";

  return (
    <Card className="rounded-2xl border border-border bg-card shadow-[0_14px_40px_-20px_rgba(20,54,43,0.18)]">
      <CardHeader className="space-y-1.5">
        <CardTitle className="font-serif text-3xl font-semibold tracking-tight text-primary">
          Create your account
        </CardTitle>
        <CardDescription>
          Choose how you want to use Pitchora and get started in seconds.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <span className="text-sm font-medium text-foreground">
              Account type
            </span>
            <div
              role="radiogroup"
              aria-label="Account type"
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
            >
              {ROLE_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isSelected = selectedRole === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={registerMutation.isPending}
                    onClick={() =>
                      setValue("role", option.value, { shouldValidate: true })
                    }
                    className={cn(
                      "flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-secondary/70 ring-1 ring-primary"
                        : "border-border bg-background hover:bg-secondary/40",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Icon
                        className={cn(
                          "size-4",
                          isSelected ? "text-primary" : "text-muted-foreground",
                        )}
                      />
                      <span className="text-sm font-semibold text-foreground">
                        {option.title}
                      </span>
                    </div>
                    <p className="text-xs leading-snug text-muted-foreground">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <FormField
            id="register-name"
            label="Full name"
            type="text"
            autoComplete="name"
            placeholder="Nafis Rahman"
            error={errors.name?.message}
            disabled={registerMutation.isPending}
            {...register("name")}
          />

          <FormField
            id="register-email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            disabled={registerMutation.isPending}
            {...register("email")}
          />

          <FormField
            id="register-password"
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            hint="Minimum 8 characters."
            error={errors.password?.message}
            disabled={registerMutation.isPending}
            {...register("password")}
          />

          <Button
            type="submit"
            size="lg"
            className="h-11 w-full rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating account...
              </>
            ) : (
              "Create account"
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

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={loginHref}
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
