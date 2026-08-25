import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";

interface RequireAuthProps {
  children: ReactNode;
  /** When provided, only users whose email is in this list may proceed. */
  allowedEmails?: readonly string[];
}

export function RequireAuth({ children, allowedEmails }: RequireAuthProps) {
  const { isLoading, isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/auth?returnTo=${encodeURIComponent(returnTo)}`}
        replace
      />
    );
  }

  // Owner-only gate: reject users whose email is not in the whitelist.
  if (allowedEmails && user?.email && !allowedEmails.includes(user.email)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
