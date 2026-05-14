import { View, Text, TextInput, Pressable, ScrollView, Image, ActivityIndicator } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import { router } from "expo-router";
import { useAuthStore } from "@/stores/authStore";

export default function Login() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { signIn, signUp } = useAuthStore();

  async function handleSubmit() {
    setError(null);
    setIsLoading(true);

    if (mode === "signup") {
      const { error } = await signUp(email, password);
      setIsLoading(false);
      if (error) {
        setError(error);
      } else {
        router.push({ pathname: "/(auth)/verify-email", params: { email } });
      }
    } else {
      const { error } = await signIn(email, password);
      setIsLoading(false);
      if (error) setError(error);
      // on success, root layout's onAuthStateChange redirects to /(tabs)
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-[#f6f6f8] dark:bg-[#101622]"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 24,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <View className="w-full max-w-md self-center gap-6">
        {/* Logo */}
        <View className="items-center gap-4">
          <View className="w-14 h-14 bg-[#135bec] rounded-2xl items-center justify-center">
            <Image
              source={require("../../assets/images/ingen-logo-white.png")}
              style={{ width: 28, height: 28 }}
              resizeMode="contain"
            />
          </View>

          <View className="items-center">
            <Text className="text-2xl font-bold text-slate-900 dark:text-white text-center">
              Manage your finances effortlessly.
            </Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400 text-center mt-1">
              Track invoices and payments with AI assistance.
            </Text>
          </View>
        </View>

        {/* Auth Toggle */}
        <View className="flex-row bg-slate-200 dark:bg-slate-800 rounded-xl p-1">
          {["login", "signup"].map((item) => (
            <Pressable
              key={item}
              onPress={() => {
                setMode(item as "login" | "signup");
                setError(null);
              }}
              className={`flex-1 py-3 rounded-lg ${
                mode === item ? "bg-white dark:bg-slate-700" : ""
              }`}
            >
              <Text
                className={`text-center font-bold ${
                  mode === item
                    ? "text-[#135bec] dark:text-white"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {item === "login" ? "Log In" : "Sign Up"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Form */}
        <View className="gap-5">
          {/* Email */}
          <View>
            <Text className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1">
              Email Address
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="name@business.com"
              placeholderTextColor="#94a3b8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              className="h-14 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
          </View>

          {/* Password */}
          <View>
            <View className="flex-row justify-between mb-2 ml-1">
              <Text className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Password
              </Text>
              <Text className="text-xs font-bold text-[#135bec]">
                Forgot Password?
              </Text>
            </View>

            <View className="relative">
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="••••••••"
                placeholderTextColor="#94a3b8"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                className="h-14 pl-4 pr-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />

              <Pressable
                onPress={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
              >
                <MaterialIcons
                  name={showPassword ? "visibility-off" : "visibility"}
                  size={20}
                  color="#94a3b8"
                />
              </Pressable>
            </View>
          </View>

          {/* Error */}
          {error && (
            <View className="flex-row items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
              <MaterialIcons name="error-outline" size={16} color="#ef4444" />
              <Text className="text-sm text-red-600 dark:text-red-400 flex-1">{error}</Text>
            </View>
          )}

          {/* Primary Button */}
          <Pressable
            className="h-14 bg-[#135bec] rounded-xl items-center justify-center flex-row gap-2 disabled:opacity-60"
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Text className="text-white font-bold">
                  {mode === "login" ? "Log In" : "Create Account"}
                </Text>
                <MaterialIcons name="arrow-forward" size={20} color="white" />
              </>
            )}
          </Pressable>
        </View>

        {/* Divider */}
        <View className="flex-row items-center gap-3">
          <View className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
          <Text className="text-xs font-semibold text-slate-400 uppercase">
            Or continue with
          </Text>
          <View className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
        </View>

        {/* Social Buttons */}
        <View className="flex-row gap-4">
          <Pressable className="flex-1 h-14 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 items-center justify-center">
            <Text className="font-bold text-slate-700 dark:text-white">
              Google
            </Text>
          </Pressable>

          <Pressable className="flex-1 h-14 rounded-xl bg-black items-center justify-center">
            <Text className="font-bold text-white">Apple</Text>
          </Pressable>
        </View>

        {/* Footer */}
        <Text className="text-xs text-center text-slate-400 dark:text-slate-500 leading-relaxed pb-6">
          By continuing, you agree to our{" "}
          <Text className="font-semibold text-slate-600 dark:text-slate-300">
            Terms
          </Text>{" "}
          &{" "}
          <Text className="font-semibold text-slate-600 dark:text-slate-300">
            Privacy Policy
          </Text>
          .
        </Text>
      </View>
    </ScrollView>
  );
}
