"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useTranslation, UserRole } from "@/lib/i18n";
import { LUCKNOW_AREA_COORDS } from "@/lib/locations";
import {
  User,
  Store,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Phone,
  Activity,
  Lock,
  Mail,
  MapPin,
  FileBadge,
  AlertCircle,
  UserPlus,
  LogIn,
} from "lucide-react";

type AuthMode = "SIGN_IN" | "REGISTER";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setRole, role: currentRole, login } = useTranslation();

  const initialRoleParam = searchParams.get("role") as UserRole | null;
  const initialModeParam = searchParams.get("mode") as string | null;

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    initialRoleParam && ["citizen", "shopkeeper", "admin"].includes(initialRoleParam)
      ? initialRoleParam
      : currentRole || "citizen"
  );
  const [authMode, setAuthMode] = useState<AuthMode>(
    initialModeParam === "register" ? "REGISTER" : "SIGN_IN"
  );

  // Single designated test/demo profile per role (loaded from DB)
  const [demoCitizen, setDemoCitizen] = useState<{
    id: string;
    name: string;
    age: number;
    category: string;
    phone: string;
    condition: string;
    scheme: string;
    savedTotal: number;
  } | null>(null);
  const [demoStore, setDemoStore] = useState<{
    id: string;
    name: string;
    ownerName: string;
    type: string;
    license: string;
    area: string;
    phone: string;
  } | null>(null);
  const [demoAdmin, setDemoAdmin] = useState<{
    id: string;
    name: string;
    designation: string;
    department: string;
    jurisdiction: string;
  } | null>(null);
  const [loadingProfiles, setLoadingProfiles] = useState(true);

  // Sign In Form State
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  // Citizen Register Form State
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regAge, setRegAge] = useState("32");
  const [regCategory, setRegCategory] = useState("GENERAL");
  const [regIncome, setRegIncome] = useState("");
  const [regDistrict, setRegDistrict] = useState("Lucknow");
  const [regCondition, setRegCondition] = useState("");
  const [regChronic, setRegChronic] = useState(false);

  // Chemist + Store Register Form State
  const [storeName, setStoreName] = useState("");
  const [storeType, setStoreType] = useState<"PRIVATE" | "JAN_AUSHADHI" | "HOSPITAL">("PRIVATE");
  const [storeArea, setStoreArea] = useState("Hazratganj");
  const [storeAddress, setStoreAddress] = useState("");
  const [storeLicense, setStoreLicense] = useState("");
  const [storeHours, setStoreHours] = useState("08:30 AM - 10:00 PM");
  const [storeOpen24x7, setStoreOpen24x7] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginToast, setLoginToast] = useState<string | null>(null);

  const lucknowZones = Object.keys(LUCKNOW_AREA_COORDS);

  useEffect(() => {
    fetch("/api/auth/profiles")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (Array.isArray(data.citizens) && data.citizens[0]) {
            setDemoCitizen(data.citizens[0]);
          }
          if (Array.isArray(data.stores) && data.stores[0]) {
            setDemoStore(data.stores[0]);
          }
          if (Array.isArray(data.admins) && data.admins[0]) {
            setDemoAdmin(data.admins[0]);
          }
        }
      })
      .catch((err) => console.error("Failed to fetch demo profiles:", err))
      .finally(() => setLoadingProfiles(false));
  }, []);

  const redirectForRole = (r: UserRole) => {
    if (r === "shopkeeper") router.push("/shop/dashboard");
    else if (r === "admin") router.push("/admin/heatmap");
    else router.push("/citizen");
  };

  const handleRealLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);

    const roleMap = {
      citizen: "CITIZEN",
      shopkeeper: "SHOPKEEPER",
      admin: "ADMIN",
    } as const;

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier,
          password,
          roleFilter: roleMap[selectedRole],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.user) {
        setAuthError(data.error || "Invalid phone/email or password.");
        return;
      }

      setRole(data.user.role);
      login(data.user);
      setLoginToast(`Welcome back, ${data.user.name}! Redirecting...`);
      setTimeout(() => redirectForRole(data.user.role), 650);
    } catch {
      setAuthError("Unable to sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoRole: "CITIZEN" | "SHOPKEEPER" | "ADMIN") => {
    setAuthError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoRole }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.user) {
        setAuthError(data.error || "Demo login failed.");
        return;
      }
      setRole(data.user.role);
      login(data.user);
      setLoginToast(`Signed in as ${data.user.name}. Redirecting...`);
      setTimeout(() => redirectForRole(data.user.role), 650);
    } catch {
      setAuthError("Demo login failed. Please check database connectivity.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);

    try {
      const payload =
        selectedRole === "shopkeeper"
          ? {
              role: "SHOPKEEPER",
              name: regName,
              phone: regPhone,
              email: regEmail,
              password: regPassword,
              storeName,
              storeType,
              area: storeArea,
              address: storeAddress,
              licenseNo: storeLicense,
              openHours: storeHours,
              open24x7: storeOpen24x7,
            }
          : {
              role: "CITIZEN",
              name: regName,
              phone: regPhone,
              email: regEmail,
              password: regPassword,
              age: Number(regAge) || 30,
              category: regCategory,
              annualIncome: regIncome ? Number(regIncome) : undefined,
              district: regDistrict,
              condition: regCondition,
              hasChronicCondition: regChronic,
            };

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.user) {
        setAuthError(data.error || "Registration failed. Please check your details.");
        return;
      }

      setRole(data.user.role);
      login(data.user);
      setLoginToast(
        selectedRole === "shopkeeper"
          ? `${data.user.storeName || data.user.name} registered & verified! Opening your Chemist Dashboard...`
          : `Account created for ${data.user.name}! Redirecting...`
      );
      setTimeout(() => redirectForRole(data.user.role), 750);
    } catch {
      setAuthError("Unable to create account right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Toast Notification */}
      {loginToast && (
        <div className="fixed top-6 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 bg-emerald-800 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 text-xs sm:text-sm font-bold animate-in fade-in sm:max-w-lg">
          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
          <span>{loginToast}</span>
        </div>
      )}

      {/* LEFT PANEL: Full-Height Brand & Editorial Showcase */}
      <div className="lg:col-span-5 bg-[#c5ddf5] p-6 sm:p-10 lg:p-14 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-blue-200 relative overflow-hidden">
        <div className="space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 text-slate-900 text-xs font-black uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5 text-slate-900" />
            <span>Dawa-AI Accounts &amp; Store Onboarding</span>
          </div>
          <h2 className="text-2xl sm:text-4xl xl:text-5xl font-black font-mono uppercase tracking-tight text-slate-950 leading-none">
            HEALTHCARE BUILT FOR SCALE
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-800 max-w-md leading-relaxed">
            Create your personal citizen account for tracked medicine holds &amp; savings, or register your pharmacy store on Dawa-AI with full live inventory &amp; invoice OCR tools.
          </p>
        </div>

        {/* 3 Pastel Feature Summary Pills */}
        <div className="space-y-3 my-6 sm:my-8 relative z-10">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-blue-200/80 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#d2f4d6] flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-slate-900" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-slate-950">
                Citizens &amp; Families
              </div>
              <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                Personal order history, saved scheme eligibility, and audited generic savings.
              </p>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-blue-200/80 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#fef4a7] flex items-center justify-center shrink-0">
              <Store className="w-4 h-4 text-slate-900" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-slate-950">
                Register Your Medical Store
              </div>
              <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                Launch your store profile, upload wholesale invoices via AI OCR, and receive 2-hour holds.
              </p>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-blue-200/80 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-slate-950">
                Public Health Surveillance
              </div>
              <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                Privacy-preserving syndromic outbreak heatmaps &amp; zone shortage alerts.
              </p>
            </div>
          </div>
        </div>

        <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider relative z-10">
          PostgreSQL Secured &bull; HttpOnly Sessions &bull; Store Onboarding Live
        </div>
      </div>

      {/* RIGHT PANEL: Real Account Sign In / Create Account / Store Registration */}
      <div className="lg:col-span-7 p-4 sm:p-8 lg:p-12 xl:p-14 flex flex-col justify-center bg-[#f8fafc]">
        <div className="w-full max-w-2xl mx-auto space-y-5">
          {/* Header */}
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight font-mono uppercase">
              {authMode === "REGISTER" && selectedRole !== "admin"
                ? selectedRole === "shopkeeper"
                  ? "Register Your Medical Store"
                  : "Create Citizen Account"
                : "Sign In to Dawa-AI"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Sign in with your account credentials, register a new user/store, or use the quick 1-click test account per role.
            </p>
          </div>

          {/* 3 Role Selection Tabs */}
          <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs grid grid-cols-3 gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedRole("citizen");
                setAuthError(null);
              }}
              className={`py-2.5 px-1.5 sm:px-3 rounded-xl font-bold text-[11px] sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center transition-all ${
                selectedRole === "citizen"
                  ? "bg-black text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>1. Citizen</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedRole("shopkeeper");
                setAuthError(null);
              }}
              className={`py-2.5 px-1.5 sm:px-3 rounded-xl font-bold text-[11px] sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center transition-all ${
                selectedRole === "shopkeeper"
                  ? "bg-black text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Store className="w-4 h-4 shrink-0" />
              <span>2. Chemist</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedRole("admin");
                setAuthMode("SIGN_IN");
                setAuthError(null);
              }}
              className={`py-2.5 px-1.5 sm:px-3 rounded-xl font-bold text-[11px] sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center transition-all ${
                selectedRole === "admin"
                  ? "bg-black text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>3. Health Dept</span>
            </button>
          </div>

          {/* Sign In / Register Switch (for Citizen & Chemist) */}
          {selectedRole !== "admin" && (
            <div className="grid grid-cols-2 gap-2 bg-slate-200/70 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("SIGN_IN");
                  setAuthError(null);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                  authMode === "SIGN_IN"
                    ? "bg-white text-slate-950 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode("REGISTER");
                  setAuthError(null);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                  authMode === "REGISTER"
                    ? "bg-white text-slate-950 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>
                  {selectedRole === "shopkeeper" ? "Register Medical Store" : "Create Account"}
                </span>
              </button>
            </div>
          )}

          {/* Main Auth Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-2xs space-y-5">
            {authError && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-bold text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {/* SIGN IN FORM (All 3 Roles) */}
            {(authMode === "SIGN_IN" || selectedRole === "admin") && (
              <div className="space-y-5">
                <form onSubmit={handleRealLogin} className="space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Phone Number or Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={
                          selectedRole === "shopkeeper"
                            ? "Registered phone or chemist@dawa-ai.in"
                            : selectedRole === "admin"
                            ? "Official phone or cmo.lucknow@dawa-ai.in"
                            : "Phone (+91...) or email address"
                        }
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? "Signing In..."
                        : selectedRole === "shopkeeper"
                        ? "Sign In to Store Dashboard"
                        : selectedRole === "admin"
                        ? "Sign In to Surveillance Map"
                        : "Sign In to Citizen Hub"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {/* ONE Mock / Test Login Card Per Role */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Quick Test Account (Demo Password: <code className="text-slate-600">Demo@123</code>)
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      1-Click Test
                    </span>
                  </div>

                  {loadingProfiles ? (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-400 animate-pulse text-center">
                      Loading test account from database...
                    </div>
                  ) : selectedRole === "citizen" && demoCitizen ? (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm text-slate-950">
                            {demoCitizen.name}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {demoCitizen.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {demoCitizen.condition} &bull; {demoCitizen.phone}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleDemoLogin("CITIZEN")}
                        className="shrink-0 px-4 py-2 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider transition-all"
                      >
                        Use Test Account &rarr;
                      </button>
                    </div>
                  ) : selectedRole === "shopkeeper" && demoStore ? (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm text-slate-950">
                            {demoStore.name}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            PM Jan Aushadhi
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          Owner: {demoStore.ownerName} &bull; {demoStore.area}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleDemoLogin("SHOPKEEPER")}
                        className="shrink-0 px-4 py-2 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider transition-all"
                      >
                        Use Test Store &rarr;
                      </button>
                    </div>
                  ) : selectedRole === "admin" && demoAdmin ? (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm text-slate-950">
                            {demoAdmin.name}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                            Health Officer
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {demoAdmin.designation}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleDemoLogin("ADMIN")}
                        className="shrink-0 px-4 py-2 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider transition-all"
                      >
                        Use Test Officer &rarr;
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            )}

            {/* REGISTER CITIZEN FORM */}
            {authMode === "REGISTER" && selectedRole === "citizen" && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g. Ankit Tiwari"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Password (Min 6 chars) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create a strong password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Age (Years)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={regAge}
                      onChange={(e) => setRegAge(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Social / Ration Category
                    </label>
                    <select
                      value={regCategory}
                      onChange={(e) => setRegCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      <option value="GENERAL">General</option>
                      <option value="OBC">OBC</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                      <option value="EWS">EWS</option>
                      <option value="BPL">BPL / Antyodaya</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Annual Family Income (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={regIncome}
                      onChange={(e) => setRegIncome(e.target.value)}
                      placeholder="e.g. 250000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Primary Health Condition (Optional)
                    </label>
                    <input
                      type="text"
                      value={regCondition}
                      onChange={(e) => setRegCondition(e.target.value)}
                      placeholder="e.g. Diabetes, Hypertension"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={regChronic}
                    onChange={(e) => setRegChronic(e.target.checked)}
                    className="w-4 h-4 rounded text-black focus:ring-black"
                  />
                  <span>Regular chronic care refills needed (Diabetes / BP / Asthma)</span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                >
                  <span>{submitting ? "Creating Account..." : "Create My Citizen Account"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* REGISTER CHEMIST + NEW MEDICAL STORE FORM */}
            {authMode === "REGISTER" && selectedRole === "shopkeeper" && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="p-3 rounded-2xl bg-[#fef4a7]/50 border border-amber-200 text-xs font-bold text-amber-950 flex items-center gap-2">
                  <Store className="w-4 h-4 shrink-0" />
                  <span>
                    Registering creates your verified medical store profile and opens your Chemist Dashboard immediately.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Medical Store Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="e.g. Awadh Medical Hall"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Store Category *
                    </label>
                    <select
                      value={storeType}
                      onChange={(e) => setStoreType(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      <option value="PRIVATE">Licensed Retail Pharmacy</option>
                      <option value="JAN_AUSHADHI">PM Jan Aushadhi Kendra</option>
                      <option value="HOSPITAL">Hospital / 24x7 Pharmacy</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Owner / Pharmacist Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g. Ramesh Chandra Verma"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Store Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+91 94XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Lucknow Zone / Area *
                    </label>
                    <select
                      value={storeArea}
                      onChange={(e) => setStoreArea(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      {lucknowZones.map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Drug License No. (Required for review)
                    </label>
                    <input
                      type="text"
                      required
                      value={storeLicense}
                      onChange={(e) => setStoreLicense(e.target.value)}
                      placeholder="e.g. UP/LKO/RET/2026/089"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Full Shop Street Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={storeAddress}
                      onChange={(e) => setStoreAddress(e.target.value)}
                      placeholder="Shop No, Landmark, Road, Pin Code"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="pharmacy@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Password (Min 6 chars) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create dashboard password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                      Opening Hours
                    </label>
                    <input
                      type="text"
                      disabled={storeOpen24x7}
                      value={storeOpen24x7 ? "24 Hours Open" : storeHours}
                      onChange={(e) => setStoreHours(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={storeOpen24x7}
                        onChange={(e) => setStoreOpen24x7(e.target.checked)}
                        className="w-4 h-4 rounded text-black focus:ring-black"
                      />
                      <span>Open 24x7 (Cold-Chain / Emergency)</span>
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                >
                  <span>
                    {submitting ? "Registering Store..." : "Register Store & Open Dashboard"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          <div className="text-center">
            <Link href="/" className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors">
              &larr; Return to Dawa-AI Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 font-bold text-sm">
          Loading Dawa-AI Auth Portal...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
