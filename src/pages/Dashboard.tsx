import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, CheckCheck, Inbox, LogOut, MailOpen } from "lucide-react";
import { useNavigate } from "react-router";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { site } from "@/data/personal";
import { cn } from "@/lib/utils";

const STATUS_LABEL = {
  new: "New",
  read: "Read",
  archived: "Archived",
} as const;

const STATUS_TONE = {
  new: "bg-primary/10 text-primary",
  read: "bg-slate-100 text-ink-soft",
  archived: "bg-slate-100 text-ink-muted",
} as const;

export default function Dashboard() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const messages = useQuery(api.contact.listMessages);
  const setStatus = useMutation(api.contact.setMessageStatus);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const unread = messages?.filter((m) => m.status === "new").length ?? 0;

  return (
    <main className="min-h-screen px-5 py-10 sm:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Private — {site.name}'s inbox
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              Contact Inbox
              {unread > 0 && (
                <span className="ml-3 align-middle rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                  {unread} new
                </span>
              )}
            </h1>
          </div>
          <div className="flex items-center gap-3 self-start">
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer gap-2"
              onClick={() => navigate("/")}
            >
              <ArrowLeft className="size-4" />
              View site
            </Button>
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer gap-2"
              onClick={handleSignOut}
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          </div>
        </header>

        <div className="mt-8">
          {messages === undefined ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl border border-ink/8 bg-white/50"
                />
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="glass rounded-3xl p-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/80 bg-white/70 text-primary">
                <Inbox className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-lg font-semibold tracking-tight">
                No messages yet
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Submissions from the contact form on the public site will
                appear here, with their email-notification status recorded
                independently.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {messages.map((message) => (
                <li
                  key={message._id}
                  className={cn(
                    "glass rounded-3xl p-6 transition-opacity",
                    message.status === "archived" && "opacity-60",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-base font-semibold tracking-tight">
                          {message.subject}
                        </h2>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            STATUS_TONE[message.status],
                          )}
                        >
                          {STATUS_LABEL[message.status]}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {message.name} · {message.email}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(message.createdAt)}
                    </p>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-foreground/80">
                    {message.message}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/8 pt-4">
                    <p className="text-[11.5px] text-muted-foreground">
                      Notification:{" "}
                      <span className="font-medium">
                        {message.emailStatus === "sent"
                          ? "email sent"
                          : message.emailStatus === "failed"
                            ? "email failed"
                            : "email not configured"}
                      </span>
                    </p>
                    <div className="flex gap-2">
                      {message.status !== "read" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="cursor-pointer gap-1.5"
                          onClick={() =>
                            setStatus({ id: message._id, status: "read" })
                          }
                        >
                          <MailOpen className="size-3.5" />
                          Mark read
                        </Button>
                      )}
                      {message.status !== "archived" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="cursor-pointer gap-1.5"
                          onClick={() =>
                            setStatus({ id: message._id, status: "archived" })
                          }
                        >
                          <CheckCheck className="size-3.5" />
                          Archive
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
