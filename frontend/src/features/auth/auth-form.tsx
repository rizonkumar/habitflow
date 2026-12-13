"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ApiError, errorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Field, Input, fieldA11y } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { useSession } from "./session-store";
import { useLogin, useSignup, useSessionBootstrap } from "./api";

const email = z.string().trim().min(1, "Enter your email").pipe(z.email("Enter a valid email"));

const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password") });
const signupSchema = z.object({
  name: z.string().trim().min(1, "Tell us your name").max(80),
  email,
  password: z.string().min(8, "Use at least 8 characters").max(128),
});

type Mode = "login" | "signup";
type Values = { name?: string; email: string; password: string };

/** Only follow ?next= to a path inside the app. */
const safeNext = (next: string | null) => (next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");

const DEMO = { email: "demo@habitflow.app", password: "habitflow-demo" };

export const AuthForm = ({ mode }: { mode: Mode }) => {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const status = useSessionBootstrap();
  const authenticated = useSession((state) => state.status === "authenticated");
  const login = useLogin();
  const signup = useSignup();
  const mutation = mode === "login" ? login : signup;
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(mode === "login" ? loginSchema : signupSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  useEffect(() => {
    if (authenticated) router.replace(next);
  }, [authenticated, next, router]);

  const onSubmit = (values: Values) =>
    mutation.mutate(values as Values & { name: string }, {
      onError: (error) => {
        if (error instanceof ApiError) {
          for (const issue of error.issues) {
            if (issue.path === "email" || issue.path === "password" || issue.path === "name") {
              setError(issue.path, { message: issue.message });
            }
          }
          if (error.status === 409) setError("email", { message: error.message });
        }
      },
    });

  const formError =
    mutation.error && !(mutation.error instanceof ApiError && mutation.error.status === 409) ? mutation.error : null;

  return (
    <div className="grid gap-7">
      <div className="grid gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">
          {mode === "login" ? "Welcome back" : "Create your workspace"}
        </h1>
        <p className="text-sm text-fg-muted">
          {mode === "login"
            ? "Sign in to pick up where you left off."
            : "Tasks, habits and focus, kept in one place. Free."}
        </p>
      </div>

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
        {mode === "signup" && (
          <Field label="Name" htmlFor="name" error={errors.name?.message}>
            <Input {...fieldA11y("name", errors.name?.message)} {...register("name")} autoComplete="name" autoFocus />
          </Field>
        )}
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input
            {...fieldA11y("email", errors.email?.message)}
            {...register("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoFocus={mode === "login"}
            className="h-9"
          />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
          hint={mode === "signup" ? "At least 8 characters" : undefined}
        >
          <div className="relative">
            <Input
              {...fieldA11y("password", errors.password?.message)}
              {...register("password")}
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className="h-9 pr-9"
            />
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-fg-subtle hover:text-fg"
            >
              <Icon name={showPassword ? "viewOff" : "view"} size={16} />
            </button>
          </div>
        </Field>

        {formError && (
          <p role="alert" className="flex items-start gap-2 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
            <Icon name="alert" size={16} className="mt-0.5" />
            {errorMessage(formError)}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={mutation.isPending || status === "unknown"}
          className="mt-1 w-full"
        >
          {mode === "login" ? "Sign in" : "Create account"}
        </Button>
      </form>

      {mode === "login" && (
        <button
          type="button"
          onClick={() => {
            setValue("email", DEMO.email);
            setValue("password", DEMO.password);
            login.mutate(DEMO);
          }}
          className="-mt-3 flex items-center justify-between rounded-md border border-dashed border-border-strong px-3 py-2.5 text-left text-sm text-fg-muted transition-colors hover:border-fg-subtle hover:text-fg"
        >
          <span>
            <span className="font-medium text-fg">Try the demo workspace</span>
            <span className="block text-xs text-fg-subtle">Seeded with five months of habits, tasks and focus</span>
          </span>
          <Icon name="arrowRight" size={16} />
        </button>
      )}

      <p className="text-sm text-fg-muted">
        {mode === "login" ? "New to HabitFlow? " : "Already have an account? "}
        <Link
          href={mode === "login" ? `/signup${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}` : "/login"}
          className="font-medium text-fg underline decoration-border-strong underline-offset-4 hover:decoration-fg"
        >
          {mode === "login" ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </div>
  );
};
