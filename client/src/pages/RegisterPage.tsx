import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, Lock, Mail, User, Loader2, Sparkles, CalendarHeart, ChartPie, Target } from "lucide-react";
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

const registerSchema = z
    .object({
        name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name too long"),
        email: z.string().email("Enter a valid email address"),
        password: z.string().min(6, "Password must be at least 6 characters"),
        confirmPassword: z.string(),
    })
    .refine((d) => d.password === d.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

type RegisterFormValues = z.infer<typeof registerSchema>;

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
        transition: { delay: i * 0.06 + 0.15, duration: 0.35, ease: [0.22, 1, 0.36, 1] },
    }),
};

export default function RegisterPage() {
    const navigate = useNavigate();
    const setAuth = useAuthStore((s) => s.setAuth);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const form = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
    });

    const { mutate, isPending } = useMutation({
        mutationFn: (values: Omit<RegisterFormValues, "confirmPassword">) =>
            authService.register(values),
        onSuccess: (res) => {
            setAuth(res.data.user, res.data.accessToken, res.data.refreshToken);
            navigate("/dashboard", { replace: true });
        },
        onError: (err) => {
            if (axios.isAxiosError(err)) {
                setServerError(err.response?.data?.message ?? "Registration failed. Try again.");
            } else {
                setServerError("Something went wrong.");
            }
        },
    });

    const onSubmit = ({ name, email, password }: RegisterFormValues) => {
        setServerError(null);
        mutate({ name, email, password });
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0 soft-grid opacity-40" />
            <div className="pointer-events-none absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[128px]" />
            <div className="pointer-events-none absolute -bottom-32 -left-32 h-[400px] w-[400px] rounded-full bg-chart-2/20 blur-[128px]" />
            <div className="pointer-events-none absolute left-1/3 top-1/3 h-[300px] w-[300px] rounded-full bg-chart-3/10 blur-[100px]" />

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="relative z-10 mx-auto grid w-full max-w-[1080px] overflow-hidden rounded-3xl border border-white/25 bg-white/50 shadow-2xl shadow-black/[0.06] backdrop-blur-2xl dark:border-white/[0.06] dark:bg-white/[0.03] lg:grid-cols-[0.8fr_1.2fr]"
            >
                {/* Left - Form */}
                <section className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                    <div className="mx-auto w-full max-w-md">
                        <motion.div custom={0} variants={fieldVariants} initial="hidden" animate="visible" className="mb-8">
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Create account</p>
                            <h2 className="mt-2.5 text-3xl font-bold tracking-tight">Get started</h2>
                            <p className="mt-2 text-sm text-muted-foreground">Set up your account and unlock your personal finance board.</p>
                        </motion.div>

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" id="register-form">
                                <motion.div custom={1} variants={fieldVariants} initial="hidden" animate="visible">
                                    <FormField
                                        control={form.control}
                                        name="name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Full name</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/50" />
                                                        <Input id="register-name" placeholder="John Doe" autoComplete="name" className="pl-10" {...field} />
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
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Email</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/50" />
                                                        <Input
                                                            id="register-email"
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

                                <motion.div custom={3} variants={fieldVariants} initial="hidden" animate="visible">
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
                                                            id="register-password"
                                                            placeholder="Min. 6 characters"
                                                            type={showPassword ? "text" : "password"}
                                                            autoComplete="new-password"
                                                            className="pl-10 pr-10"
                                                            {...field}
                                                        />
                                                        <button
                                                            type="button"
                                                            id="toggle-register-password"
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

                                <motion.div custom={4} variants={fieldVariants} initial="hidden" animate="visible">
                                    <FormField
                                        control={form.control}
                                        name="confirmPassword"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Confirm password</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/50" />
                                                        <Input
                                                            id="register-confirm-password"
                                                            placeholder="Re-enter password"
                                                            type={showConfirm ? "text" : "password"}
                                                            autoComplete="new-password"
                                                            className="pl-10 pr-10"
                                                            {...field}
                                                        />
                                                        <button
                                                            type="button"
                                                            id="toggle-confirm-password"
                                                            onClick={() => setShowConfirm((p) => !p)}
                                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/50 transition-colors hover:text-foreground"
                                                        >
                                                            {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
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

                                <motion.div custom={5} variants={fieldVariants} initial="hidden" animate="visible">
                                    <Button
                                        id="register-submit-btn"
                                        type="submit"
                                        size="lg"
                                        disabled={isPending}
                                        className="mt-1 w-full"
                                    >
                                        {isPending ? (
                                            <>
                                                <Loader2 className="size-4 animate-spin" />
                                                Creating account...
                                            </>
                                        ) : (
                                            "Create account"
                                        )}
                                    </Button>
                                </motion.div>
                            </form>
                        </Form>

                        <motion.p
                            custom={6}
                            variants={fieldVariants}
                            initial="hidden"
                            animate="visible"
                            className="mt-8 text-center text-sm text-muted-foreground"
                        >
                            Already registered?{" "}
                            <Link to="/login" id="go-to-login" className="font-semibold text-primary transition-colors hover:text-primary/80">
                                Sign in
                            </Link>
                        </motion.p>
                    </div>
                </section>

                {/* Right - Branding */}
                <section className="relative hidden flex-col justify-between overflow-hidden border-l border-white/20 p-10 dark:border-white/[0.04] lg:flex">
                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/50 bg-white/60 px-4 py-2 text-sm font-semibold backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.06]">
                            <Sparkles className="size-4 text-chart-3" />
                            Quick setup
                        </div>
                        <h1 className="mt-8 max-w-md text-4xl font-bold leading-[1.15]">
                            Take control before expenses{" "}
                            <span className="gradient-text">take over.</span>
                        </h1>
                        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">
                            Build clean monthly habits with categorized budgets, trend charts, and daily tracking that actually stays simple.
                        </p>
                    </div>

                    <div className="relative z-10 grid gap-3">
                        <div className="flex items-center gap-3 rounded-2xl border border-white/40 bg-white/50 px-5 py-3.5 backdrop-blur-sm dark:border-white/[0.06] dark:bg-white/[0.04]">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <CalendarHeart className="size-4" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-foreground">Monthly Planning</p>
                                <p className="text-xs text-muted-foreground">Filter and plan by month easily</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 rounded-2xl border border-white/40 bg-white/50 px-5 py-3.5 backdrop-blur-sm dark:border-white/[0.06] dark:bg-white/[0.04]">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-chart-2/10 text-chart-2">
                                <ChartPie className="size-4" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-foreground">Category Insights</p>
                                <p className="text-xs text-muted-foreground">Visual breakdown at a glance</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 rounded-2xl border border-white/40 bg-white/50 px-5 py-3.5 backdrop-blur-sm dark:border-white/[0.06] dark:bg-white/[0.04]">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-chart-4/10 text-chart-4">
                                <Target className="size-4" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-foreground">Budget Goals</p>
                                <p className="text-xs text-muted-foreground">Set targets and track progress</p>
                            </div>
                        </div>
                    </div>
                </section>
            </motion.div>
        </div>
    );
}
