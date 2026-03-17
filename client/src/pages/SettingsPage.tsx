import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import {
    Camera, Check, KeyRound, Loader2, Palette, Save, Trash2, User,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";
import { useThemeStore, type ThemeColor } from "@/stores/theme.store";
import { userService } from "@/services/user.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

const themeOptions: { value: ThemeColor; label: string; color: string }[] = [
    { value: "green", label: "Green", color: "oklch(0.52 0.17 155)" },
    { value: "blue", label: "Blue", color: "oklch(0.55 0.18 250)" },
    { value: "orange", label: "Orange", color: "oklch(0.65 0.19 55)" },
    { value: "purple", label: "Purple", color: "oklch(0.55 0.2 300)" },
    { value: "rose", label: "Rose", color: "oklch(0.58 0.2 10)" },
];

export default function SettingsPage() {
    const { user, setAuth, accessToken, refreshToken } = useAuthStore();
    const { color, setColor } = useThemeStore();
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Profile form
    const [name, setName] = useState(user?.name ?? "");
    const [email, setEmail] = useState(user?.email ?? "");
    const [profileMsg, setProfileMsg] = useState("");

    // Password form
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordMsg, setPasswordMsg] = useState("");

    const updateUser = (updated: import("@/types/auth").User) => {
        if (accessToken && refreshToken) {
            setAuth(updated, accessToken, refreshToken);
        }
    };

    const profileMutation = useMutation({
        mutationFn: () => userService.updateProfile({ name, email }),
        onSuccess: (updatedUser) => {
            updateUser(updatedUser);
            setProfileMsg("Profile updated successfully!");
            setTimeout(() => setProfileMsg(""), 3000);
        },
        onError: (err: any) => {
            setProfileMsg(err?.response?.data?.message ?? "Failed to update profile");
            setTimeout(() => setProfileMsg(""), 3000);
        },
    });

    const passwordMutation = useMutation({
        mutationFn: () => userService.changePassword({ currentPassword, newPassword }),
        onSuccess: () => {
            setPasswordMsg("Password changed successfully!");
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setTimeout(() => setPasswordMsg(""), 3000);
        },
        onError: (err: any) => {
            setPasswordMsg(err?.response?.data?.message ?? "Failed to change password");
            setTimeout(() => setPasswordMsg(""), 3000);
        },
    });

    const photoMutation = useMutation({
        mutationFn: (file: File) => userService.uploadProfilePhoto(file),
        onSuccess: (updatedUser) => {
            updateUser(updatedUser);
        },
    });

    const removePhotoMutation = useMutation({
        mutationFn: () => userService.removeProfilePhoto(),
        onSuccess: (updatedUser) => {
            updateUser(updatedUser);
        },
    });

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) photoMutation.mutate(file);
    };

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        profileMutation.mutate();
    };

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setPasswordMsg("Passwords do not match");
            setTimeout(() => setPasswordMsg(""), 3000);
            return;
        }
        passwordMutation.mutate();
    };

    const initials = user?.name
        ? user.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
        : "U";

    return (
        <div className="page-container">
            <div className="mx-auto max-w-2xl space-y-8 pb-12">
                {/* Header */}
                <div className="page-header mb-0">
                    <h1 className="page-title">Settings</h1>
                    <p className="page-description">
                        Manage your profile, password, and app appearance.
                    </p>
                </div>

                {/* ── Profile Photo ── */}
                <section className="rounded-2xl border border-border/50 bg-card p-6">
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Camera className="size-4 text-primary" />
                        Profile Photo
                    </div>
                    <Separator className="my-4" />

                    <div className="flex items-center gap-6">
                        <div className="relative">
                            {user?.profilePhoto ? (
                                <img
                                    src={user.profilePhoto}
                                    alt={user.name}
                                    className="size-20 rounded-full object-cover shadow-md"
                                />
                            ) : (
                                <div className="flex size-20 items-center justify-center rounded-full bg-linear-to-br from-primary/20 to-primary/5 text-xl font-bold text-primary shadow-md">
                                    {initials}
                                </div>
                            )}
                            {(photoMutation.isPending || removePhotoMutation.isPending) && (
                                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                                    <Loader2 className="size-5 animate-spin text-white" />
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">
                                JPG, PNG, WebP or GIF. Max 5MB.
                            </p>
                            <div className="flex gap-2">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    className="hidden"
                                    onChange={handlePhotoChange}
                                />
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={photoMutation.isPending}
                                >
                                    <Camera className="mr-1.5 size-3.5" />
                                    Upload
                                </Button>
                                {user?.profilePhoto && (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => removePhotoMutation.mutate()}
                                        disabled={removePhotoMutation.isPending}
                                    >
                                        <Trash2 className="mr-1.5 size-3.5" />
                                        Remove
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Profile Info ── */}
                <section className="rounded-2xl border border-border/50 bg-card p-6">
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <User className="size-4 text-primary" />
                        Profile Information
                    </div>
                    <Separator className="my-4" />

                    <form onSubmit={handleProfileSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Your name"
                                className="field-shell"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="field-shell"
                            />
                        </div>

                        {profileMsg && (
                            <p className={`text-sm ${profileMutation.isError ? "text-destructive" : "text-primary"}`}>
                                {profileMsg}
                            </p>
                        )}

                        <Button
                            type="submit"
                            disabled={profileMutation.isPending}
                            className="gap-1.5"
                        >
                            {profileMutation.isPending ? (
                                <Loader2 className="size-4 animate-spin" />
                            ) : (
                                <Save className="size-4" />
                            )}
                            Save Changes
                        </Button>
                    </form>
                </section>

                {/* ── Change Password ── */}
                <section className="rounded-2xl border border-border/50 bg-card p-6">
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <KeyRound className="size-4 text-primary" />
                        Change Password
                    </div>
                    <Separator className="my-4" />

                    <form onSubmit={handlePasswordSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="currentPassword">Current Password</Label>
                            <Input
                                id="currentPassword"
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter current password"
                                className="field-shell"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="newPassword">New Password</Label>
                            <Input
                                id="newPassword"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="At least 6 characters"
                                className="field-shell"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm New Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Repeat new password"
                                className="field-shell"
                            />
                        </div>

                        {passwordMsg && (
                            <p className={`text-sm ${passwordMutation.isError || passwordMsg.includes("match") ? "text-destructive" : "text-primary"}`}>
                                {passwordMsg}
                            </p>
                        )}

                        <Button
                            type="submit"
                            disabled={passwordMutation.isPending}
                            className="gap-1.5"
                        >
                            {passwordMutation.isPending ? (
                                <Loader2 className="size-4 animate-spin" />
                            ) : (
                                <KeyRound className="size-4" />
                            )}
                            Change Password
                        </Button>
                    </form>
                </section>

                {/* ── Theme / Appearance ── */}
                <section className="rounded-2xl border border-border/50 bg-card p-6">
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Palette className="size-4 text-primary" />
                        Appearance
                    </div>
                    <Separator className="my-4" />

                    <p className="mb-4 text-sm text-muted-foreground">
                        Choose an accent color for the application.
                    </p>

                    <div className="flex flex-wrap gap-3">
                        {themeOptions.map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => setColor(opt.value)}
                                className={`group relative flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                                    color === opt.value
                                        ? "border-primary bg-primary/10 text-primary shadow-sm shadow-primary/10"
                                        : "border-border/50 bg-muted/30 text-muted-foreground hover:border-border hover:bg-muted/60"
                                }`}
                            >
                                <span
                                    className="size-4 shrink-0 rounded-full shadow-inner"
                                    style={{ backgroundColor: opt.color }}
                                />
                                {opt.label}
                                {color === opt.value && (
                                    <Check className="size-3.5 text-primary" />
                                )}
                            </button>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
