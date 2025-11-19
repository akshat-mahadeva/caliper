"use client";

import React, { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useCreateCampaign } from "@/hooks/use-campaign";
import { useUser } from "@/hooks/use-user";

const stepSchema = z.object({
  campaignType: z.enum([
    "BOOK_MEETING",
    "GETTING_SIGNED_UP",
    "PROMOTIONS",
    "CONVERSION_SALES",
  ]),
  name: z.string().min(3, "Name required"),
  endDay: z.number().int().min(1).max(30),
  productDetails: z.string().optional(),
  aiInstructions: z.string().optional(),
  poolSize: z.number().int().min(0).optional(),
});

type FormValues = z.infer<typeof stepSchema> & { ownerId?: string };

export default function CreateCampaignForm() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);

  const methods = useForm<FormValues>({
    resolver: zodResolver(stepSchema),
    defaultValues: {
      campaignType: "BOOK_MEETING",
      name: "",
      endDay: 1,
      poolSize: 0,
    },
  });

  const { handleSubmit } = methods;
  const create = useCreateCampaign();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useUser();

  const onSubmit = async (values: FormValues) => {
    try {
      setIsSubmitting(true);
      await create.mutateAsync({
        ownerId: values.ownerId ?? user?.email ?? "", // prefer current user email
        name: values.name,
        type: "chat",
        poolSize: values.poolSize ?? 0,
        aiInstructions: values.aiInstructions ?? "",
        productDetails: values.productDetails ?? "",
        endDay: values.endDay ?? 1,
        campaignType: values.campaignType,
      });
      toast.success("Campaign created");
      setOpen(false);
      methods.reset();
      setStep(1);
    } catch (err) {
      const message = (err as Error)?.message ?? "Failed to create campaign";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const prev = () => setStep((s) => Math.max(1, s - 1));

  const currentStep = step;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Create Campaign</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Campaign</DialogTitle>
          <DialogDescription>
            Walk through steps to create your campaign.
          </DialogDescription>
        </DialogHeader>

        <div className="mb-4">
          <div className="h-2 w-full bg-muted rounded overflow-hidden">
            <div
              className="h-2 bg-primary"
              style={{
                width: `${(currentStep / 4) * 100}%`,
                transition: "width 300ms",
              }}
            />
          </div>
          <div className="flex justify-between text-sm mt-2">
            <span
              className={
                currentStep === 1 ? "font-semibold" : "text-muted-foreground"
              }
            >
              Type
            </span>
            <span
              className={
                currentStep === 2 ? "font-semibold" : "text-muted-foreground"
              }
            >
              Name
            </span>
            <span
              className={
                currentStep === 3 ? "font-semibold" : "text-muted-foreground"
              }
            >
              Details
            </span>
            <span
              className={
                currentStep === 4 ? "font-semibold" : "text-muted-foreground"
              }
            >
              Pool
            </span>
          </div>
        </div>

        <Form {...methods}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="min-h-40">
              {step === 1 && (
                <div className="space-y-3">
                  <FormField
                    control={methods.control}
                    name="campaignType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Campaign Type</FormLabel>
                        <FormControl>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="BOOK_MEETING">
                                Book Meeting
                              </SelectItem>
                              <SelectItem value="GETTING_SIGNED_UP">
                                Getting Signed Up
                              </SelectItem>
                              <SelectItem value="PROMOTIONS">
                                Promotions
                              </SelectItem>
                              <SelectItem value="CONVERSION_SALES">
                                Conversion / Sales
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <FormField
                    control={methods.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Campaign name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={methods.control}
                    name="endDay"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Day</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <FormField
                    control={methods.control}
                    name="productDetails"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product / Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe the product or offer"
                            {...field}
                          />
                        </FormControl>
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
                            placeholder="Instructions for AI"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3">
                  <FormField
                    control={methods.control}
                    name="poolSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pool Size</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormDescription>
                          Number of leads to seed the campaign with.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="text-sm text-muted-foreground">
                    Review your settings and create the campaign.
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
                      const fieldsForStep: Record<number, string[]> = {
                        1: ["campaignType"],
                        2: ["name", "endDay"],
                        3: ["productDetails", "aiInstructions"],
                        4: ["poolSize"],
                      };
                      const ok = await methods.trigger(
                        fieldsForStep[step] as (keyof FormValues)[]
                      );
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
