import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { FileText, TrendingUp, Clock, CheckCircle, AlertCircle, ArrowRight, Upload } from "lucide-react";
import { calculateDaysRemaining } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Fetch user data
  const { data: disputes } = await supabase
    .from("dispute_items")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const { data: bureauTracking } = await supabase
    .from("bureau_tracking")
    .select("*")
    .eq("user_id", user.id)
    .order("dispute_date", { ascending: false });

  const { data: improvementPlans } = await supabase
    .from("improvement_plans")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  const { data: creditReports } = await supabase
    .from("credit_reports")
    .select("*")
    .eq("user_id", user.id)
    .order("upload_date", { ascending: false })
    .limit(1);

  const totalDisputes = disputes?.length || 0;
  const activeDisputes = disputes?.filter((d) => d.status === "submitted" || d.status === "in_review").length || 0;
  const resolvedDisputes = disputes?.filter((d) => d.status === "resolved").length || 0;
  const pendingActions = bureauTracking?.filter((b) => {
    const daysRemaining = calculateDaysRemaining(b.dispute_date, 30);
    return daysRemaining > 0 && b.status !== "resolved";
  }).length || 0;

  const hasUploadedReport = (creditReports?.length || 0) > 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome back! Here's an overview of your credit improvement journey.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Disputes</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDisputes}</div>
            <p className="text-xs text-muted-foreground">
              {activeDisputes} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Disputes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeDisputes}</div>
            <p className="text-xs text-muted-foreground">
              In progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resolvedDisputes}</div>
            <p className="text-xs text-muted-foreground">
              Successfully resolved
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Actions</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingActions}</div>
            <p className="text-xs text-muted-foreground">
              Require attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Get Started Section */}
      {!hasUploadedReport && (
        <Card className="bg-gradient-to-r from-primary/10 to-blue-50 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              Get Started with Your Credit Report
            </CardTitle>
            <CardDescription>
              Upload or input your credit report to begin identifying errors and creating dispute letters.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/upload">
              <Button className="gap-2">
                Upload Credit Report
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Disputes */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Disputes</CardTitle>
              <Link href="/dashboard/disputes">
                <Button variant="ghost" size="sm">
                  View all
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
            <CardDescription>
              Track your latest dispute submissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            {disputes && disputes.length > 0 ? (
              <div className="space-y-4">
                {disputes.slice(0, 3).map((dispute) => (
                  <div
                    key={dispute.id}
                    className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-sm">{dispute.account_name}</p>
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
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {dispute.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        {dispute.bureau.map((bureau) => (
                          <Badge key={bureau} variant="outline" className="text-xs">
                            {bureau}
                          </Badge>
                        ))}
                      </div>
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
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">No disputes yet</p>
                <p className="text-xs mt-1">Start by uploading your credit report</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Improvement Plan */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Improvement Plan</CardTitle>
              <Link href="/dashboard/improvement">
                <Button variant="ghost" size="sm">
                  View plan
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
            <CardDescription>
              Your personalized credit improvement roadmap
            </CardDescription>
          </CardHeader>
          <CardContent>
            {improvementPlans && improvementPlans.length > 0 ? (
              <div className="space-y-4">
                {improvementPlans[0] && (
                  <>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium">Overall Progress</p>
                        <p className="text-sm text-muted-foreground">
                          {improvementPlans[0].progress}%
                        </p>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${improvementPlans[0].progress}%` }}
                        />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium">Active Goals</h4>
                      {improvementPlans[0].recommendations &&
                        (improvementPlans[0].recommendations as any[])
                          .filter((r: any) => !r.completed)
                          .slice(0, 3)
                          .map((rec: any, index: number) => (
                            <div
                              key={index}
                              className="flex items-start gap-3 p-3 border rounded-lg"
                            >
                              <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-primary" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium">{rec.title}</p>
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {rec.description}
                                </p>
                              </div>
                            </div>
                          ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">No improvement plan yet</p>
                <p className="text-xs mt-1">We'll create one based on your credit report</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common tasks to manage your credit improvement
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/dashboard/upload" className="block">
              <Button variant="outline" className="w-full justify-start h-auto py-4">
                <div className="flex items-start gap-3">
                  <Upload className="h-5 w-5 mt-0.5 text-primary" />
                  <div className="text-left">
                    <p className="font-medium">Upload Report</p>
                    <p className="text-xs text-muted-foreground">
                      Add a new credit report
                    </p>
                  </div>
                </div>
              </Button>
            </Link>
            <Link href="/dashboard/disputes/new" className="block">
              <Button variant="outline" className="w-full justify-start h-auto py-4">
                <div className="flex items-start gap-3">
                  <FileText className="h-5 w-5 mt-0.5 text-primary" />
                  <div className="text-left">
                    <p className="font-medium">New Dispute</p>
                    <p className="text-xs text-muted-foreground">
                      Create a dispute letter
                    </p>
                  </div>
                </div>
              </Button>
            </Link>
            <Link href="/dashboard/improvement" className="block">
              <Button variant="outline" className="w-full justify-start h-auto py-4">
                <div className="flex items-start gap-3">
                  <TrendingUp className="h-5 w-5 mt-0.5 text-primary" />
                  <div className="text-left">
                    <p className="font-medium">View Plan</p>
                    <p className="text-xs text-muted-foreground">
                      Check improvement goals
                    </p>
                  </div>
                </div>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
