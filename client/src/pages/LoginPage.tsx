import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, Lock, Mail, Loader2, WalletCards, ShieldCheck, TrendingUp, BarChart3 } from "lucide-react";
import axios from "axios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";

const loginSchema = z.object({
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const containerVariants: any = {
    hidden: { opacity: 0, y: 32 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fieldVariants: any = {
    hidden: { opacity: 0, y: 16 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.08 + 0.2, duration: 0.4, ease: [0.22, 1, 0.36, 1] },
    }),
};

export default function LoginPage() {
    const navigate = useNavigate();
    const setAuth = useAuthStore((s) => s.setAuth);
    const [showPassword, setShowPassword] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const form = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    });

    const { mutate, isPending } = useMutation({
        mutationFn: authService.login,
        onSuccess: (res) => {
            setAuth(res.data.user, res.data.accessToken, res.data.refreshToken);
            navigate("/dashboard", { replace: true });
        },
        onError: (err) => {
            if (axios.isAxiosError(err)) {
                setServerError(err.response?.data?.message ?? "Login failed. Try again.");
            } else {
                setServerError("Something went wrong.");
            }
        },
    });

    const onSubmit = (values: LoginFormValues) => {
        setServerError(null);
        mutate(values);
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0 soft-grid opacity-40" />
            <div className="pointer-events-none absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[128px]" />
            <div className="pointer-events-none absolute -bottom-32 -right-32 h-[400px] w-[400px] rounded-full bg-chart-4/20 blur-[128px]" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-chart-2/10 blur-[100px]" />

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="relative z-10 mx-auto grid w-full max-w-[1080px] overflow-hidden rounded-3xl border border-white/25 bg-white/50 shadow-2xl shadow-black/[0.06] backdrop-blur-2xl dark:border-white/[0.06] dark:bg-white/[0.03] lg:grid-cols-[1.2fr_0.8fr]"
            >
                {/* Left - Branding */}
                <section className="relative hidden flex-col justify-between overflow-hidden p-10 lg:flex">
                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/50 bg-white/60 px-4 py-2 text-sm font-semibold text-foreground/90 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.06]">
                            <WalletCards className="size-4 text-primary" />
                            Expense Tracker
                        </div>
                        <h1 className="mt-8 max-w-md text-4xl font-bold leading-[1.15] text-foreground">
                            Make every rupee{" "}
                            <span className="gradient-text">count.</span>
                        </h1>
                        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">
                            Track expenses, compare monthly habits, and keep your categories under control from one clean dashboard.
                        </p>
                    </div>

                    <div className="relative z-10 grid gap-3">
                        <div className="flex items-center gap-3 rounded-2xl border border-white/40 bg-white/50 px-5 py-3.5 backdrop-blur-sm dark:border-white/[0.06] dark:bg-white/[0.04]">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <ShieldCheck className="size-4" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-foreground">Secure Authentication</p>
                                <p className="text-xs text-muted-foreground">Token-based login with auto-refresh</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 rounded-2xl border border-white/40 bg-white/50 px-5 py-3.5 backdrop-blur-sm dark:border-white/[0.06] dark:bg-white/[0.04]">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-chart-2/10 text-chart-2">
                                <TrendingUp className="size-4" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-foreground">Smart Analytics</p>
                                <p className="text-xs text-muted-foreground">Live spending breakdown and trends</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 rounded-2xl border border-white/40 bg-white/50 px-5 py-3.5 backdrop-blur-sm dark:border-white/[0.06] dark:bg-white/[0.04]">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-chart-3/10 text-chart-3">
                                <BarChart3 className="size-4" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-foreground">PDF Reports</p>
                                <p className="text-xs text-muted-foreground">Export monthly reports with one click</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Right - Form */}
                <section className="flex flex-col justify-center border-l border-white/20 p-6 dark:border-white/[0.04] sm:p-8 lg:p-10">
                    <div className="mx-auto w-full max-w-md">
                        <motion.div
                            custom={0}
                            variants={fieldVariants}
                            initial="hidden"
                            animate="visible"
                            className="mb-8"
                        >
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Welcome back</p>
                            <h2 className="mt-2.5 text-3xl font-bold tracking-tight">Sign in</h2>
                            <p className="mt-2 text-sm text-muted-foreground">Access your budget and expense dashboard.</p>
                        </motion.div>

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" id="login-form">
                                <motion.div custom={1} variants={fieldVariants} initial="hidden" animate="visible">
                                    <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Email</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/50" />
                                                        <Input
                                                            id="login-email"
                                                            placeholder="you@example.com"
                                                            type="email"
                                                            autoComplete="email"
                                                            className="pl-10"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </motion.div>

                                <motion.div custom={2} variants={fieldVariants} initial="hidden" animate="visible">
                                    <FormField
                                        control={form.control}
                                        name="password"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Password</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/50" />
                                                        <Input
                                                            id="login-password"
                                                            placeholder="Enter your password"
                                                            type={showPassword ? "text" : "password"}
                                                            autoComplete="current-password"
                                                            className="pl-10 pr-10"
                                                            {...field}
                                                        />
                                                        <button
                                                            type="button"
                                                            id="toggle-password-visibility"
                                                            onClick={() => setShowPassword((p) => !p)}
                                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/50 transition-colors hover:text-foreground"
                                                        >
                                                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                                        </button>
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </motion.div>

                                {serverError && (
                                    <motion.p
                                        initial={{ opacity: 0, y: -6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="rounded-xl border border-destructive/20 bg-destructive/[0.06] px-4 py-2.5 text-sm text-destructive"
                                    >
                                        {serverError}
                                    </motion.p>
                                )}

                                <motion.div custom={3} variants={fieldVariants} initial="hidden" animate="visible">
                                    <Button
                                        id="login-submit-btn"
                                        type="submit"
                                        size="lg"
                                        disabled={isPending}
                                        className="mt-1 w-full"
                                    >
                                        {isPending ? (
                                            <>
                                                <Loader2 className="size-4 animate-spin" />
                                                Signing in...
                                            </>
                                        ) : (
                                            "Sign in"
                                        )}
                                    </Button>
                                </motion.div>
                            </form>
                        </Form>

                        <motion.p
                            custom={4}
                            variants={fieldVariants}
                            initial="hidden"
                            animate="visible"
                            className="mt-8 text-center text-sm text-muted-foreground"
                        >
                            Need an account?{" "}
                            <Link to="/register" id="go-to-register" className="font-semibold text-primary transition-colors hover:text-primary/80">
                                Create one
                            </Link>
                        </motion.p>
                    </div>
                </section>
            </motion.div>
        </div>
    );
}
