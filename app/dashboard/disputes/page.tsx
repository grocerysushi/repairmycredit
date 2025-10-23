import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { FileText, Plus, Clock, AlertCircle } from "lucide-react";
import { formatDate, calculateDaysRemaining } from "@/lib/utils";
import type { DisputeItem } from "@/types";

export default async function DisputesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: disputes } = await supabase
    .from("dispute_items")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const { data: letters } = await supabase
    .from("dispute_letters")
    .select("*")
    .eq("user_id", user.id);

  const { data: tracking } = await supabase
    .from("bureau_tracking")
    .select("*")
    .eq("user_id", user.id);

  const pendingDisputes = disputes?.filter((d) => d.status === "pending") || [];
  const activeDisputes = disputes?.filter((d) => d.status === "submitted" || d.status === "in_review") || [];
  const resolvedDisputes = disputes?.filter((d) => d.status === "resolved") || [];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Disputes</h1>
          <p className="text-gray-600 mt-2">
            Manage your credit report disputes and track their progress
          </p>
        </div>
        <Link href="/dashboard/disputes/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Dispute
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingDisputes.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Ready to submit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeDisputes.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Under review
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Resolved
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resolvedDisputes.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Successfully completed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Disputes List */}
      {disputes && disputes.length > 0 ? (
        <div className="space-y-6">
          {/* Pending Disputes */}
          {pendingDisputes.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Pending Disputes</h2>
              <div className="space-y-4">
                {pendingDisputes.map((dispute) => (
                  <DisputeCard key={dispute.id} dispute={dispute as DisputeItem} letters={letters} tracking={tracking} />
                ))}
              </div>
            </div>
          )}

          {/* Active Disputes */}
          {activeDisputes.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Active Disputes</h2>
              <div className="space-y-4">
                {activeDisputes.map((dispute) => (
                  <DisputeCard key={dispute.id} dispute={dispute as DisputeItem} letters={letters} tracking={tracking} />
                ))}
              </div>
            </div>
          )}

          {/* Resolved Disputes */}
          {resolvedDisputes.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Resolved Disputes</h2>
              <div className="space-y-4">
                {resolvedDisputes.map((dispute) => (
                  <DisputeCard key={dispute.id} dispute={dispute as DisputeItem} letters={letters} tracking={tracking} />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Disputes Yet</h3>
            <p className="text-sm text-muted-foreground mb-6 text-center max-w-md">
              Upload your credit report to automatically identify errors, or manually create a new dispute.
            </p>
            <div className="flex gap-3">
              <Link href="/dashboard/upload">
                <Button variant="outline">Upload Report</Button>
              </Link>
              <Link href="/dashboard/disputes/new">
                <Button>Create Dispute</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function DisputeCard({
  dispute,
  letters,
  tracking,
}: {
  dispute: DisputeItem;
  letters: any[] | null;
  tracking: any[] | null;
}) {
  const disputeLetters = letters?.filter((l) => l.dispute_item_id === dispute.id) || [];
  const hasLetters = disputeLetters.length > 0;

  // Find tracking for this dispute
  const disputeTracking = tracking?.filter((t) =>
    disputeLetters.some((l) => l.id === t.dispute_letter_id)
  ) || [];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-lg">{dispute.account_name}</CardTitle>
              <Badge
                variant={
                  dispute.severity === "critical"
                    ? "destructive"
                    : dispute.severity === "high"
                    ? "warning"
                    : "secondary"
                }
              >
                {dispute.severity}
              </Badge>
            </div>
            {dispute.account_number && (
              <p className="text-sm text-muted-foreground">
                Account: {dispute.account_number}
              </p>
            )}
          </div>
          <Badge
            variant={
              dispute.status === "resolved"
                ? "success"
                : dispute.status === "rejected"
                ? "destructive"
                : "default"
            }
          >
            {dispute.status}
          </Badge>
        </div>
        <CardDescription className="mt-2">{dispute.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <div className="text-sm">
              <span className="text-muted-foreground">Bureaus:</span>
            </div>
            {dispute.bureau.map((bureau) => (
              <Badge key={bureau} variant="outline">
                {bureau}
              </Badge>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="text-sm">
              <span className="text-muted-foreground">Error Type:</span>
            </div>
            <Badge variant="outline">
              {dispute.error_type.replace(/_/g, " ")}
            </Badge>
          </div>

          {disputeTracking.length > 0 && (
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium mb-3">Bureau Status</h4>
              <div className="space-y-2">
                {disputeTracking.map((track) => {
                  const daysRemaining = calculateDaysRemaining(track.dispute_date, 30);
                  return (
                    <div
                      key={track.id}
                      className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{track.bureau_name}</span>
                        <Badge variant="outline" className="text-xs">
                          {track.status}
                        </Badge>
                      </div>
                      {track.status !== "resolved" && daysRemaining > 0 && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span className="text-xs">{daysRemaining} days left</span>
                        </div>
                      )}
                      {track.status !== "resolved" && daysRemaining === 0 && (
                        <div className="flex items-center gap-1 text-destructive">
                          <AlertCircle className="h-3 w-3" />
                          <span className="text-xs">Response overdue</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            {!hasLetters ? (
              <Link href={`/dashboard/disputes/${dispute.id}/generate`} className="flex-1">
                <Button variant="default" className="w-full" size="sm">
                  Generate Letter
                </Button>
              </Link>
            ) : (
              <Link href={`/dashboard/disputes/${dispute.id}`} className="flex-1">
                <Button variant="outline" className="w-full" size="sm">
                  View Details
                </Button>
              </Link>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
