import { auth } from "@/auth";
import { WrapApp } from "@/components/arcade/WrapApp";

interface HomePageProps {
  searchParams: Promise<{ autostart?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [session, params] = await Promise.all([auth(), searchParams]);

  return (
    <WrapApp
      isAuthenticated={Boolean(session?.user)}
      sessionUsername={session?.user?.name ?? null}
      autoStartLive={params.autostart === "1"}
    />
  );
}
