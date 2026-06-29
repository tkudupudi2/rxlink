"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Pill,
  Stethoscope,
  Building2,
  Microscope,
  Package,
  Calendar,
  Users,
  FileText,
  ClipboardList,
  BarChart3,
  Boxes,
  ShoppingCart,
  FlaskConical,
  Settings,
  LogOut,
  ChevronDown,
  Check,
  CalendarPlus,
  CalendarCheck,
  TestTubes,
  BookOpen,
  Truck,
} from "lucide-react";
import { AccountType, User } from "@/lib/supabase/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

const ACCOUNT_META: Record<
  AccountType,
  { label: string; icon: React.ElementType }
> = {
  doctor: { label: "Doctor", icon: Stethoscope },
  patient: { label: "Patient", icon: Pill },
  pharmacy: { label: "Pharmacy", icon: Building2 },
  diagnostic: { label: "Diagnostic Center", icon: Microscope },
  supplier: { label: "Surgical Supplier", icon: Package },
};

const NAV_ITEMS: Record<
  AccountType,
  { label: string; href: string; icon: React.ElementType }[]
> = {
  doctor: [
    { label: "Schedule", href: "/dashboard/doctor", icon: Calendar },
    { label: "Patients", href: "/dashboard/doctor/patients", icon: Users },
  ],
  patient: [
    {
      label: "Prescriptions",
      href: "/dashboard/patient",
      icon: ClipboardList,
    },
    { label: "History", href: "/dashboard/patient/history", icon: FileText },
    {
      label: "Lab Reports",
      href: "/dashboard/patient/lab-reports",
      icon: FlaskConical,
    },
    {
      label: "Book Appointment",
      href: "/dashboard/patient/book-appointment",
      icon: CalendarPlus,
    },
    {
      label: "Appointments",
      href: "/dashboard/patient/appointments",
      icon: CalendarCheck,
    },
  ],
  pharmacy: [
    { label: "Dashboard", href: "/dashboard/pharmacy", icon: BarChart3 },
    { label: "Inventory", href: "/dashboard/pharmacy/inventory", icon: Boxes },
    {
      label: "Orders",
      href: "/dashboard/pharmacy/orders",
      icon: ShoppingCart,
    },
    {
      label: "Order Supplies",
      href: "/dashboard/pharmacy/order-supplies",
      icon: Truck,
    },
  ],
  diagnostic: [
    { label: "Dashboard", href: "/dashboard/diagnostic", icon: BarChart3 },
    { label: "Lab Orders", href: "/dashboard/diagnostic/orders", icon: TestTubes },
    { label: "Test Catalog", href: "/dashboard/diagnostic/catalog", icon: BookOpen },
  ],
  supplier: [
    { label: "Dashboard", href: "/dashboard/supplier", icon: BarChart3 },
    { label: "Inventory", href: "/dashboard/supplier/inventory", icon: Boxes },
    { label: "Supply Orders", href: "/dashboard/supplier/orders", icon: ShoppingCart },
  ],
};

export function Sidebar({ user }: { user: User }) {
  const pathname = usePathname();
  const router = useRouter();
  const activeType = (user.active_account_type || "patient") as AccountType;
  const meta = ACCOUNT_META[activeType];
  const navItems = NAV_ITEMS[activeType] || [];

  const switchAccount = async (type: AccountType) => {
    if (type === activeType) return;
    await fetch("/api/switch-account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountType: type }),
    });
    router.push(`/dashboard/${type}`);
    router.refresh();
  };

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col">
      {/* Account Switcher */}
      <div className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-9 h-9 bg-[#0891B2]/10 rounded-lg flex items-center justify-center">
              <meta.icon className="w-5 h-5 text-[#0891B2]" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-semibold text-gray-900">
                {meta.label}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {user.account_types.map((type) => {
              const m = ACCOUNT_META[type as AccountType];
              return (
                <DropdownMenuItem
                  key={type}
                  onClick={() => switchAccount(type as AccountType)}
                  className="flex items-center gap-3"
                >
                  <m.icon className="w-4 h-4" />
                  <span className="flex-1">{m.label}</span>
                  {type === activeType && (
                    <Check className="w-4 h-4 text-[#0891B2]" />
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#0891B2]/10 text-[#0891B2]"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Separator />

      {/* Bottom section */}
      <div className="p-3 space-y-1">
        <Link
          href="/dashboard/settings"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            pathname === "/dashboard/settings"
              ? "bg-[#0891B2]/10 text-[#0891B2]"
              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          }`}
        >
          <Settings className="w-5 h-5" />
          Settings
        </Link>
        <a
          href="/auth/logout"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </a>
      </div>

      {/* User info */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-[#0891B2]/10 text-[#0891B2] text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user.name}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
