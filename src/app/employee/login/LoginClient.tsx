"use client";

import { FormEvent, useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BarChart3, Briefcase, Eye, EyeOff, Loader2, Lock, Mail, Megaphone, ShieldCheck, Sparkles, Users } from "lucide-react";
import css from "./login.module.css";

const HIGHLIGHTS = [
  { icon: Briefcase, title: "Sales pipeline", text: "Every school lead, follow-up and deal" },
  { icon: Users, title: "Team", text: "Attendance, leave, reviews and payroll" },
  { icon: Megaphone, title: "Social & ads", text: "Post, schedule and track every account" },
  { icon: BarChart3, title: "Company", text: "Cash, customers and growth on one page" },
];

export default function LoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [, setLoginAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);
  const [lockoutRemaining, setLockoutRemaining] = useState(0);
  const isLockedOut = lockoutRemaining > 0;

  useEffect(() => {
    localStorage.setItem("bluevolt-theme", "light");
  }, []);

  useEffect(() => {
    const showSimpleFailure = (event: ErrorEvent | PromiseRejectionEvent) => {
      const value = "reason" in event ? event.reason : event.error || event.message;
      const text = value instanceof Error ? value.message : String(value || "");
      const isRawBrowserEvent = value instanceof Event || text === "[object Event]" || text === "[object Object]" || text.trim() === "";
      const isNetworkFailure = text.toLowerCase().includes("failed to fetch") || text.toLowerCase().includes("network");

      if (isRawBrowserEvent || isNetworkFailure) {
        event.preventDefault();
        event.stopImmediatePropagation();
        setError("The employee portal is temporarily unavailable. Please try again in a minute.");
      }
    };

    window.addEventListener("error", showSimpleFailure, true);
    window.addEventListener("unhandledrejection", showSimpleFailure, true);
    return () => {
      window.removeEventListener("error", showSimpleFailure, true);
      window.removeEventListener("unhandledrejection", showSimpleFailure, true);
    };
  }, []);

  useEffect(() => {
    if (!lockoutUntil) {
      setLockoutRemaining(0);
      return;
    }

    const syncLockout = () => {
      const remaining = Math.max(0, lockoutUntil - Date.now());
      setLockoutRemaining(remaining);
      if (remaining === 0) {
        setLockoutUntil(0);
        setLoginAttempts(0);
      }
    };

    syncLockout();
    const timer = window.setInterval(syncLockout, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutUntil]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (isLockedOut) {
      const remainingSeconds = Math.ceil(lockoutRemaining / 1000);
      setError(`Too many attempts. Please wait ${remainingSeconds} seconds.`);
      return;
    }

    startTransition(async () => {
      try {
        const response = await fetch("/api/employee/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const result = await response.json();
        if (response.ok && result.success && result.redirectTo) {
          setLoginAttempts(0);
          setLockoutUntil(0);
          setLockoutRemaining(0);
          router.push(result.redirectTo);
          return;
        }

        if (response.status >= 500) {
          setError(result.error || "Login failed. Please try again.");
          return;
        }

        setLoginAttempts((previousAttempts) => {
          const nextAttempts = previousAttempts + 1;
          if (nextAttempts >= 3) {
            setLockoutUntil(Date.now() + 60000);
            setError("Too many failed attempts. Please wait 1 minute before trying again.");
          } else {
            setError(result.error || "Login failed. Please try again.");
          }
          return nextAttempts;
        });
      } catch {
        setError("The employee portal is temporarily unavailable. Please try again in a minute.");
      }
    });
  };

  const remainingSeconds = Math.ceil(lockoutRemaining / 1000);

  return (
    // Same shell as the portal: black canvas, content in rounded panels.
    <div className={css.page}>
      <aside className={css.brand}>
        <div aria-hidden className={css.dots} />
        <svg aria-hidden className={css.rings} viewBox="0 0 200 200" fill="none">
          {[30, 50, 70, 90].map((r) => <circle key={r} cx="100" cy="100" r={r} stroke="white" strokeWidth="0.75" />)}
        </svg>
        <div aria-hidden className={css.topLine} />

        <div className={css.brandTop}>
          <Image src="/Assets/Logos/BLUEVOLT-dark.png" alt="BLUEVOLT" width={150} height={64} className={css.brandLogo} unoptimized priority />
          <Link href="/" className={css.backLink}><ArrowLeft size={16} /> Back to website</Link>
        </div>

        <div className={css.brandBody}>
          <p className={css.badge}><Sparkles size={14} className={css.badgeIcon} /> One workspace for the whole company</p>
          <h2 className={css.headline}>Run BLUEVOLT from one calm dashboard.</h2>
          <p className={css.lede}>Sales, team, money and marketing for Schools24, TitanQuad and everything we build.</p>
          <ul className={css.highlights}>
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className={css.highlight}>
                <span className={css.highlightIcon}><Icon size={16} /></span>
                <p className={css.highlightTitle}>{title}</p>
                <p className={css.highlightText}>{text}</p>
              </li>
            ))}
          </ul>
        </div>

        <p className={css.copy}>© {new Date().getFullYear()} BLUEVOLT GROUPS PRIVATE LIMITED</p>
      </aside>

      <main className={css.panel}>
        <div aria-hidden className={css.glow} />
        <svg aria-hidden className={css.corner} viewBox="0 0 220 170" fill="none"><path d="M40 170C40 90 110 40 220 30V170Z" fill="#dbeafe" /></svg>

        <div className={css.mobileHead}>
          <Image src="/Assets/Logos/BLUEVOLT.png" alt="BLUEVOLT" width={130} height={40} className={css.mobileLogo} unoptimized />
          <Link href="/" className={css.mobileBack}><ArrowLeft size={14} /> Website</Link>
        </div>

        <div className={css.center}>
          <div className={css.formWrap}>
            <span className={css.shield}><ShieldCheck size={20} /></span>
            <h1 className={css.title}>Welcome back</h1>
            <p className={css.subtitle}>Sign in with your BLUEVOLT email to open the workspace.</p>

            {error && <div className={css.error} role="alert">{error}</div>}

            <form onSubmit={submit} className={css.form} noValidate={false}>
              <div className={css.field}>
                <label htmlFor="employee-email" className={css.label}>Email address</label>
                <div className={css.inputWrap}>
                  <Mail size={18} className={css.inputIcon} />
                  <input
                    id="employee-email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    disabled={isLockedOut}
                    placeholder="name@bluevolt.group"
                    className={css.input}
                  />
                </div>
              </div>

              <div className={css.field}>
                <label htmlFor="employee-password" className={css.label}>Password</label>
                <div className={css.inputWrap}>
                  <Lock size={18} className={css.inputIcon} />
                  <input
                    id="employee-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    disabled={isLockedOut}
                    placeholder="Enter your password"
                    className={`${css.input} ${css.inputWithToggle}`}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className={css.toggle}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={pending || isLockedOut} className={css.submit}>
                {pending ? (
                  <><Loader2 size={20} className={css.spin} /> Signing in…</>
                ) : isLockedOut ? (
                  <>Try again in {remainingSeconds}s</>
                ) : (
                  <>Sign in <ArrowRight size={20} className={css.arrow} /></>
                )}
              </button>
            </form>

            <p className={css.note}>New team members sign in with the default password, then change it from Profile.</p>
            <p className={css.mobileCopy}>© {new Date().getFullYear()} BLUEVOLT GROUPS PRIVATE LIMITED</p>
          </div>
        </div>
      </main>
    </div>
  );
}
