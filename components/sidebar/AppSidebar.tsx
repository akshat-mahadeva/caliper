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
  Clock,
  CreditCard,
  GitGraph,
  HeadphonesIcon,
  Home,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const items = [
  {
    title: "Home",
    url: "/",
    icon: Home,
  },
  {
    title: "Analytics",
    url: "/analytics",
    icon: GitGraph,
  },
  {
    title: "Productivity",
    url: "/productivity",
    icon: Clock,
  },
  {
    title: "Campaigns",
    url: "/campaigns",
    icon: Calendar,
  },
];

const footerItems = [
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
        <h1 className=" font-bold text-xl">Evently AI</h1>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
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
