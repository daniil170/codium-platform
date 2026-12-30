import { PlatformShell } from "@/components/PlatformShell";
import { UserProvider } from "@/components/UserProvider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <PlatformShell>{children}</PlatformShell>
    </UserProvider>
  );
}
