"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, CheckCircle, Circle, Target, Lightbulb, Calendar, Loader2 } from "lucide-react";
import type { ImprovementPlan, Recommendation, Milestone } from "@/types";

export default function ImprovementPage() {
  const [plan, setPlan] = useState<ImprovementPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    loadPlan();
  }, []);

  const loadPlan = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data } = await supabase
        .from("improvement_plans")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (data) {
        setPlan(data as ImprovementPlan);
      }
    } catch (error) {
      console.error("Error loading plan:", error);
    } finally {
      setLoading(false);
    }
  };

  const createDefaultPlan = async () => {
    setCreating(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const defaultRecommendations: Recommendation[] = [
        {
          id: "1",
          category: "payment",
          title: "Set Up Payment Reminders",
          description: "Configure automatic reminders 5 days before each payment due date to ensure on-time payments. Payment history is the most important credit score factor.",
          impact: "high",
          completed: false,
        },
        {
          id: "2",
          category: "utilization",
          title: "Reduce Credit Utilization Below 30%",
          description: "Keep credit card balances below 30% of your credit limits. Ideally, aim for under 10% for the best impact on your score.",
          impact: "high",
          completed: false,
        },
        {
          id: "3",
          category: "payment",
          title: "Pay Down Highest Balance Card",
          description: "Focus on paying down the credit card with the highest balance first to reduce overall utilization quickly.",
          impact: "medium",
          completed: false,
        },
        {
          id: "4",
          category: "age",
          title: "Keep Old Accounts Open",
          description: "Don't close old credit accounts even if you're not using them. Account age contributes 15% to your credit score.",
          impact: "medium",
          completed: false,
        },
        {
          id: "5",
          category: "inquiries",
          title: "Limit New Credit Applications",
          description: "Avoid applying for new credit for the next 6 months. Each hard inquiry can temporarily lower your score.",
          impact: "low",
          completed: false,
        },
        {
          id: "6",
          category: "mix",
          title: "Diversify Credit Types",
          description: "Consider adding a credit builder loan or secured credit card to diversify your credit mix over time.",
          impact: "low",
          completed: false,
        },
      ];

      const defaultMilestones: Milestone[] = [
        {
          id: "1",
          title: "Submit All Dispute Letters",
          description: "Complete and mail dispute letters for all identified errors",
          target_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          completed: false,
        },
        {
          id: "2",
          title: "Achieve 30% Utilization",
          description: "Reduce credit utilization to below 30% on all cards",
          target_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          completed: false,
        },
        {
          id: "3",
          title: "Complete First Dispute Resolution",
          description: "Receive and verify response from at least one credit bureau",
          target_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
          completed: false,
        },
        {
          id: "4",
          title: "3 Months On-Time Payments",
          description: "Make all payments on time for 3 consecutive months",
          target_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
          completed: false,
        },
      ];

      const { data, error } = await supabase
        .from("improvement_plans")
        .insert({
          user_id: user.id,
          title: "Credit Improvement Journey",
          description: "Your personalized plan to boost your credit score through strategic actions and dispute resolutions",
          recommendations: defaultRecommendations,
          milestones: defaultMilestones,
          progress: 0,
          status: "active",
        })
        .select()
        .single();

      if (error) throw error;

      setPlan(data as ImprovementPlan);
    } catch (error) {
      console.error("Error creating plan:", error);
    } finally {
      setCreating(false);
    }
  };

  const toggleRecommendation = async (recId: string) => {
    if (!plan) return;

    const recommendations = [...(plan.recommendations as Recommendation[])];
    const index = recommendations.findIndex((r) => r.id === recId);
    if (index === -1) return;

    recommendations[index].completed = !recommendations[index].completed;

    // Calculate progress
    const completedCount = recommendations.filter((r) => r.completed).length;
    const progress = Math.round((completedCount / recommendations.length) * 100);

    const { error } = await supabase
      .from("improvement_plans")
      .update({ recommendations, progress })
      .eq("id", plan.id);

    if (!error) {
      setPlan({ ...plan, recommendations, progress });
    }
  };

  const toggleMilestone = async (milestoneId: string) => {
    if (!plan) return;

    const milestones = [...(plan.milestones as Milestone[])];
    const index = milestones.findIndex((m) => m.id === milestoneId);
    if (index === -1) return;

    milestones[index].completed = !milestones[index].completed;
    if (milestones[index].completed) {
      milestones[index].completed_date = new Date().toISOString();
    } else {
      milestones[index].completed_date = undefined;
    }

    const { error } = await supabase
      .from("improvement_plans")
      .update({ milestones })
      .eq("id", plan.id);

    if (!error) {
      setPlan({ ...plan, milestones });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Improvement Plan</h1>
          <p className="text-gray-600 mt-2">
            Create a personalized plan to boost your credit score
          </p>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <TrendingUp className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Active Improvement Plan</h3>
            <p className="text-sm text-muted-foreground mb-6 text-center max-w-md">
              Create a personalized improvement plan with actionable steps and milestones to track your credit repair journey.
            </p>
            <Button onClick={createDefaultPlan} disabled={creating} size="lg">
              {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {creating ? "Creating Plan..." : "Create Improvement Plan"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const recommendations = plan.recommendations as Recommendation[];
  const milestones = plan.milestones as Milestone[];
  const completedRecs = recommendations.filter((r) => r.completed).length;
  const completedMilestones = milestones.filter((m) => m.completed).length;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Improvement Plan</h1>
        <p className="text-gray-600 mt-2">
          Track your progress and follow actionable steps to improve your credit
        </p>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Overall Progress
          </CardTitle>
          <CardDescription>
            Your credit improvement journey at a glance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">Action Items Completed</p>
                <p className="text-2xl font-bold">{plan.progress}%</p>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-primary h-3 rounded-full transition-all duration-500"
                  style={{ width: `${plan.progress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {completedRecs} of {recommendations.length} recommendations completed
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-2xl font-bold text-blue-700">{completedRecs}</p>
                <p className="text-sm text-blue-600">Actions Completed</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-2xl font-bold text-green-700">{completedMilestones}</p>
                <p className="text-sm text-green-600">Milestones Achieved</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <p className="text-2xl font-bold text-purple-700">
                  {recommendations.length - completedRecs}
                </p>
                <p className="text-sm text-purple-600">Actions Remaining</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            Action Recommendations
          </CardTitle>
          <CardDescription>
            Follow these steps to improve your credit score
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className={`p-4 border rounded-lg transition-all ${
                  rec.completed ? "bg-gray-50 opacity-75" : "bg-white hover:shadow-md"
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleRecommendation(rec.id)}
                    className="flex-shrink-0 mt-1"
                  >
                    {rec.completed ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <Circle className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4
                        className={`font-medium ${
                          rec.completed ? "line-through text-muted-foreground" : ""
                        }`}
                      >
                        {rec.title}
                      </h4>
                      <Badge
                        variant={
                          rec.impact === "high"
                            ? "destructive"
                            : rec.impact === "medium"
                            ? "warning"
                            : "secondary"
                        }
                      >
                        {rec.impact} impact
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {rec.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{rec.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Milestones */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Milestones
          </CardTitle>
          <CardDescription>
            Track major achievements in your credit journey
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {milestones.map((milestone) => {
              const targetDate = new Date(milestone.target_date);
              const isOverdue = !milestone.completed && targetDate < new Date();

              return (
                <div
                  key={milestone.id}
                  className={`p-4 border rounded-lg ${
                    milestone.completed
                      ? "bg-green-50 border-green-200"
                      : isOverdue
                      ? "bg-red-50 border-red-200"
                      : "bg-white"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleMilestone(milestone.id)}
                      className="flex-shrink-0 mt-1"
                    >
                      {milestone.completed ? (
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      ) : (
                        <Circle className="h-6 w-6 text-gray-400" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <h4
                        className={`font-medium mb-1 ${
                          milestone.completed
                            ? "line-through text-green-700"
                            : isOverdue
                            ? "text-red-700"
                            : ""
                        }`}
                      >
                        {milestone.title}
                      </h4>
                      <p className="text-sm text-muted-foreground mb-2">
                        {milestone.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs">
                        {milestone.completed ? (
                          <Badge variant="success">
                            Completed {new Date(milestone.completed_date!).toLocaleDateString()}
                          </Badge>
                        ) : (
                          <>
                            <Badge variant={isOverdue ? "destructive" : "outline"}>
                              Target: {targetDate.toLocaleDateString()}
                            </Badge>
                            {isOverdue && <span className="text-destructive">Overdue</span>}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="bg-gradient-to-r from-blue-50 to-green-50">
        <CardHeader>
          <CardTitle>Credit Score Factors</CardTitle>
          <CardDescription>
            Understanding what affects your credit score
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-3 bg-white rounded-lg">
              <h4 className="font-medium text-sm mb-1">Payment History (35%)</h4>
              <p className="text-xs text-muted-foreground">
                Most important factor. Always pay on time.
              </p>
            </div>
            <div className="p-3 bg-white rounded-lg">
              <h4 className="font-medium text-sm mb-1">Credit Utilization (30%)</h4>
              <p className="text-xs text-muted-foreground">
                Keep balances below 30% of credit limits.
              </p>
            </div>
            <div className="p-3 bg-white rounded-lg">
              <h4 className="font-medium text-sm mb-1">Credit History Length (15%)</h4>
              <p className="text-xs text-muted-foreground">
                Longer credit history is better.
              </p>
            </div>
            <div className="p-3 bg-white rounded-lg">
              <h4 className="font-medium text-sm mb-1">Credit Mix (10%)</h4>
              <p className="text-xs text-muted-foreground">
                Different types of credit accounts help.
              </p>
            </div>
            <div className="p-3 bg-white rounded-lg">
              <h4 className="font-medium text-sm mb-1">New Credit (10%)</h4>
              <p className="text-xs text-muted-foreground">
                Limit new credit applications.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
