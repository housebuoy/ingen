import { View, Text, Pressable } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { supabase } from "@/lib/supabase";

export default function VerifyEmailScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [resendStatus, setResendStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleResend() {
    if (!email || resendStatus === "sending") return;
    setResendStatus("sending");
    const { error } = await supabase.auth.resend({ type: "signup", email });
    setResendStatus(error ? "error" : "sent");
  }

  return (
    <View className="flex-1 bg-[#f6f6f8] dark:bg-[#101622] px-6 justify-center">

      {/* Icon */}
      <View className="items-center mb-8">
        <View className="w-32 h-32 items-center justify-center">
          <View className="absolute inset-0 rounded-full bg-blue-600/10 animate-pulse" />
          <View className="w-24 h-24 rounded-full bg-blue-600/10 items-center justify-center">
            <MaterialIcons name="mark-email-unread" size={48} color="#135bec" />
          </View>
        </View>
      </View>

      {/* Text */}
      <View className="items-center text-center space-y-4">
        <Text className="text-4xl font-bold text-slate-900 dark:text-white text-center">
          Verify your email address
        </Text>

        <Text className="text-base mt-3 text-slate-500 dark:text-slate-400 text-center leading-relaxed">
          We&apos;ve sent a verification link to{" "}
          <Text className="font-bold text-slate-700 dark:text-slate-200">
            {email ?? "your email"}
          </Text>
          . Please check your inbox and click the link to activate your account.
        </Text>
      </View>

      {/* Actions */}
      <View className="mt-10 space-y-4">
        <Pressable
          className="h-14 bg-[#135bec] rounded-xl items-center justify-center flex-row gap-2 active:scale-95"
          onPress={() => router.push("/(auth)/email-verified")}
        >
          <Text className="text-white font-bold text-lg">
            I&apos;ve verified my email
          </Text>
          <MaterialIcons name="arrow-forward" size={20} color="white" />
        </Pressable>

        <View className="items-center space-y-2">
          <Pressable onPress={handleResend} disabled={resendStatus === "sending" || resendStatus === "sent"}>
            <Text className="text-base font-semibold text-slate-600 dark:text-slate-300 mt-5">
              {resendStatus === "sending"
                ? "Sending…"
                : resendStatus === "sent"
                ? "Email sent!"
                : resendStatus === "error"
                ? "Failed — tap to retry"
                : "Resend email"}
            </Text>
          </Pressable>

          <Text className="text-sm text-slate-400 dark:text-slate-500 mt-3">
            Wrong email?{" "}
            <Text
              className="text-[#135bec] font-semibold"
              onPress={() => router.back()}
            >
              Change it
            </Text>
          </Text>
        </View>
      </View>
    </View>
  );
}
