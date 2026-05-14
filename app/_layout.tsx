import "../global.css";
import { useEffect, useRef } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useFonts } from "expo-font";
import * as Linking from "expo-linking";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/authStore";

// Tells expo-router that (tabs) is the base of the stack — prevents Android from
// restoring persisted navigation state that lands directly on a modal screen.
export const unstable_settings = {
  initialRouteName: "(tabs)",
};

const MODAL_SCREENS = ["create-client", "template-picker", "create-invoice"];

export default function RootLayout() {
  const [loaded] = useFonts({
    Manrope: require("../assets/fonts/Manrope-VariableFont_wght.ttf"),
  });

  const { session, isLoading, setSession } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();
  const startupGuardDone = useRef(false);

  // Supabase auth state listener
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );
    return () => subscription.unsubscribe();
  }, []);

  // Deep link handler — exchanges the email verification code for a session
  useEffect(() => {
    async function handleUrl(url: string) {
      if (!url.includes("code=") && !url.includes("access_token=")) return;
      await supabase.auth.exchangeCodeForSession(url);
      router.replace("/(auth)/email-verified");
    }

    Linking.getInitialURL().then((url) => {
      if (url) handleUrl(url);
    });

    const sub = Linking.addEventListener("url", ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, []);

  // Auth-based routing
  useEffect(() => {
    if (!loaded || isLoading) return;

    const seg0 = segments[0] as string | undefined;
    const inAuthGroup = seg0 === "(auth)";
    const inOnboarding = segments[1] === "(onboarding)";
    const onEmailVerified = segments[1] === "email-verified";

    // Startup-only guard: Android can restore persisted nav state that lands on a
    // modal with nothing behind it. Only redirect on the very first run — not on
    // every navigation, otherwise pushing a modal would immediately bounce back.
    if (!startupGuardDone.current) {
      startupGuardDone.current = true;
      if (seg0 && MODAL_SCREENS.includes(seg0)) {
        router.replace(session ? "/(tabs)" : "/(auth)/login");
        return;
      }
    }

    if (!session && !inAuthGroup) {
      router.replace("/(auth)/login");
      return;
    }

    if (session && inAuthGroup && !inOnboarding && !onEmailVerified) {
      supabase
        .from("profiles")
        .select("onboarding_completed")
        .eq("id", session.user.id)
        .single()
        .then(({ data }) => {
          if (data?.onboarding_completed) {
            router.replace("/(tabs)");
          } else {
            router.replace("/(auth)/(onboarding)/step-1");
          }
        });
    }
  }, [session, isLoading, loaded, segments]);

  if (!loaded || isLoading) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack initialRouteName="(tabs)" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="create-client" options={{ presentation: "modal", headerShown: false }} />
        <Stack.Screen name="template-picker" options={{ presentation: "modal", headerShown: false }} />
        <Stack.Screen name="create-invoice" options={{ presentation: "modal", headerShown: false }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
