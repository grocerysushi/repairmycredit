import Link from "next/link";
import { ArrowRight, Shield, FileText, TrendingUp, CheckCircle } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-gray-900">CreditBoost</span>
          </div>
          <div className="flex gap-4">
            <Link
              href="/auth/login"
              className="px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/auth/signup"
              className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              Sign Up
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Take Control of Your
            <span className="text-primary"> Credit Score</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Automated dispute letters, credit error detection, and personalized improvement plans.
            Start repairing your credit today with CreditBoost.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/signup"
              className="px-8 py-4 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 text-lg font-semibold"
            >
              Get Started Free
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="#features"
              className="px-8 py-4 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors border-2 border-gray-200 text-lg font-semibold"
            >
              Learn More
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" className="mt-32 max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
            Everything You Need to Boost Your Credit
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<Shield className="h-10 w-10 text-primary" />}
              title="Credit Report Analysis"
              description="Automatically scan for errors and identify potential disputes"
            />
            <FeatureCard
              icon={<FileText className="h-10 w-10 text-primary" />}
              title="Automated Letters"
              description="Generate legally-compliant dispute letters in seconds"
            />
            <FeatureCard
              icon={<TrendingUp className="h-10 w-10 text-primary" />}
              title="Progress Tracking"
              description="Monitor disputes and track your credit improvement journey"
            />
            <FeatureCard
              icon={<CheckCircle className="h-10 w-10 text-primary" />}
              title="Improvement Plans"
              description="Get personalized action plans tailored to your credit profile"
            />
          </div>
        </div>

        {/* How It Works Section */}
        <div className="mt-32 max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
            How It Works
          </h2>
          <div className="space-y-8">
            <Step
              number={1}
              title="Upload Your Credit Report"
              description="Securely upload or manually input your credit report data"
            />
            <Step
              number={2}
              title="Review Identified Errors"
              description="Our system highlights potential errors and disputes automatically"
            />
            <Step
              number={3}
              title="Generate Dispute Letters"
              description="Create customized, professional letters for each bureau in minutes"
            />
            <Step
              number={4}
              title="Track & Improve"
              description="Monitor responses and follow your personalized improvement plan"
            />
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-32 max-w-3xl mx-auto bg-gradient-to-r from-primary to-blue-600 rounded-2xl p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Start Your Credit Journey?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of young adults taking control of their financial future.
          </p>
          <Link
            href="/auth/signup"
            className="px-8 py-4 bg-white text-primary rounded-lg hover:bg-gray-100 transition-colors inline-flex items-center gap-2 text-lg font-semibold"
          >
            Create Your Free Account
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 mt-32 border-t border-gray-200">
        <div className="text-center text-gray-600">
          <p className="mb-2">
            © 2024 CreditBoost. All rights reserved.
          </p>
          <p className="text-sm">
            Disclaimer: CreditBoost provides tools to help you understand and dispute errors on your credit report.
            We cannot guarantee specific results or credit score improvements.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function Step({ number, title, description }: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-6 items-start">
      <div className="flex-shrink-0 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center text-xl font-bold">
        {number}
      </div>
      <div>
        <h3 className="text-2xl font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-lg">{description}</p>
      </div>
    </div>
  );
}
