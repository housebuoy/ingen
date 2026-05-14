import { useState } from "react";
import {
  View, Text, ScrollView, Pressable, TextInput,
  ActivityIndicator, KeyboardAvoidingView, Platform, Image,
} from "react-native";
import { router } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/authStore";
import { useClientsStore } from "@/stores/clientsStore";
import { FormInput } from "@/app/components/form-input";
import { FormSelect } from "@/app/components/form-select";
import { CountryPicker } from "@/app/components/country-picker";

const INDUSTRIES = [
  "Design", "Software Development", "Marketing", "Consulting",
  "Photography", "Writing & Content", "Education", "Healthcare",
  "Finance & Accounting", "Legal", "Real Estate", "Construction",
  "Retail", "Food & Beverage", "Media & Entertainment", "Other",
];

const PRESET_TERMS = [7, 14, 30, 45, 60];

export default function CreateClientScreen() {
  const { user } = useAuthStore();
  const { fetch: refreshClients } = useClientsStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [industry, setIndustry] = useState("");
  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [termPreset, setTermPreset] = useState<number | "custom">(30);
  const [customTerms, setCustomTerms] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const paymentTermsDays =
    termPreset === "custom" ? parseInt(customTerms) || 0 : termPreset;

  async function pickLogo() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setLogoUri(result.assets[0].uri);
    }
  }

  async function uploadLogo(userId: string): Promise<string | null> {
    if (!logoUri) return null;
    try {
      const response = await globalThis.fetch(logoUri);
      const blob = await response.blob();
      const ext = logoUri.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `${userId}/${Date.now()}.${ext}`;

      const { data, error } = await supabase.storage
        .from("client-logos")
        .upload(path, blob, { contentType: `image/${ext}`, upsert: true });

      if (error || !data) return null;

      const { data: { publicUrl } } = supabase.storage
        .from("client-logos")
        .getPublicUrl(data.path);

      return publicUrl;
    } catch {
      return null;
    }
  }

  async function handleSave() {
    if (!name.trim()) { setError("Client name is required."); return; }
    if (termPreset === "custom" && paymentTermsDays <= 0) {
      setError("Enter a valid number of days for payment terms."); return;
    }
    if (!user) return;

    setError(null);
    setIsLoading(true);

    const logoUrl = await uploadLogo(user.id);

    const { error } = await supabase.from("clients").insert({
      user_id: user.id,
      name: name.trim(),
      email: email.trim() || null,
      phone: phone.trim() || null,
      country: country || null,
      industry: industry || null,
      logo_url: logoUrl,
      payment_terms: paymentTermsDays,
      notes: notes.trim() || null,
    });

    setIsLoading(false);

    if (error) {
      setError(error.message);
    } else {
      refreshClients(user.id);
      router.canGoBack() ? router.back() : router.replace("/(tabs)");
    }
  }

  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-50 dark:bg-slate-950"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Modal header */}
        <View className="flex-row items-center justify-between mb-6">
          <Text className="text-xl font-bold text-slate-900 dark:text-white">New Client</Text>
          <Pressable
            onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)")}
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center"
          >
            <MaterialIcons name="close" size={20} color="#64748b" />
          </Pressable>
        </View>

        {/* Logo picker */}
        <View className="items-center mb-6">
          <Pressable onPress={pickLogo} className="relative">
            <View className="w-20 h-20 rounded-full bg-blue-50 dark:bg-blue-900/20 items-center justify-center overflow-hidden">
              {logoUri ? (
                <Image source={{ uri: logoUri }} style={{ width: 80, height: 80 }} />
              ) : (
                <Text className="text-blue-600 dark:text-blue-400 font-bold text-2xl">
                  {initial || "?"}
                </Text>
              )}
            </View>
            <View className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-blue-600 items-center justify-center border-2 border-white dark:border-slate-950">
              <MaterialIcons name="photo-camera" size={13} color="white" />
            </View>
          </Pressable>
          <Text className="text-xs text-slate-400 mt-2">Tap to add logo</Text>
        </View>

        <View className="gap-5">
          <FormInput label="Client Name" placeholder="Acme Corp" icon="person" value={name} onChangeText={setName} />
          <FormInput label="Email" placeholder="client@example.com" icon="email" value={email} onChangeText={setEmail} />
          <FormInput label="Phone" placeholder="+1 555 000 0000" icon="phone" value={phone} onChangeText={setPhone} />
          <CountryPicker value={country} onSelect={setCountry} />
          <FormSelect
            label="Industry"
            icon="work"
            value={industry}
            placeholder="Select industry"
            options={INDUSTRIES}
            onSelect={setIndustry}
          />

          {/* Payment Terms */}
          <View>
            <Text className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 mb-3">
              Payment Terms
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {PRESET_TERMS.map((days) => (
                <Pressable
                  key={days}
                  onPress={() => setTermPreset(days)}
                  className={`px-4 py-2.5 rounded-xl border ${
                    termPreset === days
                      ? "bg-blue-600 border-blue-600"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <Text className={`text-sm font-semibold ${
                    termPreset === days ? "text-white" : "text-slate-600 dark:text-slate-400"
                  }`}>
                    {days} days
                  </Text>
                </Pressable>
              ))}
              <Pressable
                onPress={() => setTermPreset("custom")}
                className={`px-4 py-2.5 rounded-xl border ${
                  termPreset === "custom"
                    ? "bg-blue-600 border-blue-600"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                }`}
              >
                <Text className={`text-sm font-semibold ${
                  termPreset === "custom" ? "text-white" : "text-slate-600 dark:text-slate-400"
                }`}>
                  Custom
                </Text>
              </Pressable>
            </View>

            {termPreset === "custom" && (
              <View className="flex-row items-center mt-3 h-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 gap-3">
                <MaterialIcons name="schedule" size={18} color="#94a3b8" />
                <TextInput
                  value={customTerms}
                  onChangeText={setCustomTerms}
                  placeholder="e.g. 21"
                  placeholderTextColor="#94a3b8"
                  keyboardType="number-pad"
                  className="flex-1 text-slate-900 dark:text-white font-medium"
                />
                <Text className="text-slate-400 text-sm">days</Text>
              </View>
            )}
          </View>

          {/* Notes */}
          <View>
            <Text className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 mb-2">
              Notes
            </Text>
            <View className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3">
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Any additional notes..."
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="text-slate-900 dark:text-white font-medium min-h-[80px]"
              />
            </View>
          </View>
        </View>

        {error && (
          <View className="flex-row items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 mt-5">
            <MaterialIcons name="error-outline" size={16} color="#ef4444" />
            <Text className="text-sm text-red-600 dark:text-red-400 flex-1">{error}</Text>
          </View>
        )}

        <Pressable
          onPress={handleSave}
          disabled={isLoading}
          className="h-14 bg-blue-600 rounded-xl items-center justify-center mt-6 disabled:opacity-60"
        >
          {isLoading
            ? <ActivityIndicator color="white" />
            : <Text className="text-white font-bold text-base">Save Client</Text>
          }
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
