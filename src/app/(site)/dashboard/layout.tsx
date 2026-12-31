import { DashboardShell } from "@/containers/dashboard/DashboardShell";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
    return <DashboardShell>{children}</DashboardShell>;
}
