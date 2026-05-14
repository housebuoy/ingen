import { useEffect } from "react";
import { View, Text, Pressable, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuthStore } from "@/stores/authStore";
import { useProfileStore } from "@/stores/profileStore";

export function NavigationHeader({ route, options }: any) {
  const isHome = route.name === "index";
  const isClients = route.name === "clients";
  const isInvoices = route.name === "invoices";
  const isSettings = route.name === "settings";
  const title = options.title || route.name;

  const { user } = useAuthStore();
  const { profile, fetch } = useProfileStore();

  useEffect(() => {
    if (user && !profile) fetch(user.id);
  }, [user]);

  const displayName =
    profile?.full_name ??
    profile?.business_name ??
    user?.email?.split("@")[0] ??
    "there";

  const initial = displayName.charAt(0).toUpperCase();

  return (
    <SafeAreaView className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
      {isHome ? (
        <View className="px-5 pt-2 pb-3 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/40 items-center justify-center border border-white dark:border-slate-800">
              <Text className="text-blue-600 dark:text-blue-400 font-bold text-base">
                {initial}
              </Text>
            </View>

            <View>
              <Text className="text-xs text-slate-500 font-medium">
                Welcome back,
              </Text>
              <Text className="text-base font-bold text-slate-900 dark:text-white">
                {displayName}
              </Text>
            </View>
          </View>

          <Pressable className="w-10 h-10 rounded-full bg-blue-600 items-center justify-center">
            <Ionicons name="notifications-outline" size={20} color="white" />
          </Pressable>
        </View>
      ) : (
        <View className="flex-row items-center justify-between px-5 py-3">
          <Text className="text-3xl font-bold text-slate-900 dark:text-white capitalize">
            {title}
          </Text>

          {isSettings ? (
            <Pressable
              onPress={() => Linking.openURL("mailto:support@ingen.app?subject=Help%20%26%20Support")}
              className="w-10 h-10 rounded-full bg-blue-600 items-center justify-center shadow-lg shadow-blue-200"
            >
              <Ionicons name="help-circle-outline" size={22} color="white" />
            </Pressable>
          ) : (
            <Pressable
              onPress={() => router.push(isClients ? "/create-client" : "/create-invoice")}
              className="w-10 h-10 rounded-full bg-blue-600 items-center justify-center shadow-lg shadow-blue-200"
            >
              {isClients ? (
                <Ionicons name="person-add" size={20} color="white" />
              ) : isInvoices ? (
                <MaterialCommunityIcons name="file-document-plus-outline" size={22} color="white" />
              ) : (
                <Ionicons name="add" size={24} color="white" />
              )}
            </Pressable>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}
