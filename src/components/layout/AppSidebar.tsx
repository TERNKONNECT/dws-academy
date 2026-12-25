import {
  LayoutDashboard,
  BookOpen,
  Users,
  BarChart3,
  Settings,
  ShieldCheck,
  UserCircle,
  GraduationCap,
  Layers,
  Landmark,
  MessageSquareText,
  Image,
  Wallet,
  MessageSquare,
  Mail,
  ShoppingBag,
  Handshake,
  Ticket,
  Video,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";

const adminNavItems = [
  { title: "Profile", url: "/dashboard/profile", icon: UserCircle },
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Instructors", url: "/dashboard/instructors", icon: ShieldCheck },
  { title: "Courses", url: "/dashboard/courses", icon: BookOpen },
  { title: "Programme learners", url: "/dashboard/programme-learners", icon: GraduationCap },
  { title: "Programme modules", url: "/dashboard/programme-modules", icon: Layers },
  { title: "Bank transfers", url: "/dashboard/bank-transfers", icon: Landmark },
  { title: "Feedback", url: "/dashboard/feedback", icon: MessageSquareText },
  { title: "Partner enquiries", url: "/dashboard/partners", icon: Handshake },
  { title: "Sponsor codes", url: "/dashboard/coupons", icon: Ticket },
  { title: "Webinar", url: "/dashboard/webinar", icon: Video },
  { title: "Users", url: "/dashboard/users", icon: Users },
  { title: "Analytics", url: "/dashboard/analytics", icon: BarChart3 },
  { title: "Revenue", url: "/dashboard/revenue", icon: Wallet },
  { title: "Newsletter", url: "/dashboard/newsletter", icon: Mail },
  { title: "Book Preorders", url: "/dashboard/book-preorders", icon: ShoppingBag },
];

const operatorNavItems = [
  { title: "Profile", url: "/dashboard/profile", icon: UserCircle },
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Courses", url: "/dashboard/courses", icon: BookOpen },
  { title: "Programme learners", url: "/dashboard/programme-learners", icon: GraduationCap },
  { title: "Users", url: "/dashboard/users", icon: Users },
];

const superAdminNavItems = [
  { title: "Profile", url: "/dashboard/profile", icon: UserCircle },
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Instructors", url: "/dashboard/instructors", icon: ShieldCheck },
  { title: "Courses", url: "/dashboard/courses", icon: BookOpen },
  { title: "Programme learners", url: "/dashboard/programme-learners", icon: GraduationCap },
  { title: "Programme modules", url: "/dashboard/programme-modules", icon: Layers },
  { title: "Bank transfers", url: "/dashboard/bank-transfers", icon: Landmark },
  { title: "Feedback", url: "/dashboard/feedback", icon: MessageSquareText },
  { title: "Partner enquiries", url: "/dashboard/partners", icon: Handshake },
  { title: "Sponsor codes", url: "/dashboard/coupons", icon: Ticket },
  { title: "Webinar", url: "/dashboard/webinar", icon: Video },
  { title: "Events & Gallery", url: "/dashboard/events-gallery", icon: Image },
  { title: "Testimonials", url: "/dashboard/testimonials", icon: MessageSquare },
  { title: "Our Team", url: "/dashboard/faculty", icon: GraduationCap },
  { title: "Users", url: "/dashboard/users", icon: Users },
  { title: "Analytics", url: "/dashboard/analytics", icon: BarChart3 },
  { title: "Revenue", url: "/dashboard/revenue", icon: Wallet },
  { title: "Newsletter", url: "/dashboard/newsletter", icon: Mail },
  { title: "Book Preorders", url: "/dashboard/book-preorders", icon: ShoppingBag },
];

const secondaryItems = [
  { title: "Settings", url: "/dashboard/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super-admin";
  const isAdmin = user?.role === "admin";

  const navItems = isSuperAdmin 
    ? superAdminNavItems 
    : isAdmin ? adminNavItems : operatorNavItems;

  const isActive = (path: string) =>
    location.pathname === path ||
    (path !== "/dashboard" && location.pathname.startsWith(path));

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div>
              <span className="text-lg font-bold text-sidebar-foreground">
                SOEA Admin
              </span>
              {isSuperAdmin && (
                <p className="text-xs text-sidebar-foreground/50">Super Admin</p>
              )}
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <NavLink
                      to={item.url}
                      end={item.url === "/dashboard"}
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {secondaryItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <NavLink
                      to={item.url}
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className={collapsed ? "flex justify-center" : "flex items-center justify-between"}>
          {!collapsed && (
            <p className="text-xs text-sidebar-foreground/50">© 2026 SOEA</p>
          )}
          <ThemeToggle className="text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent h-8 w-8" />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
