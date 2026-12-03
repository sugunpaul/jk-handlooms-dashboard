"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import logo from "@/assets/jk-logo.png";
import { DEMO_LOGIN, signIn } from "@/lib/auth";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export function LoginForm() {
  const redirect = useSearchParams().get("redirect");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    const r = schema.safeParse({ email, password });
    if (!r.success) { setErrors(Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message]))); return; }
    setErrors({}); setLoading(true);
    try {
      await signIn(r.data.email, r.data.password);
      // Only same-site paths: "//host" would leave the admin.
      router.replace(redirect && redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : "/dashboard");
    } catch (err) {
      setFormError((err as Error).message);
    } finally { setLoading(false); }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden items-center justify-center overflow-hidden border-r border-border bg-cream lg:flex">
        <div className="absolute inset-0 opacity-[0.07] [background-image:repeating-linear-gradient(90deg,var(--caramel)_0_1px,transparent_1px_14px),repeating-linear-gradient(0deg,var(--caramel)_0_1px,transparent_1px_14px)]" />
        <div className="relative max-w-sm text-center">
          <img src={logo.src} alt="JK Handlooms" className="mx-auto w-72 rounded-full shadow-soft" />
          <p className="mt-8 font-display text-2xl italic text-caramel">&ldquo;Every thread carries a story.&rdquo;</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-12">
        <form onSubmit={submit} noValidate className="w-full max-w-sm">
          <img src={logo.src} alt="" className="mx-auto mb-6 size-20 rounded-full lg:hidden" />
          <div className="text-center">
            <h1 className="font-display text-4xl font-semibold tracking-[0.14em] text-coffee">JK HANDLOOMS</h1>
            <div className="eyebrow mt-2">Admin Portal</div>
            <div className="mx-auto mt-5 h-px w-16 bg-khaki" />
          </div>
          <div className="mt-10 space-y-5">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</span>
              <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} className="h-11" />
              {errors.email && <span className="text-xs text-destructive">{errors.email}</span>}
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Password</span>
              <div className="relative">
                <Input type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} className="h-11 pr-10" />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 px-3 text-muted-foreground hover:text-caramel">
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && <span className="text-xs text-destructive">{errors.password}</span>}
            </label>
            {formError && <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{formError}</div>}
            <Button type="submit" disabled={loading} className="h-11 w-full tracking-wider">
              {loading ? <><Loader2 className="size-4 animate-spin" /> Signing in…</> : "Sign In"}
            </Button>
          </div>
          <p className="mt-8 rounded-md border border-dashed border-border bg-cream/60 px-3 py-2 text-center text-xs text-muted-foreground">
            Demo access: {DEMO_LOGIN.email} · {DEMO_LOGIN.password}
          </p>
        </form>
      </div>
    </div>
  );
}
