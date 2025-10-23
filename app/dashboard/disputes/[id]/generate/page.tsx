"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Download, Send, CheckCircle } from "lucide-react";
import { generateDisputeLetter, bureauMailingInfo } from "@/lib/dispute-letter-templates";
import type { Bureau, DisputeItem, Profile } from "@/types";
import jsPDF from "jspdf";

export default function GenerateLetterPage() {
  const params = useParams();
  const router = useRouter();
  const [dispute, setDispute] = useState<DisputeItem | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedBureaus, setSelectedBureaus] = useState<Bureau[]>([]);
  const [letterContent, setLetterContent] = useState<Record<Bureau, string>>({} as any);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      // Load dispute
      const { data: disputeData } = await supabase
        .from("dispute_items")
        .select("*")
        .eq("id", params.id as string)
        .single();

      if (disputeData) {
        setDispute(disputeData as DisputeItem);
        setSelectedBureaus(disputeData.bureau as Bureau[]);
      }

      // Load or create profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (profileData) {
        setProfile(profileData as Profile);
      } else {
        // Create empty profile if doesn't exist
        const { data: newProfile } = await supabase
          .from("profiles")
          .insert({ user_id: user.id })
          .select()
          .single();
        setProfile(newProfile as Profile);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateLetters = async () => {
    if (!dispute || !profile) return;

    setGenerating(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("Not authenticated");

      // Generate letters for each bureau
      const letters: Record<Bureau, string> = {} as any;
      for (const bureau of selectedBureaus) {
        const content = generateDisputeLetter({ dispute, profile, bureau });
        letters[bureau] = content;
      }

      setLetterContent(letters);

      // Save letters to database
      const letterRecords = selectedBureaus.map((bureau) => ({
        user_id: user.id,
        dispute_item_id: dispute.id,
        bureau,
        letter_content: letters[bureau],
      }));

      const { data: savedLetters, error: letterError } = await supabase
        .from("dispute_letters")
        .insert(letterRecords)
        .select();

      if (letterError) throw letterError;

      // Update dispute status
      await supabase
        .from("dispute_items")
        .update({ status: "submitted" })
        .eq("id", dispute.id);

      // Create bureau tracking records
      if (savedLetters) {
        const trackingRecords = savedLetters.map((letter) => ({
          user_id: user.id,
          dispute_letter_id: letter.id,
          bureau_name: letter.bureau,
          status: "submitted",
        }));

        await supabase.from("bureau_tracking").insert(trackingRecords);
      }

      setSuccess(true);
    } catch (error) {
      console.error("Error generating letters:", error);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPDF = async (bureau: Bureau) => {
    if (!letterContent[bureau] || !profile) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - 2 * margin;

    // Add letter content
    const lines = doc.splitTextToSize(letterContent[bureau], maxWidth);
    doc.setFontSize(11);
    doc.text(lines, margin, margin);

    // Save PDF
    doc.save(`dispute-letter-${bureau.toLowerCase()}-${Date.now()}.pdf`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <Card className="border-green-200 bg-green-50">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-2xl text-green-900">Letters Generated Successfully!</CardTitle>
            <CardDescription className="text-green-700">
              Your dispute letters have been created for {selectedBureaus.join(", ")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {selectedBureaus.map((bureau) => (
                <div
                  key={bureau}
                  className="flex items-center justify-between p-4 bg-white border border-green-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium">{bureau}</p>
                    <p className="text-sm text-muted-foreground">
                      Letter ready for download
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadPDF(bureau)}
                    className="gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </Button>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t">
              <Button
                onClick={() => router.push("/dashboard/disputes")}
                className="w-full"
              >
                Return to Disputes
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <Card>
          <CardHeader>
            <CardTitle>Next Steps</CardTitle>
            <CardDescription>
              Follow these steps to submit your dispute letters
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                  1
                </div>
                <div>
                  <p className="font-medium text-sm">Download PDFs</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Download the dispute letter for each bureau
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <div>
                  <p className="font-medium text-sm">Print and Sign</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Print each letter and sign it with your signature
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <div>
                  <p className="font-medium text-sm">Mail via Certified Mail</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Send via USPS Certified Mail with Return Receipt for tracking
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                  4
                </div>
                <div>
                  <p className="font-medium text-sm">Track Response</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Bureaus must respond within 30 days - track progress in your dashboard
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bureau Addresses */}
        <Card>
          <CardHeader>
            <CardTitle>Mailing Addresses</CardTitle>
            <CardDescription>
              Use these addresses to mail your dispute letters
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {selectedBureaus.map((bureau) => (
                <div key={bureau} className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">{bureau}</h4>
                  <p className="text-xs text-muted-foreground whitespace-pre-line">
                    {bureauMailingInfo[bureau].address}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!dispute || !profile) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="text-center py-16">
            <p className="text-muted-foreground">Dispute not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Generate Dispute Letters</h1>
        <p className="text-gray-600 mt-2">
          Create professionally formatted dispute letters for credit bureaus
        </p>
      </div>

      {/* Dispute Details */}
      <Card>
        <CardHeader>
          <CardTitle>Dispute Details</CardTitle>
          <CardDescription>
            Review the information that will be included in your letters
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-1">Account Name</p>
            <p className="text-sm text-muted-foreground">{dispute.account_name}</p>
          </div>

          {dispute.account_number && (
            <div>
              <p className="text-sm font-medium mb-1">Account Number</p>
              <p className="text-sm text-muted-foreground">{dispute.account_number}</p>
            </div>
          )}

          <div>
            <p className="text-sm font-medium mb-1">Error Type</p>
            <Badge variant="outline">{dispute.error_type.replace(/_/g, " ")}</Badge>
          </div>

          <div>
            <p className="text-sm font-medium mb-1">Description</p>
            <p className="text-sm text-muted-foreground">{dispute.description}</p>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Target Bureaus</p>
            <div className="flex flex-wrap gap-2">
              {dispute.bureau.map((bureau) => (
                <Badge key={bureau} variant="default">
                  {bureau}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Check */}
      {(!profile.full_name || !profile.address) && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-900">Complete Your Profile</CardTitle>
            <CardDescription className="text-yellow-700">
              To generate accurate dispute letters, please complete your profile information first.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard/settings")}
            >
              Go to Settings
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Generate Letters */}
      <Card>
        <CardHeader>
          <CardTitle>Generate Letters</CardTitle>
          <CardDescription>
            Create dispute letters for the selected credit bureaus
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-900">
              <strong>What happens next:</strong> We'll generate professionally formatted dispute
              letters following FCRA guidelines. You'll need to download, print, sign, and mail them
              via certified mail to ensure proper tracking.
            </p>
          </div>

          <Button
            onClick={handleGenerateLetters}
            disabled={generating || !profile.full_name || !profile.address}
            className="w-full"
            size="lg"
          >
            {generating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {generating ? "Generating Letters..." : "Generate Dispute Letters"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
