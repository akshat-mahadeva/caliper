import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
} from "@/components/ui/sidebar";
import UserDialog from "../user/UserDialog";

export default function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader>
        <h1 className=" font-semibold text-xl">Calender App</h1>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup />
        <SidebarGroup />
      </SidebarContent>
      <SidebarFooter>
        <UserDialog />
      </SidebarFooter>
    </Sidebar>
  );
}
