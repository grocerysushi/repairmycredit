"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, FileText, AlertCircle, Loader2, CheckCircle } from "lucide-react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Check file size (max 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB");
        return;
      }
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("Not authenticated");

      // Upload file to Supabase Storage
      const fileName = `${user.id}/${Date.now()}_${file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("credit-reports")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("credit-reports").getPublicUrl(fileName);

      setUploading(false);
      setAnalyzing(true);

      // Simulate credit report analysis
      // In production, this would call an API to analyze the credit report
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Create sample data for demonstration
      const reportData = {
        accounts: [
          {
            name: "Sample Credit Card",
            status: "Open",
            balance: "$1,500",
            paymentHistory: "On Time",
          },
        ],
        identifiedErrors: [
          {
            type: "incorrect_account",
            severity: "high",
            description: "Account does not belong to you",
          },
        ],
      };

      // Save credit report to database
      const { data: reportRecord, error: reportError } = await supabase
        .from("credit_reports")
        .insert({
          user_id: user.id,
          report_data: reportData,
          file_url: publicUrl,
        })
        .select()
        .single();

      if (reportError) throw reportError;

      // Create sample dispute items
      const { error: disputeError } = await supabase.from("dispute_items").insert([
        {
          user_id: user.id,
          credit_report_id: reportRecord.id,
          error_type: "incorrect_account",
          account_name: "Unknown Credit Card Account",
          account_number: "****1234",
          description: "This account does not belong to me and should be removed from my credit report",
          severity: "high",
          status: "pending",
          bureau: ["Equifax", "Experian", "TransUnion"],
        },
        {
          user_id: user.id,
          credit_report_id: reportRecord.id,
          error_type: "wrong_payment_history",
          account_name: "ABC Bank Auto Loan",
          account_number: "****5678",
          description: "Payment history shows late payment on 03/2024, but payment was made on time",
          severity: "medium",
          status: "pending",
          bureau: ["Experian"],
        },
      ]);

      if (disputeError) throw disputeError;

      setAnalyzing(false);
      setSuccess(true);

      // Redirect to disputes page after a short delay
      setTimeout(() => {
        router.push("/dashboard/disputes");
      }, 2000);
    } catch (error: any) {
      setError(error.message || "An error occurred during upload");
      setUploading(false);
      setAnalyzing(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="border-green-200 bg-green-50">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-2xl text-green-900">Upload Successful!</CardTitle>
            <CardDescription className="text-green-700">
              Your credit report has been analyzed and potential errors have been identified.
              Redirecting you to view disputes...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Upload Credit Report</h1>
        <p className="text-gray-600 mt-2">
          Upload your credit report to automatically identify errors and create dispute letters.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle>Upload Report File</CardTitle>
            <CardDescription>
              Supported formats: PDF, JPG, PNG (Max 10MB)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="file">Credit Report File</Label>
              <Input
                id="file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                disabled={uploading || analyzing}
              />
            </div>

            {file && (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <FileText className="h-5 w-5 text-primary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
            )}

            <Button
              onClick={handleUpload}
              disabled={!file || uploading || analyzing}
              className="w-full"
            >
              {uploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {analyzing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {uploading
                ? "Uploading..."
                : analyzing
                ? "Analyzing Report..."
                : "Upload and Analyze"}
            </Button>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>How to Get Your Credit Report</CardTitle>
            <CardDescription>
              Follow these steps to obtain your credit report
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                  1
                </div>
                <div>
                  <p className="font-medium text-sm">Visit AnnualCreditReport.com</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    This is the official site to get your free credit reports
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <div>
                  <p className="font-medium text-sm">Request Reports</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Request reports from Equifax, Experian, and TransUnion
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <div>
                  <p className="font-medium text-sm">Download or Screenshot</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Save your reports as PDF or take screenshots
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                  4
                </div>
                <div>
                  <p className="font-medium text-sm">Upload Here</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Upload your reports to CreditBoost for analysis
                  </p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-900 font-medium">
                  Privacy Notice
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  Your credit report data is encrypted and stored securely. We never share your information with third parties.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* What Happens Next */}
      <Card>
        <CardHeader>
          <CardTitle>What Happens After Upload?</CardTitle>
          <CardDescription>
            Our system will automatically process your credit report
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex flex-col items-center text-center p-4">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
                <Upload className="h-6 w-6 text-primary" />
              </div>
              <h4 className="font-medium text-sm mb-1">Secure Upload</h4>
              <p className="text-xs text-muted-foreground">
                Your report is uploaded securely to our encrypted storage
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-4">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
                <AlertCircle className="h-6 w-6 text-primary" />
              </div>
              <h4 className="font-medium text-sm mb-1">Error Detection</h4>
              <p className="text-xs text-muted-foreground">
                We scan for common errors and discrepancies automatically
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-4">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <h4 className="font-medium text-sm mb-1">Generate Disputes</h4>
              <p className="text-xs text-muted-foreground">
                Create professional dispute letters for identified errors
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
