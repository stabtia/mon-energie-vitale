"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Bell, Shield, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function SettingsPage() {
  const [profile, setProfile] = useState<{ full_name: string; email: string; plan: string } | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("profiles")
        .select("full_name, email, plan")
        .eq("id", user.id)
        .single();

      if (data) {
        setProfile(data);
        setName(data.full_name ?? "");
      }
    }
    load();
  }, []);

  async function handleSave() {
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: name })
      .eq("id", user.id);

    if (error) {
      toast.error("Failed to save changes");
    } else {
      toast.success("Profile updated");
    }
    setSaving(false);
  }

  const sections = [
    { id: "profile", icon: User, label: "Profile" },
    { id: "billing", icon: CreditCard, label: "Billing" },
    { id: "notifications", icon: Bell, label: "Notifications" },
    { id: "security", icon: Shield, label: "Security" },
  ];

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-white/40 text-sm mt-1">Manage your account and preferences.</p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your personal information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
          />
          <Input
            label="Email"
            value={profile?.email ?? ""}
            disabled
            hint="Email cannot be changed"
          />
          <Button onClick={handleSave} loading={saving}>
            Save changes
          </Button>
        </CardContent>
      </Card>

      {/* Plan */}
      <Card>
        <CardHeader>
          <CardTitle>Plan & Billing</CardTitle>
          <CardDescription>Your current subscription.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 rounded-xl border border-white/[0.06] bg-white/[0.02]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-white font-medium capitalize">{profile?.plan ?? "Free"} Plan</span>
                <Badge variant={profile?.plan === "pro" ? "violet" : "default"} size="sm">
                  {profile?.plan === "free" ? "Current" : "Active"}
                </Badge>
              </div>
              <p className="text-xs text-white/30">
                {profile?.plan === "free" ? "10 videos/month included" : "100 videos/month included"}
              </p>
            </div>
            {profile?.plan === "free" && (
              <Button size="sm" variant="outline">Upgrade to Pro →</Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* API Keys */}
      <Card>
        <CardHeader>
          <CardTitle>API Access</CardTitle>
          <CardDescription>Integrate ShortForge AI into your workflows.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 rounded-xl border border-dashed border-white/[0.06] text-center">
            <p className="text-sm text-white/30 mb-3">API access is available on the Enterprise plan.</p>
            <Button variant="outline" size="sm">Contact Sales</Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card>
        <CardHeader>
          <CardTitle>Danger Zone</CardTitle>
          <CardDescription>Irreversible account actions.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="danger" size="sm">Delete account</Button>
        </CardContent>
      </Card>
    </div>
  );
}
