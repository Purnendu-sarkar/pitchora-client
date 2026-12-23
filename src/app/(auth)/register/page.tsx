import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";
import { LoadingState } from "@/components/shared/loading-state";

export default function RegisterPage() {
  return (
    <Suspense fallback={<LoadingState rows={5} />}>
      <RegisterForm />
    </Suspense>
  );
}
