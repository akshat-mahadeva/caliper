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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LogoUploader } from "./LogoUploader";
import { useRouter } from "next/navigation";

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
  customGreeting: z.string().optional(),
  productLink: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
  logoUrl: z
    .string()
    .url("Logo is required for branding")
    .min(1, "Please upload a logo"),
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

export default function CreateCampaignForm({
  children,
}: {
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const router = useRouter();

  const methods = useForm<FormValues>({
    resolver: zodResolver(stepSchema) as Resolver<FormValues>,
    defaultValues: {
      campaignType: "BOOK_MEETING",
      name: "",
      endDay: 7,
      poolSize: 0,
      customGreeting: "",
      productLink: "",
      logoUrl: "",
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
      const data = await create.mutateAsync({
        ownerId: user.id,
        name: values.name,
        type: "chat",
        poolSize: values.poolSize ?? 0,
        aiInstructions: values.aiInstructions ?? "",
        productDetails: values.productDetails ?? "",
        endDay: values.endDay ?? 1,
        campaignType: values.campaignType,
        customGreeting: values.customGreeting,
        productLink: values.productLink,
        logoUrl: values.logoUrl,
      });


      // Wait briefly for query invalidation and toast to render
      await new Promise((resolve) => setTimeout(resolve, 300));


      setOpen(false);
      methods.reset();
      setStep(1);

      router.push(`/campaigns/${data.id}`);
      toast.success("Campaign created successfully!");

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
    { number: 1, label: "Type" },
    { number: 2, label: "Details" },
    { number: 3, label: "Content" },
    { number: 4, label: "Branding" },
    { number: 5, label: "Setup" },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children ? (
          children
        ) : (
          <Button variant={"default"}>Create Campaign</Button>
        )}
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
          <div className="flex items-center justify-between gap-1 sm:gap-2">
            {steps.map((s, idx) => (
              <React.Fragment key={s.number}>
                <div className="flex flex-col items-center flex-1 min-w-0">
                  <div
                    className={cn(
                      "w-8 h-8 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center font-semibold text-xs sm:text-sm transition-all shrink-0",
                      currentStep > s.number
                        ? "bg-primary border-primary text-primary-foreground"
                        : currentStep === s.number
                          ? "border-primary/60 text-primary"
                          : "border-muted-foreground/25 text-muted-foreground"
                    )}
                  >
                    {currentStep > s.number ? (
                      <CheckIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    ) : (
                      s.number
                    )}
                  </div>
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={cn(
                      "border-t flex-1 mx-1 sm:mx-2 transition-all shrink",
                      currentStep > s.number ? "border-primary/40" : ""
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
                        <FormLabel>Session Duration</FormLabel>
                        <Select
                          onValueChange={(value) =>
                            field.onChange(Number(value))
                          }
                          defaultValue={field.value?.toString()}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select duration" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="3">3 days</SelectItem>
                            <SelectItem value="7">7 days</SelectItem>
                            <SelectItem value="30">30 days</SelectItem>
                            <SelectItem value="9999">Forever</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          How long should sessions remain active?
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={methods.control}
                    name="productLink"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Link (Optional)</FormLabel>
                        <FormControl>
                          <Input
                            type="url"
                            placeholder="https://yourproduct.com"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          URL to your product or service page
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
                    name="customGreeting"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Custom Greeting (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="e.g., Welcome! Ready to transform your business?"
                            className="min-h-20 resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Personalized greeting message for this campaign
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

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

              {/* Step 4: Branding */}
              {step === 4 && (
                <div className="space-y-5">
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-semibold mb-2">
                      Brand Your Campaign
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Add a logo to make your campaign page more recognizable
                      and professional
                    </p>
                  </div>

                  <FormField
                    control={methods.control}
                    name="logoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Campaign Logo *</FormLabel>
                        <FormControl>
                          <LogoUploader
                            value={field.value}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormDescription>
                          Upload a logo to brand your campaign page
                          (auto-uploads on selection)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Step 5: Pool Setup */}
              {step === 5 && (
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
                          {methods.watch("endDay") === 9999
                            ? "Forever"
                            : `${methods.watch("endDay") || 0} days`}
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
                {step < 5 && (
                  <Button
                    onClick={async () => {
                      const fieldsForStep: Record<
                        number,
                        (keyof FormValues)[]
                      > = {
                        1: ["campaignType"],
                        2: ["name", "endDay", "productLink"],
                        3: [
                          "customGreeting",
                          "productDetails",
                          "aiInstructions",
                        ],
                        4: ["logoUrl"],
                        5: ["poolSize"],
                      };
                      const ok = await methods.trigger(fieldsForStep[step]);
                      if (ok) setStep((s) => Math.min(5, s + 1));
                    }}
                    type="button"
                  >
                    Next
                  </Button>
                )}

                {step === 5 && (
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
