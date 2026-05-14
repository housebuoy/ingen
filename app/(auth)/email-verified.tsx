// app/(auth)/verified.tsx
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import LottieView from "lottie-react-native";

export default function VerifiedScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-[#f6f6f8] dark:bg-[#101622] items-center justify-center px-6">
      {/* Top Animated Circle */}
      <LottieView
        autoPlay
        // ref={animation}
        style={{
          width: 150,
          height: 150,
        //   backgroundColor: "#,
        }}
        // Find more Lottie files at https://lottiefiles.com/featured
        source={require("../../assets/lottie/Success.json")}
      />

      {/* Text Content */}
      <View className="space-y-4 max-w-[320px] text-center mt-4">
        <Text className="text-4xl font-bold text-slate-900 dark:text-white text-center">
          You’re verified
        </Text>
        <Text className="text-base mt-3 text-slate-500 dark:text-slate-400 text-center leading-relaxed">
          Your email has been successfully verified. You can now access all
          features and start managing your finances.
        </Text>
      </View>

      {/* Continue Button */}
      <View className="w-full pt-4 pb-8 mt-4">
        <Pressable
            onPress={() => router.push("/(auth)/(onboarding)/step-1")}
          className="h-14 bg-[#135bec] rounded-xl items-center justify-center flex-row gap-2 active:scale-95"
        >
          <Text className="text-white font-bold text-lg">
            Continue to onboarding
          </Text>
          <MaterialIcons name="arrow-forward" size={20} color="white" />
        </Pressable>
      </View>
    </View>
  );
}
