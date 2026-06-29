import {
  Stethoscope,
  Pill,
  Building2,
  Microscope,
  Package,
  ArrowRight,
  Shield,
  Zap,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#0891B2] rounded-lg flex items-center justify-center">
              <Pill className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">RxLink</span>
          </div>
          <div className="flex items-center gap-3">
            <a href="/auth/login">
              <Button variant="ghost" className="text-gray-600">
                Sign In
              </Button>
            </a>
            <a href="/auth/login">
              <Button className="bg-[#0891B2] hover:bg-[#0E7490] text-white">
                Get Started
              </Button>
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-[#0891B2]/10 text-[#0891B2] px-3 py-1 rounded-full text-sm font-medium mb-6">
            <Zap className="w-3.5 h-3.5" />
            Digital Prescription Platform
          </div>
          <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
            The prescription engine that connects{" "}
            <span className="text-[#0891B2]">everyone in healthcare</span>
          </h1>
          <p className="text-xl text-gray-500 leading-relaxed mb-8 max-w-2xl">
            RxLink connects Doctors, Patients, Pharmacies, Diagnostic Centers,
            and Surgical Suppliers through a single digital prescription engine.
            Create, approve, and fulfill prescriptions — all in one place.
          </p>
          <div className="flex items-center gap-4">
            <a href="/auth/login">
              <Button
                size="lg"
                className="bg-[#0891B2] hover:bg-[#0E7490] text-white h-12 px-8 text-base"
              >
                Start for Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            How it works
          </h2>
          <p className="text-gray-500 mb-12 max-w-xl">
            A simple three-step process that replaces paper prescriptions with a
            seamless digital workflow.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-6 border border-gray-100">
              <div className="w-10 h-10 bg-[#0891B2]/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-[#0891B2] font-bold">1</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Doctor prescribes
              </h3>
              <p className="text-gray-500 text-sm">
                Doctors create digital prescriptions with medicine details,
                dosage, and duration — directly from their dashboard.
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 border border-gray-100">
              <div className="w-10 h-10 bg-[#0891B2]/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-[#0891B2] font-bold">2</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Patient approves
              </h3>
              <p className="text-gray-500 text-sm">
                Patients review their prescription, accept or decline, and
                choose a pharmacy based on price and proximity.
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 border border-gray-100">
              <div className="w-10 h-10 bg-[#0891B2]/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-[#0891B2] font-bold">3</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Pharmacy fulfills
              </h3>
              <p className="text-gray-500 text-sm">
                Pharmacies receive the order, confirm availability, and prepare
                the prescription for pickup or delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Portals */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Five portals, one platform
          </h2>
          <p className="text-gray-500 mb-12 max-w-xl">
            Each stakeholder gets a tailored dashboard designed for their
            specific workflow.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Stethoscope,
                title: "Doctors",
                desc: "Manage patients, schedules, create prescriptions, and track treatment history.",
              },
              {
                icon: Pill,
                title: "Patients",
                desc: "Review prescriptions, choose pharmacies, and maintain a complete health wallet.",
              },
              {
                icon: Building2,
                title: "Pharmacies",
                desc: "Manage inventory, receive orders, and track monthly business performance.",
              },
              {
                icon: Microscope,
                title: "Diagnostic Centers",
                desc: "Process lab orders, upload reports, and coordinate with doctors.",
              },
              {
                icon: Package,
                title: "Surgical Suppliers",
                desc: "Manage surgical inventory and fulfill orders from pharmacies.",
              },
            ].map((portal) => (
              <div
                key={portal.title}
                className="rounded-xl border border-gray-100 p-6 hover:border-[#0891B2]/30 hover:shadow-sm transition-all"
              >
                <portal.icon className="w-8 h-8 text-[#0891B2] mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">
                  {portal.title}
                </h3>
                <p className="text-gray-500 text-sm">{portal.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust section */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <Shield className="w-6 h-6 text-[#0891B2] mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  HIPAA-Ready
                </h3>
                <p className="text-gray-500 text-sm">
                  Built with security-first architecture to protect sensitive
                  health data.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Zap className="w-6 h-6 text-[#0891B2] mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Real-time
                </h3>
                <p className="text-gray-500 text-sm">
                  Instant prescription delivery and status updates across all
                  parties.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Globe className="w-6 h-6 text-[#0891B2] mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Multi-role
                </h3>
                <p className="text-gray-500 text-sm">
                  One account, multiple roles. Switch between Doctor and Patient
                  views instantly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to modernize your practice?
          </h2>
          <p className="text-gray-500 mb-8 max-w-lg mx-auto">
            Join RxLink and experience the future of digital prescriptions.
          </p>
          <a href="/auth/login">
            <Button
              size="lg"
              className="bg-[#0891B2] hover:bg-[#0E7490] text-white h-12 px-8 text-base"
            >
              Get Started — It&apos;s Free
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-[#0891B2] rounded flex items-center justify-center">
              <Pill className="w-3.5 h-3.5 text-white" />
            </div>
            <span>RxLink</span>
          </div>
          <span>&copy; {new Date().getFullYear()} RxLink. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
