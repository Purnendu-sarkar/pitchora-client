"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { TurfForm } from "@/components/turf/turf-form";
import { Card, CardContent } from "@/components/ui/card";
import { useCreateTurf } from "@/hooks/use-turfs";
import type { CreateTurfPayload } from "@/types/turf";

export default function NewTurfPage() {
  const router = useRouter();
  const createMutation = useCreateTurf();

  const handleSubmit = (payload: CreateTurfPayload) => {
    createMutation.mutate(payload, {
      onSuccess: () => {
        toast.success("Turf submitted for admin approval");
        router.push("/dashboard/owner/turfs");
      },
      onError: (error) => {
        toast.error(
          error instanceof Error ? error.message : "Could not create turf.",
        );
      },
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dashboard/owner/turfs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to My Turfs
      </Link>

      <PageHeader
        eyebrow="New Listing"
        title="Add a turf"
        description="New listings start in Pending status and go live after admin review."
      />

      <Card className="border border-border shadow-none">
        <CardContent className="p-6">
          <TurfForm
            submitLabel="Submit for approval"
            isSubmitting={createMutation.isPending}
            serverError={createMutation.error}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>
    </div>
  );
}
