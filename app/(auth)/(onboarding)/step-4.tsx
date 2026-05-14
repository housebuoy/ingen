import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  Image,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { StepProgress } from "@/app/components/step-progress";
import { useRouter } from "expo-router";
import { useOnboardingStore } from "@/stores/onboardingStore";
import { useAuthStore } from "@/stores/authStore";
import { supabase } from "@/lib/supabase";

export default function InvoicePreferencesScreen() {
  const router = useRouter();
  const store = useOnboardingStore();
  const { user } = useAuthStore();

  const [logo, setLogo] = useState<string | null>(store.logoUri);
  const [uploading, setUploading] = useState(false);
  const [numbering, setNumbering] = useState<"simple" | "prefixed">(store.invoiceNumbering);
  const [chargeTax, setChargeTax] = useState(store.chargeTax);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      base64: false,
    });

    if (result.canceled || !user) return;

    const asset = result.assets[0];
    setUploading(true);

    try {
      const ext = asset.uri.split(".").pop()?.toLowerCase() ?? "jpg";
      const mimeType = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
      const fileName = `${user.id}.${ext}`;

      const response = await fetch(asset.uri);
      const blob = await response.blob();

      const { error: uploadError } = await supabase.storage
        .from("business-logos")
        .upload(fileName, blob, { upsert: true, contentType: mimeType });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("business-logos")
        .getPublicUrl(fileName);

      setLogo(publicUrl);
      store.setField("logoUri", publicUrl);
    } catch {
      // silently fail — user can retry or skip
    } finally {
      setUploading(false);
    }
  };

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark px-6 gap-6">
      {/* Header */}
      <View className="space-y-4">
        <View className="flex-row items-center justify-between pt-12">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full items-center justify-center"
          >
            <MaterialIcons name="arrow-back" size={22} color="#94a3b8" />
          </Pressable>

          <StepProgress currentStep={4} totalSteps={5} />
        </View>
      </View>

      {/* Title */}
      <View className="my-2">
        <Text className="text-[32px] font-extrabold leading-tight text-slate-900 dark:text-white">
          Invoice Preferences
        </Text>
        <Text className="text-slate-500 dark:text-slate-400 font-medium">
          Customize how your business appears on invoices sent to clients.
        </Text>
      </View>

      {/* Business Logo */}
      <View className="mb-4">
        <Text className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 mb-2">
          Business Logo
        </Text>

        <TouchableOpacity
          onPress={pickImage}
          disabled={uploading}
          className="h-32 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-500 bg-background-light dark:bg-background-dark items-center justify-center"
        >
          {uploading ? (
            <ActivityIndicator color="#135bec" />
          ) : logo ? (
            <View className="items-center gap-2">
              <Image source={{ uri: logo }} className="w-20 h-20 rounded-xl" resizeMode="contain" />
              <Text className="text-xs text-slate-400">Tap to change</Text>
            </View>
          ) : (
            <>
              <View className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center mb-2">
                <MaterialIcons
                  name="add-photo-alternate"
                  size={20}
                  color="#135bec"
                />
              </View>
              <Text className="font-semibold text-slate-900 dark:text-slate-300">
                Tap to upload
              </Text>
              <Text className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                JPG or PNG, max 2MB
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Numbering Style */}
      <View className="mb-2">
        <Text className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1 mb-2">
          Numbering Style
        </Text>

        <View className="flex-row gap-4">
          {/* Simple */}
          <TouchableOpacity
            onPress={() => setNumbering("simple")}
            className={`flex-1 p-4 rounded-xl border-2 dark:bg-background-dark ${
              numbering === "simple"
                ? "border-background-primary bg-background-primary/5 dark:bg-background-primary/10"
                : "border-slate-200  dark:border-slate-600 bg-white dark:bg-background-dark"
            }`}
          >
            <Text className="text-xs font-bold text-slate-400 uppercase">
              Simple
            </Text>
            <Text className="text-lg font-bold text-slate-900 mt-1 dark:text-slate-300">#0001</Text>
          </TouchableOpacity>

          {/* Prefixed */}
          <TouchableOpacity
            onPress={() => setNumbering("prefixed")}
            className={`flex-1 p-4 rounded-xl border-2 ${
              numbering === "prefixed"
                ? "border-background-primary bg-background-primary/5 dark:bg-background-primary/10"
                : "border-slate-200 dark:border-slate-600 bg-white dark:bg-background-dark"
            }`}
          >
            <Text className="text-xs font-bold text-slate-400 uppercase">
              Prefixed
            </Text>
            <Text className="text-lg font-bold text-slate-900 mt-1 dark:text-slate-300">
              INV-001
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tax Toggle */}
      <View className="flex-row items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-background-dark mb-5">
        <View className="flex-row items-center gap-3">
          <View className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center">
            <MaterialIcons name="percent" size={18} color="#135bec" />
          </View>
          <View>
            <Text className="font-bold text-slate-900 dark:text-white">Charge Tax/VAT</Text>
            <Text className="text-xs text-slate-400 mt-1">
              Add tax line items to invoices
            </Text>
          </View>
        </View>

        <Switch
          value={chargeTax}
          thumbColor="#135BEC"
          trackColor={{
            false: "#E2E8F0", // Slate-200 (Off state)
            true: "#A3B8F2", // Your Primary Blue (On state)
          }}
          onValueChange={setChargeTax}
        />
      </View>

      {/* Actions */}
      <TouchableOpacity
        onPress={() => {
          store.setField("invoiceNumbering", numbering);
          store.setField("chargeTax", chargeTax);
          router.push("/(auth)/(onboarding)/step-5");
        }}
        className="h-14 bg-background-primary rounded-xl flex-row items-center justify-center gap-2">
        
        <Text className="text-white font-bold text-lg z-50">Continue</Text>
        <Ionicons name="arrow-forward" size={18} color="white" />
      </TouchableOpacity>

      <TouchableOpacity>
        <Text className="text-center text-base font-semibold text-slate-500">
          Skip for now
        </Text>
      </TouchableOpacity>
    </View>
  );
}
