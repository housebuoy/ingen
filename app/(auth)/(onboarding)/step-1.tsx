import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { StepProgress } from "@/app/components/step-progress";

export default function OnboardingWelcomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-[#f6f6f8] dark:bg-[#101622] items-center relative">
      
      {/* Top Gradient Overlay */}
      <View className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-blue-50/80 to-transparent dark:from-primary/5 dark:to-transparent" />

      {/* Header */}
      <View className="w-full max-w-[420px] px-6 pt-12 pb-4 flex-row items-center justify-between z-10">
        {/* Back Button */}
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-slate-300 dark:text-slate-400 active:bg-slate-100 dark:active:bg-slate-800"
        >
          <MaterialIcons name="arrow-back" color={'#64748b'} size={22} />
        </Pressable>

        {/* Step Indicator */}
        <StepProgress currentStep={1} totalSteps={5} />

      </View>

      {/* Main Content */}
      <View className="w-full max-w-[420px] px-6 flex-col z-10">
        <View className=" justify-center gap-8 py-4">

          {/* Icon */}
        <View className="items-center mt-6">
          <View className="w-20 h-20 bg-[#337af4] flex rounded-3xl items-center justify-center shadow-lg shadow-blue-500/30 rotate-3">
            <MaterialIcons name="rocket-launch" size={40} color="white" />
          </View>
        </View>

          {/* Title & Description */}
          <View className="space-y-2">
            <Text className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              Let’s set up your business in under{" "}
              <Text className="text-primary text-[#337af4]">2 minutes</Text>
            </Text>

            <Text className="text-slate-500 dark:text-slate-400 text-xl leading-relaxed mt-2">
              We&apos;ll ask for a few details to customize your invoicing experience
              and activate AI features.
            </Text>
          </View>

          {/* Feature List */}
          <View className="mt-2 space-y-5">

            {/* Feature Item */}
            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center mt-0.5">
                <MaterialIcons name="bolt" size={20} color="#135bec" />
              </View>
              <View>
                <Text className="font-bold text-lg text-slate-800 dark:text-slate-200">
                  Instant Setup
                </Text>
                <Text className="text-base text-slate-500 dark:text-slate-400 mt-1">
                  Automated configuration based on your industry.
                </Text>
              </View>
            </View>

            {/* Feature Item */}
            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center mt-0.5">
                <MaterialIcons name="verified-user" size={20} color="#135bec" />
              </View>
              <View>
                <Text className="font-bold text-lg text-slate-800 dark:text-slate-200">
                  Secure & Compliant
                </Text>
                <Text className="text-base text-slate-500 dark:text-slate-400 mt-1">
                  Bank-grade security for your financial data.
                </Text>
              </View>
            </View>

            {/* Feature Item */}
            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center mt-0.5">
                <MaterialIcons name="auto-awesome" size={20} color="#135bec" />
              </View>
              <View>
                <Text className="font-bold text-lg text-slate-800 dark:text-slate-200">
                  AI Powered
                </Text>
                <Text className="text-base text-slate-500 dark:text-slate-400 mt-1">
                  Smart suggestions for pricing and content.
                </Text>
              </View>
            </View>

          </View>
        </View>
      </View>

      {/* Footer */}
      <View className="w-full max-w-[420px] px-6 pb-8 z-10 mt-10">
        <Pressable
          onPress={() => router.push("/(auth)/(onboarding)/step-2")}
          className="h-14 bg-[#135bec] rounded-xl items-center justify-center flex-row gap-2 active:scale-95"
        >
          <Text className="text-white font-bold text-lg">
            Get Started
          </Text>
          <MaterialIcons name="arrow-forward" size={20} color="white" />
        </Pressable>

        <Text className="text-center mt-5 text-xs text-slate-400 dark:text-slate-500">
          You can always skip and{" "}
          <Text className="text-slate-600 dark:text-slate-300 font-semibold">
            finish later
          </Text>{" "}
          in settings.
        </Text>
      </View>
    </View>
  );
}
