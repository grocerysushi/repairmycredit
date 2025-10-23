import type { Bureau, DisputeItem, Profile } from "@/types";

interface LetterData {
  dispute: DisputeItem;
  profile: Profile;
  bureau: Bureau;
}

export function generateDisputeLetter({ dispute, profile, bureau }: LetterData): string {
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const bureauAddresses: Record<Bureau, string> = {
    Equifax: `Equifax Information Services LLC
P.O. Box 740256
Atlanta, GA 30374`,
    Experian: `Experian
P.O. Box 4500
Allen, TX 75013`,
    TransUnion: `TransUnion LLC
Consumer Dispute Center
P.O. Box 2000
Chester, PA 19016`,
  };

  const errorDescriptions: Record<string, string> = {
    incorrect_account: "an account that does not belong to me",
    wrong_payment_history: "incorrect payment history information",
    outdated_information: "information that is outdated and should be removed",
    identity_error: "information that does not match my identity",
    duplicate_account: "a duplicate account listing",
    incorrect_balance: "an incorrect account balance",
    other: "an error",
  };

  const errorDescription = errorDescriptions[dispute.error_type] || "an error";

  return `${profile.full_name || "[Your Name]"}
${profile.address || "[Your Address]"}
${profile.city || "[City]"}, ${profile.state || "[State]"} ${profile.zip_code || "[Zip Code]"}

${today}

${bureauAddresses[bureau]}

RE: Request for Investigation of Credit Report Error

Dear Sir or Madam:

I am writing to dispute ${errorDescription} on my credit report. I have enclosed a copy of my credit report with the item in question circled for your reference.

ACCOUNT DETAILS:
- Account Name: ${dispute.account_name}
${dispute.account_number ? `- Account Number: ${dispute.account_number}` : ""}
- Nature of Dispute: ${dispute.error_type.replace(/_/g, " ")}

DISPUTE EXPLANATION:
${dispute.description}

Under the Fair Credit Reporting Act (FCRA), I request that you conduct a thorough investigation into this matter. This information is inaccurate and is negatively impacting my credit score and my ability to obtain credit.

According to the FCRA, you must investigate this dispute within 30 days of receipt of this letter. If you are unable to verify this information, or if it is found to be inaccurate, incomplete, or unverifiable, please remove it from my credit report immediately.

Please send me written confirmation once this investigation is complete, along with an updated copy of my credit report showing the removal or correction of the disputed information.

I have taken the following steps to attempt to resolve this issue:
1. Reviewed my credit report thoroughly
2. Verified that this information is inaccurate
3. Gathered supporting documentation (if applicable)

${profile.ssn_last_four ? `The last four digits of my Social Security Number are: ${profile.ssn_last_four}` : ""}
${profile.date_of_birth ? `My date of birth is: ${new Date(profile.date_of_birth).toLocaleDateString("en-US")}` : ""}

I expect to receive your response within 30 days as required by law. Please mail your response to the address listed above.

Thank you for your prompt attention to this matter.

Sincerely,

${profile.full_name || "[Your Name]"}

Enclosures:
- Copy of credit report with disputed item highlighted
- Copy of identification (if required)


---
IMPORTANT LEGAL NOTICES:

This letter is sent pursuant to my rights under the Fair Credit Reporting Act (FCRA), 15 U.S.C. § 1681. The FCRA requires credit reporting agencies to conduct a reasonable investigation of disputed information within 30 days.

Under 15 U.S.C. § 1681i(a)(1)(A), upon receiving notice of a dispute from a consumer, you must:
1. Conduct a reasonable reinvestigation to determine whether the disputed information is inaccurate
2. Complete the reinvestigation within 30 days
3. Provide me with written notice of the results
4. Provide me with a free copy of my credit report if the dispute results in any change

This letter serves as formal notice of my dispute. Failure to investigate or respond appropriately may result in a violation of the FCRA.`;
}

export const bureauMailingInfo: Record<Bureau, { address: string; email?: string }> = {
  Equifax: {
    address: `Equifax Information Services LLC
P.O. Box 740256
Atlanta, GA 30374`,
    email: "disputes@equifax.com",
  },
  Experian: {
    address: `Experian
P.O. Box 4500
Allen, TX 75013`,
    email: "disputes@experian.com",
  },
  TransUnion: {
    address: `TransUnion LLC
Consumer Dispute Center
P.O. Box 2000
Chester, PA 19016`,
    email: "disputes@transunion.com",
  },
};
