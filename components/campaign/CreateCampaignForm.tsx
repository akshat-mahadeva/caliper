"use client";

import React, { useState } from "react";
import { z } from "zod";
import { useForm, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { useCreateCampaign } from "@/hooks/use-campaign";
import { useUser } from "@/hooks/use-user";
import {
  CalendarIcon,
  UserPlusIcon,
  MegaphoneIcon,
  TrendingUpIcon,
  CheckIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const stepSchema = z.object({
  campaignType: z.enum([
    "BOOK_MEETING",
    "GETTING_SIGNED_UP",
    "PROMOTIONS",
    "CONVERSION_SALES",
  ]),
  name: z.string().min(3, "Name must be at least 3 characters"),
  endDay: z.coerce
    .number()
    .int()
    .min(1, "Must be at least 1 day")
    .max(30, "Cannot exceed 30 days"),
  productDetails: z.string().optional(),
  aiInstructions: z.string().optional(),
  poolSize: z.coerce.number().int().min(0, "Must be at least 0").optional(),
});

type FormValues = z.infer<typeof stepSchema>;

const campaignTypes = [
  {
    value: "BOOK_MEETING" as const,
    label: "Book Meeting",
    description: "Schedule meetings with leads",
    icon: CalendarIcon,
  },
  {
    value: "GETTING_SIGNED_UP" as const,
    label: "Getting Signed Up",
    description: "Convert leads to sign up",
    icon: UserPlusIcon,
  },
  {
    value: "PROMOTIONS" as const,
    label: "Promotions",
    description: "Promote offers and deals",
    icon: MegaphoneIcon,
  },
  {
    value: "CONVERSION_SALES" as const,
    label: "Conversion / Sales",
    description: "Drive sales conversions",
    icon: TrendingUpIcon,
  },
];

export default function CreateCampaignForm() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);

  const methods = useForm<FormValues>({
    resolver: zodResolver(stepSchema) as Resolver<FormValues>,
    defaultValues: {
      campaignType: "BOOK_MEETING",
      name: "",
      endDay: 7,
      poolSize: 0,
    },
  });

  const { handleSubmit } = methods;
  const create = useCreateCampaign();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useUser();

  const onSubmit = async (values: FormValues) => {
    if (!user?.id) {
      toast.error("You must be logged in to create a campaign");
      return;
    }

    try {
      setIsSubmitting(true);
      await create.mutateAsync({
        ownerId: user.id,
        name: values.name,
        type: "chat",
        poolSize: values.poolSize ?? 0,
        aiInstructions: values.aiInstructions ?? "",
        productDetails: values.productDetails ?? "",
        endDay: values.endDay ?? 1,
        campaignType: values.campaignType,
      });
      toast.success("Campaign created successfully!");
      // Wait briefly for query invalidation and toast to render
      await new Promise((resolve) => setTimeout(resolve, 300));
      setOpen(false);
      methods.reset();
      setStep(1);
    } catch (err) {
      console.error("Campaign creation error:", err);
      const message = (err as Error)?.message ?? "Failed to create campaign";

      // Provide user-friendly error messages
      if (message.includes("Foreign key constraint")) {
        toast.error("Authentication error. Please log out and log back in.");
      } else if (message.includes("Unique constraint")) {
        toast.error("A campaign with this name already exists");
      } else {
        toast.error(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const prev = () => setStep((s) => Math.max(1, s - 1));

  const currentStep = step;

  const steps = [
    { number: 1, label: "Type", description: "Choose campaign type" },
    { number: 2, label: "Details", description: "Basic information" },
    { number: 3, label: "Content", description: "AI & Product details" },
    { number: 4, label: "Setup", description: "Pool configuration" },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Create Campaign</Button>
      </DialogTrigger>
      <DialogContent className="lg:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Campaign</DialogTitle>
          <DialogDescription>
            Walk through steps to create your campaign.
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            {steps.map((s, idx) => (
              <React.Fragment key={s.number}>
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full border-2 flex items-center justify-center font-semibold text-sm transition-all",
                      currentStep > s.number
                        ? "bg-primary border-primary text-primary-foreground"
                        : currentStep === s.number
                        ? "border-primary text-primary"
                        : "border-muted-foreground/25 text-muted-foreground"
                    )}
                  >
                    {currentStep > s.number ? (
                      <CheckIcon className="w-5 h-5" />
                    ) : (
                      s.number
                    )}
                  </div>
                  <div className="mt-2 text-center">
                    <div
                      className={cn(
                        "text-xs font-medium",
                        currentStep >= s.number
                          ? "text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      {s.label}
                    </div>
                    <div className="text-[10px] text-muted-foreground hidden sm:block">
                      {s.description}
                    </div>
                  </div>
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={cn(
                      "h-0.5 flex-1 mx-2 transition-all",
                      currentStep > s.number
                        ? "bg-primary"
                        : "bg-muted-foreground/25"
                    )}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <Form {...methods}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="min-h-80">
              {/* Step 1: Campaign Type */}
              {step === 1 && (
                <div className="space-y-4">
                  <FormField
                    control={methods.control}
                    name="campaignType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base">
                          Select Campaign Type
                        </FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                          >
                            {campaignTypes.map((type) => {
                              const Icon = type.icon;
                              const isSelected = field.value === type.value;
                              return (
                                <label
                                  key={type.value}
                                  htmlFor={type.value}
                                  className="cursor-pointer"
                                >
                                  <Card
                                    className={cn(
                                      "relative p-4 transition-all hover:border-primary/50",
                                      isSelected
                                        ? "border-primary bg-primary/5"
                                        : "border-border"
                                    )}
                                  >
                                    <div className="flex items-start gap-3">
                                      <RadioGroupItem
                                        value={type.value}
                                        id={type.value}
                                        className="mt-1"
                                      />
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          <Icon className="w-4 h-4 text-primary" />
                                          <div className="font-semibold text-sm">
                                            {type.label}
                                          </div>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                          {type.description}
                                        </p>
                                      </div>
                                    </div>
                                  </Card>
                                </label>
                              );
                            })}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Step 2: Basic Details */}
              {step === 2 && (
                <div className="space-y-5">
                  <FormField
                    control={methods.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Campaign Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Q1 Product Launch"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Choose a memorable name for your campaign
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={methods.control}
                    name="endDay"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Campaign Duration (Days)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="7"
                            min={1}
                            max={30}
                            {...field}
                            onChange={(e) => field.onChange(e.target.value)}
                          />
                        </FormControl>
                        <FormDescription>
                          How many days should this campaign run? (1-30 days)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Step 3: Content Details */}
              {step === 3 && (
                <div className="space-y-5">
                  <FormField
                    control={methods.control}
                    name="productDetails"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product / Service Details</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe your product, service, or offer in detail..."
                            className="min-h-[100px] resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Provide details that will help AI understand what
                          you&apos;re offering
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={methods.control}
                    name="aiInstructions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>AI Instructions</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Special instructions for how AI should handle this campaign..."
                            className="min-h-[100px] resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Optional: Specific guidance for AI behavior and tone
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Step 4: Pool Setup */}
              {step === 4 && (
                <div className="space-y-6">
                  <FormField
                    control={methods.control}
                    name="poolSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lead Pool Size</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0"
                            min={0}
                            {...field}
                            onChange={(e) => field.onChange(e.target.value)}
                          />
                        </FormControl>
                        <FormDescription>
                          Number of leads to seed the campaign with (leave 0 to
                          start empty)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Card className="p-4 bg-muted/50">
                    <h4 className="font-semibold text-sm mb-3">
                      Campaign Summary
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Type:</span>
                        <span className="font-medium">
                          {
                            campaignTypes.find(
                              (t) => t.value === methods.watch("campaignType")
                            )?.label
                          }
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Name:</span>
                        <span className="font-medium">
                          {methods.watch("name") || "Not set"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Duration:</span>
                        <span className="font-medium">
                          {methods.watch("endDay") || 0} days
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          Pool Size:
                        </span>
                        <span className="font-medium">
                          {methods.watch("poolSize") || 0} leads
                        </span>
                      </div>
                    </div>
                  </Card>

                  <div className="text-sm text-muted-foreground text-center">
                    Review your settings and click Create to launch the
                    campaign.
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between mt-6">
              <div>
                {step > 1 && (
                  <Button variant="secondary" onClick={prev} type="button">
                    Back
                  </Button>
                )}
              </div>

              <div className="space-x-2">
                {step < 4 && (
                  <Button
                    onClick={async () => {
                      const fieldsForStep: Record<
                        number,
                        (keyof FormValues)[]
                      > = {
                        1: ["campaignType"],
                        2: ["name", "endDay"],
                        3: ["productDetails", "aiInstructions"],
                        4: ["poolSize"],
                      };
                      const ok = await methods.trigger(fieldsForStep[step]);
                      if (ok) setStep((s) => Math.min(4, s + 1));
                    }}
                    type="button"
                  >
                    Next
                  </Button>
                )}

                {step === 4 && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      type="button"
                      onClick={() => setOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? "Creating..." : "Create"}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
