"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, Plus, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/shared/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api-client";
import {
  DHAKA_AREAS,
  SPORT_TYPE_LABELS,
  type CreateTurfPayload,
  type SportType,
  type Turf,
} from "@/types/turf";

const turfFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Name must be at least 3 characters")
      .max(80, "Name must be at most 80 characters"),
    description: z
      .string()
      .trim()
      .min(30, "Description must be at least 30 characters")
      .max(1000, "Description must be at most 1000 characters"),
    sportType: z.enum(["FOOTBALL", "CRICKET", "BADMINTON", "MULTI_SPORT"]),
    area: z
      .string()
      .trim()
      .min(2, "Area is required")
      .max(80, "Area must be at most 80 characters"),
    address: z
      .string()
      .trim()
      .min(5, "Address must be at least 5 characters")
      .max(200, "Address must be at most 200 characters"),
    city: z
      .string()
      .trim()
      .min(2, "City must be at least 2 characters")
      .max(60, "City must be at most 60 characters"),
    pricePerHour: z
      .number({ error: "Enter a whole number price" })
      .int("Price must be a whole taka amount")
      .min(100, "Minimum price is 100 taka")
      .max(20000, "Maximum price is 20,000 taka"),
    openingHour: z
      .number({ error: "Enter opening hour (0–23)" })
      .int("Opening hour must be a whole hour")
      .min(0, "Opening hour must be 0–23")
      .max(23, "Opening hour must be 0–23"),
    closingHour: z
      .number({ error: "Enter closing hour (1–24)" })
      .int("Closing hour must be a whole hour")
      .min(1, "Closing hour must be 1–24")
      .max(24, "Closing hour must be 1–24"),
    amenities: z
      .array(z.string().trim().min(1).max(40))
      .max(12, "At most 12 amenities are allowed"),
  })
  .refine((data) => data.closingHour > data.openingHour, {
    message: "Closing hour must be after opening hour",
    path: ["closingHour"],
  });

type TurfFormValues = z.infer<typeof turfFormSchema>;

interface TurfFormProps {
  initialData?: Turf;
  submitLabel: string;
  isSubmitting: boolean;
  submittingLabel?: string;
  disabled?: boolean;
  serverError?: unknown;
  children?: ReactNode;
  onSubmit: (payload: CreateTurfPayload) => void;
}

const KNOWN_FIELDS = new Set<keyof TurfFormValues>([
  "name",
  "description",
  "sportType",
  "area",
  "address",
  "city",
  "pricePerHour",
  "openingHour",
  "closingHour",
  "amenities",
]);

export function TurfForm({
  initialData,
  submitLabel,
  isSubmitting,
  submittingLabel = "Saving...",
  disabled = false,
  serverError,
  children,
  onSubmit,
}: TurfFormProps) {
  const [amenityInput, setAmenityInput] = useState("");
  const [amenityError, setAmenityError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<TurfFormValues>({
    resolver: zodResolver(turfFormSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      sportType: initialData?.sportType ?? "FOOTBALL",
      area: initialData?.area ?? DHAKA_AREAS[0],
      address: initialData?.address ?? "",
      city: initialData?.city ?? "Dhaka",
      pricePerHour: initialData?.pricePerHour ?? 1500,
      openingHour: initialData?.openingHour ?? 6,
      closingHour: initialData?.closingHour ?? 23,
      amenities: initialData?.amenities ?? [],
    },
  });

  const amenities = useWatch({ control, name: "amenities" });

  // Map server 400 validation issues directly onto matching form fields
  useEffect(() => {
    if (!(serverError instanceof ApiError) || !Array.isArray(serverError.errors)) {
      return;
    }

    for (const issue of serverError.errors as Array<{
      field?: string;
      message?: string;
    }>) {
      if (!issue.field || !issue.message) continue;
      const fieldName = issue.field.replace(/^body\./, "") as keyof TurfFormValues;
      if (KNOWN_FIELDS.has(fieldName)) {
        setError(fieldName, { type: "server", message: issue.message });
      }
    }
  }, [serverError, setError]);

  const topErrorMessage =
    serverError instanceof ApiError
      ? serverError.message
      : serverError instanceof Error
        ? serverError.message
        : null;

  const addAmenity = () => {
    const trimmed = amenityInput.trim();
    if (!trimmed) return;
    if (trimmed.length > 40) {
      setAmenityError("Each amenity must be at most 40 characters.");
      return;
    }
    if (amenities.length >= 12) {
      setAmenityError("Maximum 12 amenities allowed.");
      return;
    }
    if (amenities.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      setAmenityError("This amenity is already added.");
      return;
    }

    setAmenityError(null);
    setValue("amenities", [...amenities, trimmed], { shouldValidate: true });
    setAmenityInput("");
  };

  const removeAmenity = (target: string) => {
    setAmenityError(null);
    setValue(
      "amenities",
      amenities.filter((item) => item !== target),
      { shouldValidate: true },
    );
  };

  const isDisabled = disabled || isSubmitting;

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(values))}
      className="space-y-6"
      noValidate
    >
      {topErrorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{topErrorMessage}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FormField
          id="turf-name"
          label="Turf name"
          placeholder="e.g. Mirpur Turf Arena"
          error={errors.name?.message}
          disabled={isDisabled}
          {...register("name")}
        />

        <div className="space-y-1.5">
          <Label htmlFor="turf-sport" className="text-sm font-medium">
            Sport type
          </Label>
          <Controller
            control={control}
            name="sportType"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(value) => {
                  if (value) field.onChange(value as SportType);
                }}
                disabled={isDisabled}
              >
                <SelectTrigger id="turf-sport" className="h-10 w-full bg-background">
                  <SelectValue>
                    {(value: SportType | null) =>
                      value ? SPORT_TYPE_LABELS[value] : "Select sport"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(SPORT_TYPE_LABELS) as SportType[]).map(
                    (sport) => (
                      <SelectItem key={sport} value={sport}>
                        {SPORT_TYPE_LABELS[sport]}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            )}
          />
          {errors.sportType ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.sportType.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="turf-description" className="text-sm font-medium">
          Description
        </Label>
        <Textarea
          id="turf-description"
          rows={4}
          placeholder="Describe pitch surface, lighting, capacity, and facilities (30–1000 characters)..."
          aria-invalid={Boolean(errors.description)}
          disabled={isDisabled}
          className="bg-background"
          {...register("description")}
        />
        {errors.description ? (
          <p role="alert" className="text-xs text-destructive">
            {errors.description.message}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="turf-area" className="text-sm font-medium">
            Area
          </Label>
          <Controller
            control={control}
            name="area"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(value) => {
                  if (value) field.onChange(value);
                }}
                disabled={isDisabled}
              >
                <SelectTrigger id="turf-area" className="h-10 w-full bg-background">
                  <SelectValue placeholder="Select area">
                    {(value: string | null) => value || "Select area"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {DHAKA_AREAS.map((area) => (
                    <SelectItem key={area} value={area}>
                      {area}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.area ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.area.message}
            </p>
          ) : null}
        </div>

        <FormField
          id="turf-city"
          label="City"
          placeholder="Dhaka"
          error={errors.city?.message}
          disabled={isDisabled}
          {...register("city")}
        />

        <FormField
          id="turf-price"
          label="Price per hour (BDT)"
          type="number"
          min={100}
          max={20000}
          step={50}
          error={errors.pricePerHour?.message}
          disabled={isDisabled}
          {...register("pricePerHour", { valueAsNumber: true })}
        />
      </div>

      <FormField
        id="turf-address"
        label="Street address"
        placeholder="Plot 14, Avenue 3, Mirpur 11, Dhaka"
        error={errors.address?.message}
        disabled={isDisabled}
        {...register("address")}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          id="turf-open"
          label="Opening hour (0–23)"
          type="number"
          min={0}
          max={23}
          hint="24-hour clock (e.g. 6 = 6 AM)"
          error={errors.openingHour?.message}
          disabled={isDisabled}
          {...register("openingHour", { valueAsNumber: true })}
        />

        <FormField
          id="turf-close"
          label="Closing hour (1–24)"
          type="number"
          min={1}
          max={24}
          hint="Use 24 for midnight (12 AM)"
          error={errors.closingHour?.message}
          disabled={isDisabled}
          {...register("closingHour", { valueAsNumber: true })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="turf-amenity-input" className="text-sm font-medium">
          Amenities ({amenities.length}/12)
        </Label>
        <div className="flex gap-2">
          <Input
            id="turf-amenity-input"
            value={amenityInput}
            onChange={(e) => setAmenityInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addAmenity();
              }
            }}
            placeholder="e.g. Floodlights, Changing Room"
            disabled={isDisabled || amenities.length >= 12}
            className="h-10 bg-background"
          />
          <Button
            type="button"
            variant="outline"
            disabled={isDisabled || amenities.length >= 12}
            onClick={addAmenity}
            className="h-10 shrink-0"
          >
            <Plus className="size-4" />
            Add
          </Button>
        </div>
        {amenityError || errors.amenities?.message ? (
          <p role="alert" className="text-xs text-destructive">
            {amenityError ?? errors.amenities?.message}
          </p>
        ) : null}

        {amenities.length > 0 ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {amenities.map((item) => (
              <Badge
                key={item}
                variant="secondary"
                className="gap-1.5 px-2.5 py-1 text-xs"
              >
                {item}
                {!isDisabled ? (
                  <button
                    type="button"
                    aria-label={`Remove ${item}`}
                    onClick={() => removeAmenity(item)}
                    className="rounded-full text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3" />
                  </button>
                ) : null}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>

      {children}

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          size="lg"
          disabled={isDisabled}
          className="h-10 rounded-xl px-6 font-semibold"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {submittingLabel}
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
