import { AppShell } from '@/components/AppShell';
import { OnboardingGate } from '@/components/OnboardingGate';

export default function CbtLayout({ children }: { children: React.ReactNode }) {
  return (
    <OnboardingGate>
      <AppShell>{children}</AppShell>
    </OnboardingGate>
  );
}
