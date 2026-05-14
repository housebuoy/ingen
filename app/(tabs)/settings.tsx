import { useState, useEffect, useCallback } from "react";
import {
  View, Text, ScrollView, Pressable, TextInput,
  Switch, ActivityIndicator, Alert, RefreshControl,
} from "react-native";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "@/stores/authStore";
import { useProfileStore } from "@/stores/profileStore";
import { useOnboardingStore } from "@/stores/onboardingStore";
import { FormSelect } from "@/app/components/form-select";
import { CountryPicker } from "@/app/components/country-picker";
import { CurrencyPicker } from "@/app/components/currency-picker";
import { supabase } from "@/lib/supabase";

const INDUSTRIES = [
  "Design", "Software Development", "Marketing", "Consulting",
  "Photography", "Writing & Content", "Education", "Healthcare",
  "Finance & Accounting", "Legal", "Real Estate", "Construction",
  "Retail", "Food & Beverage", "Media & Entertainment", "Other",
];

function SectionHeader({ title }: { title: string }) {
  return (
    <Text className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 mt-6 px-1">
      {title}
    </Text>
  );
}

function SettingRow({ icon, label, children }: {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View className="flex-row items-center justify-between bg-white dark:bg-slate-900 px-4 py-4 border-b border-slate-50 dark:border-slate-800 last:border-0">
      <View className="flex-row items-center gap-3 flex-1 mr-4">
        <MaterialIcons name={icon} size={20} color="#94a3b8" />
        <Text className="text-slate-700 dark:text-slate-300 font-medium">{label}</Text>
      </View>
      {children}
    </View>
  );
}

export default function SettingsScreen() {
  const { user, signOut } = useAuthStore();
  const { profile, fetch: fetchProfile } = useProfileStore();
  const { reset: resetOnboarding } = useOnboardingStore();

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [industry, setIndustry] = useState("");
  const [currency, setCurrency] = useState("GHS");
  const [invoiceNumbering, setInvoiceNumbering] = useState<"simple" | "prefixed">("simple");
  const [chargeTax, setChargeTax] = useState(false);
  const [autoDescriptions, setAutoDescriptions] = useState(true);
  const [smartReminders, setSmartReminders] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    if (!user) return;
    setRefreshing(true);
    await fetchProfile(user.id);
    setRefreshing(false);
  }, [user, fetchProfile]);

  // Populate fields from profile
  useEffect(() => {
    if (user && !profile) fetchProfile(user.id);
  }, [user, profile, fetchProfile]);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name ?? "");
    setBusinessName(profile.business_name ?? "");
    setPhone(profile.phone ?? "");
    setCountry(profile.country ?? "");
    setIndustry(profile.industry ?? "");
    setCurrency(profile.currency ?? "GHS");
    setInvoiceNumbering((profile.invoice_numbering as "simple" | "prefixed") ?? "simple");
    setChargeTax(profile.charge_tax ?? false);
    setAutoDescriptions(profile.auto_descriptions ?? true);
    setSmartReminders(profile.smart_reminders ?? true);
  }, [profile]);

  async function handleSave() {
    if (!user) return;
    setIsSaving(true);
    setSaveError(null);
    setSaved(false);

    const { error } = await supabase.from("profiles").update({
      full_name: fullName.trim() || null,
      business_name: businessName.trim() || null,
      phone: phone.trim() || null,
      country: country || null,
      industry: industry || null,
      currency,
      invoice_numbering: invoiceNumbering,
      charge_tax: chargeTax,
      auto_descriptions: autoDescriptions,
      smart_reminders: smartReminders,
      updated_at: new Date().toISOString(),
    }).eq("id", user.id);

    setIsSaving(false);

    if (error) {
      setSaveError(error.message);
    } else {
      fetchProfile(user.id); // refresh store so header name updates
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  function handleSignOut() {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => {
          resetOnboarding();
          signOut();
        },
      },
    ]);
  }

  const initial = (profile?.full_name ?? profile?.business_name ?? user?.email ?? "U")
    .charAt(0)
    .toUpperCase();

  return (
    <ScrollView
      className="flex-1 bg-slate-50 dark:bg-slate-950"
      contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 48 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#135bec"
          colors={["#135bec"]}
        />
      }
    >
      {/* Avatar + identity */}
      <View className="items-center pt-6 pb-2">
        <View className="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900/40 items-center justify-center mb-3">
          <Text className="text-blue-600 dark:text-blue-400 font-bold text-3xl">{initial}</Text>
        </View>
        <Text className="text-lg font-bold text-slate-900 dark:text-white">
          {profile?.full_name ?? profile?.business_name ?? "Your Account"}
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {user?.email}
        </Text>
      </View>

      {/* Profile */}
      <SectionHeader title="Profile" />
      <View className="rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
        <View className="bg-white dark:bg-slate-900 px-4 py-3 border-b border-slate-50 dark:border-slate-800">
          <Text className="text-xs text-slate-400 uppercase tracking-wider mb-1">Full Name</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Your name"
            placeholderTextColor="#94a3b8"
            className="text-slate-900 dark:text-white font-medium text-base"
          />
        </View>
        <View className="bg-white dark:bg-slate-900 px-4 py-3">
          <Text className="text-xs text-slate-400 uppercase tracking-wider mb-1">Phone</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="+1 555 000 0000"
            placeholderTextColor="#94a3b8"
            keyboardType="phone-pad"
            className="text-slate-900 dark:text-white font-medium text-base"
          />
        </View>
      </View>

      {/* Business */}
      <SectionHeader title="Business" />
      <View className="rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
        <View className="bg-white dark:bg-slate-900 px-4 py-3 border-b border-slate-50 dark:border-slate-800">
          <Text className="text-xs text-slate-400 uppercase tracking-wider mb-1">Business Name</Text>
          <TextInput
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="Your business name"
            placeholderTextColor="#94a3b8"
            className="text-slate-900 dark:text-white font-medium text-base"
          />
        </View>

        <View className="bg-white dark:bg-slate-900 px-4 pt-3 pb-1 border-b border-slate-50 dark:border-slate-800">
          <CountryPicker value={country} onSelect={setCountry} />
        </View>

        <View className="bg-white dark:bg-slate-900 px-4 pt-3 pb-1 border-b border-slate-50 dark:border-slate-800">
          <CurrencyPicker value={currency} onSelect={setCurrency} />
        </View>

        <View className="bg-white dark:bg-slate-900 px-4 pt-3 pb-1">
          <FormSelect
            label="Industry"
            icon="work"
            value={industry}
            placeholder="Select industry"
            options={INDUSTRIES}
            onSelect={setIndustry}
          />
        </View>
      </View>

      {/* Invoice Preferences */}
      <SectionHeader title="Invoice Preferences" />
      <View className="rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
        {/* Numbering style */}
        <View className="bg-white dark:bg-slate-900 px-4 py-4 border-b border-slate-50 dark:border-slate-800">
          <Text className="text-xs text-slate-400 uppercase tracking-wider mb-3">Numbering Style</Text>
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => setInvoiceNumbering("simple")}
              className={`flex-1 p-3 rounded-xl border-2 ${
                invoiceNumbering === "simple"
                  ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              }`}
            >
              <Text className="text-xs font-bold text-slate-400 uppercase">Simple</Text>
              <Text className="text-base font-bold text-slate-900 dark:text-white mt-0.5">#0001</Text>
            </Pressable>
            <Pressable
              onPress={() => setInvoiceNumbering("prefixed")}
              className={`flex-1 p-3 rounded-xl border-2 ${
                invoiceNumbering === "prefixed"
                  ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              }`}
            >
              <Text className="text-xs font-bold text-slate-400 uppercase">Prefixed</Text>
              <Text className="text-base font-bold text-slate-900 dark:text-white mt-0.5">INV-001</Text>
            </Pressable>
          </View>
        </View>

        <SettingRow icon="percent" label="Charge Tax / VAT">
          <Switch
            value={chargeTax}
            onValueChange={setChargeTax}
            thumbColor="#135bec"
            trackColor={{ false: "#e2e8f0", true: "#a3b8f2" }}
          />
        </SettingRow>
      </View>

      {/* AI Preferences */}
      <SectionHeader title="AI Features" />
      <View className="rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
        <SettingRow icon="edit-note" label="Auto Descriptions">
          <Switch
            value={autoDescriptions}
            onValueChange={setAutoDescriptions}
            thumbColor="#135bec"
            trackColor={{ false: "#e2e8f0", true: "#a3b8f2" }}
          />
        </SettingRow>
        <SettingRow icon="notifications-active" label="Smart Reminders">
          <Switch
            value={smartReminders}
            onValueChange={setSmartReminders}
            thumbColor="#135bec"
            trackColor={{ false: "#e2e8f0", true: "#a3b8f2" }}
          />
        </SettingRow>
      </View>

      {/* Save error */}
      {saveError && (
        <View className="flex-row items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 mt-5">
          <MaterialIcons name="error-outline" size={16} color="#ef4444" />
          <Text className="text-sm text-red-600 dark:text-red-400 flex-1">{saveError}</Text>
        </View>
      )}

      {/* Save Button */}
      <Pressable
        onPress={handleSave}
        disabled={isSaving}
        className="h-14 bg-blue-600 rounded-xl items-center justify-center mt-6 disabled:opacity-60"
      >
        {isSaving ? (
          <ActivityIndicator color="white" />
        ) : saved ? (
          <View className="flex-row items-center gap-2">
            <Ionicons name="checkmark-circle" size={20} color="white" />
            <Text className="text-white font-bold">Saved!</Text>
          </View>
        ) : (
          <Text className="text-white font-bold text-base">Save Changes</Text>
        )}
      </Pressable>

      {/* Account */}
      <SectionHeader title="Account" />
      <View className="rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
        <Pressable
          onPress={handleSignOut}
          className="bg-white dark:bg-slate-900 px-4 py-4 flex-row items-center gap-3"
        >
          <MaterialIcons name="logout" size={20} color="#ef4444" />
          <Text className="text-red-500 font-semibold">Sign Out</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
