"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type Props = {
  campaigns: { id: string; name: string }[];
  timeframe: string;
  onTimeframeChange: (t: string) => void;
  selectedCampaignId?: string | null;
  onCampaignChange: (id: string | null) => void;
};

export default function AnalyticsSelector({
  campaigns,
  timeframe,
  onTimeframeChange,
  selectedCampaignId,
  onCampaignChange,
}: Props) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
      <div className="flex items-center gap-2">
        <Select
          onValueChange={(v) => onTimeframeChange(v)}
          defaultValue={timeframe}
        >
          <SelectTrigger className="w-full sm:w-[140px]">
            <SelectValue placeholder="Weekly" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Weekly</SelectItem>
            <SelectItem value="30">Monthly</SelectItem>
            <SelectItem value="365">Yearly</SelectItem>
            <SelectItem value="lifetime">Lifetime</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full sm:w-[220px] justify-between"
          >
            {selectedCampaignId
              ? campaigns.find((c) => c.id === selectedCampaignId)?.name
              : "All campaigns"}
            <ChevronsUpDown className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[220px] p-0">
          <Command>
            <CommandInput placeholder="Search campaigns..." className="h-9" />
            <CommandList>
              <CommandEmpty>No campaign found.</CommandEmpty>
              <CommandGroup>
                <CommandItem
                  value={""}
                  onSelect={() => {
                    onCampaignChange(null);
                    setOpen(false);
                  }}
                >
                  All campaigns
                </CommandItem>
                {campaigns.map((c) => (
                  <CommandItem
                    key={c.id}
                    value={c.id}
                    onSelect={(val) => {
                      onCampaignChange(val);
                      setOpen(false);
                    }}
                  >
                    {c.name}
                    <Check
                      className={`ml-auto ${
                        selectedCampaignId === c.id
                          ? "opacity-100"
                          : "opacity-0"
                      }`}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
