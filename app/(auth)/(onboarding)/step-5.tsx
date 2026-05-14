import { View, Text, TouchableOpacity, Switch, Pressable, ActivityIndicator } from "react-native";
import { useState } from "react";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { StepProgress } from "@/app/components/step-progress";
import { router } from "expo-router";
import { useOnboardingStore } from "@/stores/onboardingStore";
import { useAuthStore } from "@/stores/authStore";

export default function AISetupScreen() {
  const store = useOnboardingStore();
  const { user } = useAuthStore();
  const [autoDescriptions, setAutoDescriptions] = useState(store.autoDescriptions);
  const [smartReminders, setSmartReminders] = useState(store.smartReminders);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFinish() {
    if (!user) return;
    store.setField("autoDescriptions", autoDescriptions);
    store.setField("smartReminders", smartReminders);
    setIsLoading(true);
    setError(null);
    const { error } = await store.saveProfile(user.id);
    setIsLoading(false);
    if (error) {
      setError(error);
    } else {
      store.reset();
      router.replace("/(tabs)");
    }
  }

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark px-6 gap-6">
      {/* Top Section */}
      <View className="gap-8">
        {/* Step Badge */}
        <View className="space-y-4">
          <View className="flex-row items-center justify-between pt-12">
            <Pressable
              onPress={() => router.back()}
              className="w-10 h-10 rounded-full items-center justify-center"
            >
              <MaterialIcons name="arrow-back" size={22} color="#94a3b8" />
            </Pressable>

            <StepProgress currentStep={5} totalSteps={5} />
          </View>
        </View>

        {/* Hero */}
        <View className="items-center text-center gap-4 ">
          <View className="items-center mt-6">
            <View className="w-20 h-20 bg-[#337af4] flex rounded-3xl items-center justify-center shadow-lg shadow-blue-500/30 rotate-3 mb-">
              <MaterialIcons name="auto-awesome" size={40} color="white" />
            </View>
          </View>

          <View className="gap-2">
            <Text className="text-[32px] text-center font-extrabold leading-tight text-slate-900 dark:text-white">
              Configure your AI
            </Text>
            <Text className="text-slate-500 dark:text-slate-400 font-medium text-center">
              Save time by letting our AI handle descriptions and payment
              follow-ups.
            </Text>
          </View>
        </View>

        {/* Preferences */}
        <View className="gap-4 mt-2">
          {/* Auto Descriptions */}
          <View className="flex-row items-center justify-between p-4 dark:bg-background-dark rounded-xl border dark:border-slate-600 border-slate-200 bg-white ">
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center">
                <MaterialIcons name="edit-note" size={22} color="#135bec" />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center justify-between">
                  <Text className="text-lg font-bold text-slate-900 dark:text-white">
                    Auto Descriptions
                  </Text>
                  <Switch
                    value={autoDescriptions}
                    thumbColor="#135BEC"
                    trackColor={{
                      false: "#E2E8F0", // Slate-200 (Off state)
                      true: "#A3B8F2", // Your Primary Blue (On state)
                    }}
                    onValueChange={setAutoDescriptions}
                  />
                </View>

                <Text className="text-xs -mt-4 font-medium text-slate-500 pr-8">
                  AI generates professional item descriptions automatically.
                </Text>
              </View>
            </View>
          </View>
          {/* Smart Reminders */}
          <View className="flex-row items-center justify-between  p-4 rounded-xl border dark:bg-background-dark dark:border-slate-600 border-slate-200 bg-white mb-5">
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center">
                <MaterialIcons name="edit-note" size={22} color="#135bec" />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center justify-between">
                  <Text className="text-lg font-bold text-slate-900 dark:text-white">
                    Smart Reminders
                  </Text>
                  <Switch
                    value={smartReminders}
                    onValueChange={setSmartReminders}
                    thumbColor="#135BEC"
                    trackColor={{
                      false: "#E2E8F0", // Slate-200 (Off state)
                      true: "#A3B8F2", // Your Primary Blue (On state)
                    }}
                  />
                </View>

                <Text className="text-xs -mt-4 font-medium text-slate-500 pr-8">
                  Automatically prompt clients for payment at optimal times.
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Bottom Actions */}
      <View className="gap-5 mt-4 mb-4">
        {error && (
          <View className="flex-row items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
            <MaterialIcons name="error-outline" size={16} color="#ef4444" />
            <Text className="text-sm text-red-600 dark:text-red-400 flex-1">{error}</Text>
          </View>
        )}

        <TouchableOpacity
          onPress={handleFinish}
          disabled={isLoading}
          className="h-14 bg-background-primary rounded-xl flex-row items-center justify-center gap-3 shadow-lg disabled:opacity-60"
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Text className="text-white font-bold text-base">Finish Setup</Text>
              <Ionicons name="checkmark" size={20} color="white" />
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace("/(tabs)")}>
          <Text className="text-center text-base font-semibold text-slate-500">
            Skip for now
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
