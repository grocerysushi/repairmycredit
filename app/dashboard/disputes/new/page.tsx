"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertCircle } from "lucide-react";
import type { Bureau, ErrorType, Severity } from "@/types";

export default function NewDisputePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    account_name: "",
    account_number: "",
    error_type: "incorrect_account" as ErrorType,
    description: "",
    severity: "medium" as Severity,
    bureaus: [] as Bureau[],
  });
  const supabase = createClient();

  const errorTypes: { value: ErrorType; label: string }[] = [
    { value: "incorrect_account", label: "Incorrect Account" },
    { value: "wrong_payment_history", label: "Wrong Payment History" },
    { value: "outdated_information", label: "Outdated Information" },
    { value: "identity_error", label: "Identity Error" },
    { value: "duplicate_account", label: "Duplicate Account" },
    { value: "incorrect_balance", label: "Incorrect Balance" },
    { value: "other", label: "Other" },
  ];

  const bureauOptions: Bureau[] = ["Equifax", "Experian", "TransUnion"];

  const toggleBureau = (bureau: Bureau) => {
    if (formData.bureaus.includes(bureau)) {
      setFormData({
        ...formData,
        bureaus: formData.bureaus.filter((b) => b !== bureau),
      });
    } else {
      setFormData({
        ...formData,
        bureaus: [...formData.bureaus, bureau],
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (formData.bureaus.length === 0) {
      setError("Please select at least one credit bureau");
      setLoading(false);
      return;
    }

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("Not authenticated");

      const { data, error: insertError } = await supabase
        .from("dispute_items")
        .insert({
          user_id: user.id,
          account_name: formData.account_name,
          account_number: formData.account_number || null,
          error_type: formData.error_type,
          description: formData.description,
          severity: formData.severity,
          bureau: formData.bureaus,
          status: "pending",
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Redirect to generate letters page
      router.push(`/dashboard/disputes/${data.id}/generate`);
    } catch (error: any) {
      setError(error.message || "An error occurred while creating the dispute");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Create New Dispute</h1>
        <p className="text-gray-600 mt-2">
          Manually add a dispute item to generate letters for credit bureaus
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dispute Details</CardTitle>
          <CardDescription>
            Provide information about the error on your credit report
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="account_name">Account Name *</Label>
              <Input
                id="account_name"
                value={formData.account_name}
                onChange={(e) =>
                  setFormData({ ...formData, account_name: e.target.value })
                }
                placeholder="e.g., ABC Credit Card, XYZ Bank Auto Loan"
                required
              />
              <p className="text-xs text-muted-foreground">
                The name of the account or creditor with the error
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="account_number">Account Number (Optional)</Label>
              <Input
                id="account_number"
                value={formData.account_number}
                onChange={(e) =>
                  setFormData({ ...formData, account_number: e.target.value })
                }
                placeholder="e.g., ****1234"
              />
              <p className="text-xs text-muted-foreground">
                Last 4 digits or masked account number
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="error_type">Error Type *</Label>
              <select
                id="error_type"
                value={formData.error_type}
                onChange={(e) =>
                  setFormData({ ...formData, error_type: e.target.value as ErrorType })
                }
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                required
              >
                {errorTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe the error in detail. For example: 'This account does not belong to me and should be removed from my credit report. I have never had an account with this creditor.'"
                required
                className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
              <p className="text-xs text-muted-foreground">
                Explain why this information is incorrect and how it should be corrected
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="severity">Severity *</Label>
              <select
                id="severity"
                value={formData.severity}
                onChange={(e) =>
                  setFormData({ ...formData, severity: e.target.value as Severity })
                }
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                required
              >
                <option value="low">Low - Minor impact on score</option>
                <option value="medium">Medium - Moderate impact on score</option>
                <option value="high">High - Significant impact on score</option>
                <option value="critical">Critical - Major impact on score</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>Credit Bureaus *</Label>
              <p className="text-xs text-muted-foreground mb-3">
                Select which credit bureaus show this error on your report
              </p>
              <div className="flex flex-wrap gap-2">
                {bureauOptions.map((bureau) => (
                  <button
                    key={bureau}
                    type="button"
                    onClick={() => toggleBureau(bureau)}
                    className={`px-4 py-2 rounded-lg border-2 transition-all ${
                      formData.bureaus.includes(bureau)
                        ? "border-primary bg-primary text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:border-primary"
                    }`}
                  >
                    {bureau}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {loading ? "Creating..." : "Create Dispute"}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">Tips for Better Results</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-blue-800">
            <li className="flex gap-2">
              <span>•</span>
              <span>Be specific and detailed in your description</span>
            </li>
            <li className="flex gap-2">
              <span>•</span>
              <span>Include dates, amounts, or specific details when possible</span>
            </li>
            <li className="flex gap-2">
              <span>•</span>
              <span>Explain why the information is incorrect</span>
            </li>
            <li className="flex gap-2">
              <span>•</span>
              <span>Select all bureaus that show the error</span>
            </li>
            <li className="flex gap-2">
              <span>•</span>
              <span>Keep a copy of all correspondence for your records</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
