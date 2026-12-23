"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Container } from "@/components/shared/container";
import { LoadingState } from "@/components/shared/loading-state";
import { useAuth } from "@/hooks/use-auth";
import { roleHomePath } from "@/types/auth";

export default function DashboardRedirectPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!user) {
      router.replace("/login?next=%2Fdashboard");
      return;
    }

    router.replace(roleHomePath(user.role));
  }, [isLoading, router, user]);

  return (
    <div className="min-h-screen bg-background">
      <Container className="py-12">
        <LoadingState rows={3} />
      </Container>
    </div>
  );
}
