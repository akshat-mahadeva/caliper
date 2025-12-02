"use client";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import UserDialog from "../user/UserDialog";
import {
  Blocks,
  Calendar,
  ChartNoAxesColumnDecreasing,
  CreditCard,
  HeadphonesIcon,
  Home,
  Plus,
  Settings,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import CreateCampaignForm from "../campaign/CreateCampaignForm";

const items = [
  {
    title: "Home",
    url: "/",
    icon: Home,
  },
  {
    title: "Analytics",
    url: "/analytics",
    icon: ChartNoAxesColumnDecreasing,
  },
  {
    title: "Campaigns",
    url: "/campaigns",
    icon: Calendar,
  },
];

const footerItems = [
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
  {
    title: "Connected Apps",
    url: "/connected-apps",
    icon: Blocks,
  },
  {
    title: "Billing",
    url: "/billing",
    icon: CreditCard,
  },
  {
    title: "Help",
    url: "/help",
    icon: HeadphonesIcon,
  },
];
export default function AppSidebar() {
  const path = usePathname();
  return (
    <Sidebar>
      <SidebarHeader>
        <h1 className=" font-bold text-xl">RisinLoop AI</h1>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <CreateCampaignForm>
              <SidebarMenuItem>
                <SidebarMenuButton
                  variant={"default"}
                  className=" mb-2 text-primary hover:bg-primary/10 hover:text-primary"
                >
                  <span className="bg-primary text-primary-foreground h-5 w-5 rounded-full flex flex-col items-center justify-center">
                    <Plus className=" h-3 w-3" />
                  </span>
                  <span className="">Create Campaign</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </CreateCampaignForm>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton isActive={path === item.url} asChild>
                    <Link href={item.url}>
                      <item.icon className=" text-muted-foreground" />
                      <span className="">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup />
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          {footerItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                isActive={path === item.url}
                className=" text-muted-foreground"
                asChild
              >
                <Link href={item.url}>
                  <item.icon />
                  <span className=" ">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
        <UserDialog />
      </SidebarFooter>
    </Sidebar>
  );
}
