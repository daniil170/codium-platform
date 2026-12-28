import { PlatformShell } from "@/components/PlatformShell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <PlatformShell>{children}</PlatformShell>;
}
