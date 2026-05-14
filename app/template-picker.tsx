import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  ActivityIndicator,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
} from "react-native-reanimated";
import { useAuthStore } from "@/stores/authStore";
import { useProfileStore } from "@/stores/profileStore";
import { supabase } from "@/lib/supabase";

// ─── data ─────────────────────────────────────────────────────────────────────

const TEMPLATES = [
  { id: "clean", name: "Clean", description: "Simple & elegant", usedCount: 3 },
  {
    id: "bold",
    name: "Bold",
    description: "Strong first impression",
    usedCount: 1,
  },
  {
    id: "classic",
    name: "Classic",
    description: "Traditional business",
    usedCount: 0,
  },
  {
    id: "modern",
    name: "Modern",
    description: "Contemporary & fresh",
    usedCount: 5,
  },
  { id: "minimal", name: "Minimal", description: "Less is more", usedCount: 0 },
];

const ACCENTS = [
  { id: "blue", hex: "#2563eb" },
  { id: "violet", hex: "#7c3aed" },
  { id: "green", hex: "#16a34a" },
  { id: "orange", hex: "#ea580c" },
  { id: "slate", hex: "#475569" },
];

type Template = (typeof TEMPLATES)[number];

// ─── thumbnails (always light — represent paper documents) ────────────────────

function LogoBox({ uri, size = 22, radius = 5 }: { uri: string; size?: number; radius?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: radius, overflow: "hidden", backgroundColor: "#f8fafc", borderWidth: 0.5, borderColor: "#e2e8f0", alignItems: "center", justifyContent: "center" }}>
      <Image source={{ uri }} style={{ width: size - 4, height: size - 4 }} resizeMode="contain" />
    </View>
  );
}

function CleanThumb({ color, logoUri }: { color: string; logoUri?: string | null }) {
  return (
    <View style={{ flex: 1, padding: 10, backgroundColor: "#fff" }}>
      <View style={{ alignItems: "center", marginBottom: 5 }}>
        {logoUri
          ? <LogoBox uri={logoUri} size={22} radius={5} />
          : <Text style={{ fontSize: 5.5, color: "#cbd5e1", letterSpacing: 1.5 }}>COMPANY NAME</Text>
        }
      </View>
      <View
        style={{ height: 0.5, backgroundColor: "#e2e8f0", marginBottom: 5 }}
      />
      <Text
        style={{
          fontSize: 8,
          fontWeight: "700",
          color: "#0f172a",
          marginBottom: 1,
        }}
      >
        INVOICE
      </Text>
      <Text style={{ fontSize: 5, color: "#94a3b8", marginBottom: 7 }}>
        #INV-0001 · Apr 2025
      </Text>
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 4,
          }}
        >
          <View
            style={{
              width: 54,
              height: 3,
              backgroundColor: "#f1f5f9",
              borderRadius: 1,
            }}
          />
          <View
            style={{
              width: 20,
              height: 3,
              backgroundColor: "#f1f5f9",
              borderRadius: 1,
            }}
          />
        </View>
      ))}
      <View
        style={{
          height: 0.5,
          backgroundColor: "#e2e8f0",
          marginTop: 2,
          marginBottom: 4,
        }}
      />
      <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
        <Text style={{ fontSize: 7, fontWeight: "700", color }}>GHS 3,500</Text>
      </View>
    </View>
  );
}

function BoldThumb({ color, logoUri }: { color: string; logoUri?: string | null }) {
  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={{ backgroundColor: color, paddingHorizontal: 10, paddingVertical: 9, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View>
          <Text style={{ fontSize: 9, fontWeight: "800", color: "#fff", letterSpacing: 0.5 }}>INVOICE</Text>
          <Text style={{ fontSize: 5, color: "rgba(255,255,255,0.65)", marginTop: 1 }}>#INV-0001</Text>
        </View>
        {logoUri
          ? <View style={{ width: 20, height: 20, borderRadius: 4, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" }}>
              <Image source={{ uri: logoUri }} style={{ width: 16, height: 16 }} resizeMode="contain" />
            </View>
          : <View style={{ width: 20, height: 20, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 8, fontWeight: "800", color: "rgba(255,255,255,0.55)" }}>B</Text>
            </View>
        }
      </View>
      <View style={{ padding: 10 }}>
        <Text style={{ fontSize: 5, color: "#94a3b8", marginBottom: 1 }}>
          BILL TO
        </Text>
        <Text
          style={{
            fontSize: 7,
            fontWeight: "700",
            color: "#0f172a",
            marginBottom: 6,
          }}
        >
          Acme Corp
        </Text>
        {[0, 1].map((i) => (
          <View
            key={i}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 4,
            }}
          >
            <View
              style={{
                width: 52,
                height: 3,
                backgroundColor: "#f1f5f9",
                borderRadius: 1,
              }}
            />
            <View
              style={{
                width: 18,
                height: 3,
                backgroundColor: "#f1f5f9",
                borderRadius: 1,
              }}
            />
          </View>
        ))}
        <View
          style={{
            backgroundColor: color + "18",
            borderRadius: 4,
            paddingHorizontal: 7,
            paddingVertical: 4,
            flexDirection: "row",
            justifyContent: "space-between",
            marginTop: 5,
          }}
        >
          <Text style={{ fontSize: 6.5, fontWeight: "700", color }}>Total</Text>
          <Text style={{ fontSize: 6.5, fontWeight: "700", color }}>
            GHS 3,500
          </Text>
        </View>
      </View>
    </View>
  );
}

function ClassicThumb({ color, logoUri }: { color: string; logoUri?: string | null }) {
  return (
    <View style={{ flex: 1, padding: 9, backgroundColor: "#fff" }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 5 }}>
        <View>
          {logoUri
            ? <View style={{ width: 28, height: 20, borderRadius: 3, overflow: "hidden", backgroundColor: "#f8fafc", borderWidth: 0.5, borderColor: "#e2e8f0", alignItems: "center", justifyContent: "center" }}>
                <Image source={{ uri: logoUri }} style={{ width: 24, height: 18 }} resizeMode="contain" />
              </View>
            : <>
                <View style={{ width: 28, height: 4, backgroundColor: "#0f172a", borderRadius: 1, marginBottom: 2 }} />
                <Text style={{ fontSize: 4.5, color: "#94a3b8" }}>Your Company</Text>
              </>
          }
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontSize: 8, fontWeight: "700", color: "#0f172a" }}>
            INVOICE
          </Text>
          <Text style={{ fontSize: 4.5, color: "#94a3b8" }}>#INV-0001</Text>
        </View>
      </View>
      <View
        style={{ height: 0.5, backgroundColor: "#e2e8f0", marginBottom: 5 }}
      />
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginBottom: 5,
        }}
      >
        <View>
          <Text style={{ fontSize: 4.5, color: "#94a3b8", marginBottom: 1 }}>
            BILL TO
          </Text>
          <View
            style={{
              width: 38,
              height: 3,
              backgroundColor: "#e2e8f0",
              borderRadius: 1,
            }}
          />
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontSize: 4.5, color: "#94a3b8", marginBottom: 1 }}>
            DATE
          </Text>
          <View
            style={{
              width: 26,
              height: 3,
              backgroundColor: "#e2e8f0",
              borderRadius: 1,
            }}
          />
        </View>
      </View>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: color + "18",
          borderRadius: 2,
          paddingHorizontal: 4,
          paddingVertical: 2.5,
          marginBottom: 3,
        }}
      >
        <Text style={{ flex: 1, fontSize: 4.5, color, fontWeight: "700" }}>
          DESCRIPTION
        </Text>
        <Text style={{ fontSize: 4.5, color, fontWeight: "700" }}>AMOUNT</Text>
      </View>
      {[0, 1].map((i) => (
        <View
          key={i}
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 3,
          }}
        >
          <View
            style={{
              width: 56,
              height: 3,
              backgroundColor: "#f1f5f9",
              borderRadius: 1,
            }}
          />
          <View
            style={{
              width: 20,
              height: 3,
              backgroundColor: "#f1f5f9",
              borderRadius: 1,
            }}
          />
        </View>
      ))}
      <View
        style={{
          height: 0.5,
          backgroundColor: "#e2e8f0",
          marginTop: 3,
          marginBottom: 4,
        }}
      />
      <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
        <Text style={{ fontSize: 7, fontWeight: "700", color: "#0f172a" }}>
          GHS 3,500
        </Text>
      </View>
    </View>
  );
}

function ModernThumb({ color, logoUri }: { color: string; logoUri?: string | null }) {
  return (
    <View style={{ flex: 1, flexDirection: "row", backgroundColor: "#fff" }}>
      <View style={{ width: 5, backgroundColor: color }} />
      <View style={{ flex: 1, padding: 9 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 7 }}>
          {logoUri
            ? <LogoBox uri={logoUri} size={20} radius={5} />
            : <View style={{ width: 20, height: 20, borderRadius: 5, backgroundColor: color + "20", alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 9, fontWeight: "800", color }}>C</Text>
              </View>
          }
          <Text
            style={{
              fontSize: 7.5,
              fontWeight: "800",
              color: "#0f172a",
              letterSpacing: 0.4,
            }}
          >
            INVOICE
          </Text>
        </View>
        <Text style={{ fontSize: 4.5, color: "#94a3b8", marginBottom: 1 }}>
          CLIENT
        </Text>
        <Text
          style={{
            fontSize: 6.5,
            fontWeight: "600",
            color: "#0f172a",
            marginBottom: 7,
          }}
        >
          Acme Corp
        </Text>
        {[0, 1].map((i) => (
          <View
            key={i}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 4,
            }}
          >
            <View
              style={{
                width: 44,
                height: 3,
                backgroundColor: "#f1f5f9",
                borderRadius: 1,
              }}
            />
            <View
              style={{
                width: 17,
                height: 3,
                backgroundColor: "#f1f5f9",
                borderRadius: 1,
              }}
            />
          </View>
        ))}
        <View
          style={{
            marginTop: 4,
            backgroundColor: color,
            borderRadius: 4,
            paddingHorizontal: 6,
            paddingVertical: 4,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ fontSize: 6.5, color: "#fff", fontWeight: "700" }}>
            Total
          </Text>
          <Text style={{ fontSize: 6.5, color: "#fff", fontWeight: "700" }}>
            3,500
          </Text>
        </View>
      </View>
    </View>
  );
}

function MinimalThumb({ color, logoUri }: { color: string; logoUri?: string | null }) {
  return (
    <View style={{ flex: 1, backgroundColor: "#fff", justifyContent: "center", alignItems: "center", padding: 10 }}>
      {logoUri
        ? <View style={{ width: 34, height: 34, borderRadius: 9, overflow: "hidden", backgroundColor: "#f8fafc", borderWidth: 0.5, borderColor: "#e2e8f0", alignItems: "center", justifyContent: "center", marginBottom: 4 }}>
            <Image source={{ uri: logoUri }} style={{ width: 28, height: 28 }} resizeMode="contain" />
          </View>
        : <Text style={{ fontSize: 30, fontWeight: "200", color: "#e2e8f0", marginBottom: 4 }}>C</Text>
      }
      <Text
        style={{
          fontSize: 5,
          color: "#cbd5e1",
          letterSpacing: 2.5,
          marginBottom: 10,
        }}
      >
        INVOICE
      </Text>
      <View
        style={{
          width: 48,
          height: 0.5,
          backgroundColor: "#e2e8f0",
          marginBottom: 10,
        }}
      />
      <Text
        style={{
          fontSize: 14,
          fontWeight: "300",
          color: "#0f172a",
          marginBottom: 2,
        }}
      >
        3,500.00
      </Text>
      <Text style={{ fontSize: 5, color, letterSpacing: 1 }}>GHS</Text>
    </View>
  );
}

function TemplateThumbnail({ id, color, logoUri }: { id: string; color: string; logoUri?: string | null }) {
  switch (id) {
    case "bold":    return <BoldThumb color={color} logoUri={logoUri} />;
    case "classic": return <ClassicThumb color={color} logoUri={logoUri} />;
    case "modern":  return <ModernThumb color={color} logoUri={logoUri} />;
    case "minimal": return <MinimalThumb color={color} logoUri={logoUri} />;
    default:        return <CleanThumb color={color} logoUri={logoUri} />;
  }
}

// ─── template card ────────────────────────────────────────────────────────────

function TemplateCard({
  template,
  selected,
  accentColor,
  logoUri,
  index,
  onPress,
}: {
  template: Template;
  selected: boolean;
  accentColor: string;
  logoUri?: string | null;
  index: number;
  onPress: () => void;
}) {
  // Entrance stagger — starts 14px below, opacity 0
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(14);

  // Selection ring — springs in from scale 0.88
  const ringOpacity = useSharedValue(selected ? 1 : 0);
  const ringScale = useSharedValue(selected ? 1 : 0.88);

  // Checkmark — springs in from scale 0.3, never from zero
  const checkScale = useSharedValue(selected ? 1 : 0.3);
  const checkOpacity = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    const delay = Math.min(index, 4) * 65;
    const cfg = { duration: 300, easing: Easing.bezier(0.23, 1, 0.32, 1) };
    opacity.value = withDelay(delay, withTiming(1, cfg));
    translateY.value = withDelay(delay, withTiming(0, cfg));
  }, [index, opacity, translateY]);

  useEffect(() => {
    // Spring for the ring gives it a satisfying "snap" on selection
    ringOpacity.value = withTiming(selected ? 1 : 0, { duration: 200 });
    // Replace unsupported 'bounce' option with 'damping' for spring behavior
    // withSpring doesn't accept a duration option; use spring config fields only
    ringScale.value = withSpring(selected ? 1 : 0.88, {
      damping: 12,
    });
    checkScale.value = withSpring(selected ? 1 : 0.3, {
      damping: 10,
    });
    checkOpacity.value = withTiming(selected ? 1 : 0, { duration: 180 });
  }, [selected, ringOpacity, ringScale, checkScale, checkOpacity]);

  const enterStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ scale: ringScale.value }],
  }));
  const checkStyle = useAnimatedStyle(() => ({
    opacity: checkOpacity.value,
    transform: [{ scale: checkScale.value }],
  }));

  return (
    <Animated.View style={[enterStyle, { width: 148, marginRight: 12 }]}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          { transform: [{ scale: pressed ? 0.97 : 1 }] },
        ]}
      >
        {/* Selection ring — absolute, outside card bounds */}
        <Animated.View
          pointerEvents="none"
          style={[
            ringStyle,
            {
              position: "absolute",
              top: -3,
              right: -3,
              bottom: -3,
              left: -3,
              borderRadius: 20,
              borderWidth: 2.5,
              borderColor: accentColor,
              zIndex: 10,
            },
          ]}
        />

        <View className="bg-white rounded-2xl overflow-hidden border border-slate-100">
          {/* Thumbnail preview — always light (paper) */}
          <View style={{ height: 118, overflow: "hidden" }}>
            <TemplateThumbnail id={template.id} color={accentColor} logoUri={logoUri} />
          </View>

          <View className="h-px bg-slate-100" />

          {/* Card footer */}
          <View className="px-3 py-2.5">
            <View className="flex-row items-center justify-between">
              <Text className="text-[13px] font-bold text-slate-900">
                {template.name}
              </Text>
              {/* Checkmark — always rendered, hidden via scale+opacity */}
              <Animated.View style={checkStyle}>
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    backgroundColor: accentColor,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="checkmark" size={12} color="#fff" />
                </View>
              </Animated.View>
            </View>

            <Text className="text-[10px] text-slate-400 mt-0.5">
              {template.description}
            </Text>

            {template.usedCount > 0 && (
              <View className="flex-row items-center mt-1.5 gap-1.5">
                <View
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: accentColor + "70",
                  }}
                />
                <Text className="text-[9.5px] text-slate-400">
                  Used {template.usedCount}{" "}
                  {template.usedCount === 1 ? "time" : "times"}
                </Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── screen ───────────────────────────────────────────────────────────────────

export default function TemplatePickerScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { profile, fetch: fetchProfile } = useProfileStore();

  const [selectedId, setSelectedId] = useState("clean");
  const [selectedColor, setSelectedColor] = useState("#2563eb");
  const [showCustomize, setShowCustomize] = useState(false);
  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [logoUploading, setLogoUploading] = useState(false);

  useEffect(() => {
    if (user && !profile) fetchProfile(user.id);
  }, [user, profile, fetchProfile]);

  useEffect(() => {
    if (profile?.logo_url) setLogoUri(profile.logo_url);
  }, [profile]);

  const selectedTemplate = TEMPLATES.find((t) => t.id === selectedId)!;

  async function handleChangeLogo() {
    if (!user) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (result.canceled) return;

    const asset = result.assets[0];
    // Show the local image instantly — thumbnails update before upload finishes
    setLogoUri(asset.uri);
    setLogoUploading(true);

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

      const { data: { publicUrl } } = supabase.storage.from("business-logos").getPublicUrl(fileName);

      await supabase.from("profiles").update({ logo_url: publicUrl }).eq("id", user.id);

      setLogoUri(publicUrl);
      fetchProfile(user.id);
    } catch {
      setLogoUri(null);
    } finally {
      setLogoUploading(false);
    }
  }

  function handleUse() {
    router.push({
      pathname: "/create-invoice",
      params: { template: selectedId, color: selectedColor },
    });
  }

  return (
    <SafeAreaView
      className="flex-1 bg-slate-50 dark:bg-slate-950"
      edges={["top"]}
    >
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 pt-3 pb-4">
        <Pressable
          onPress={() => router.back()}
          className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center"
          style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
        >
          <Ionicons name="close" size={20} color="#64748b" />
        </Pressable>
        <Text className="text-base font-bold text-slate-900 dark:text-white">
          New Invoice
        </Text>
        <View className="w-9" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      >
        {/* Hero */}
        <View className="px-5 mb-5">
          <Text
            className="text-[26px] font-extrabold text-slate-900 dark:text-white"
            style={{ letterSpacing: -0.5 }}
          >
            Pick a template
          </Text>
          <Text className="text-sm text-slate-400 dark:text-slate-500 mt-1">
            Choose how your invoice looks to clients.
          </Text>
        </View>

        {/* Cards — paddingVertical gives the selection ring room to breathe */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 6 }}
        >
          {TEMPLATES.map((t, i) => (
            <TemplateCard
              key={t.id}
              template={t}
              selected={selectedId === t.id}
              accentColor={selectedColor}
              logoUri={logoUri}
              index={i}
              onPress={() => setSelectedId(t.id)}
            />
          ))}
        </ScrollView>

        {/* Customize toggle */}
        <View className="px-5 mt-6">
          <Pressable
            onPress={() => setShowCustomize((v) => !v)}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            className="flex-row items-center justify-between bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-3.5"
          >
            <View className="flex-row items-center gap-3">
              <View className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 items-center justify-center">
                <Ionicons
                  name="color-palette-outline"
                  size={17}
                  color="#64748b"
                />
              </View>
              <View>
                <Text className="text-sm font-semibold text-slate-900 dark:text-white">
                  Customize
                </Text>
                <Text className="text-[11px] text-slate-400 dark:text-slate-500">
                  Accent color · Logo
                </Text>
              </View>
            </View>
            <Ionicons
              name={showCustomize ? "chevron-up" : "chevron-down"}
              size={18}
              color="#94a3b8"
            />
          </Pressable>

          {showCustomize && (
            <View className="mt-4 gap-5">
              {/* Accent color */}
              <View>
                <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">
                  Accent Color
                </Text>
                <View className="flex-row gap-3">
                  {ACCENTS.map((a) => (
                    <Pressable
                      key={a.id}
                      onPress={() => setSelectedColor(a.hex)}
                      style={({ pressed }) => [
                        { transform: [{ scale: pressed ? 0.88 : 1 }] },
                      ]}
                    >
                      <View
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 19,
                          backgroundColor: a.hex,
                          alignItems: "center",
                          justifyContent: "center",
                          borderWidth: selectedColor === a.hex ? 3 : 0,
                          borderColor: "#fff",
                          shadowColor: a.hex,
                          shadowOpacity: selectedColor === a.hex ? 0.45 : 0,
                          shadowRadius: 8,
                          shadowOffset: { width: 0, height: 3 },
                          elevation: selectedColor === a.hex ? 5 : 0,
                        }}
                      >
                        {selectedColor === a.hex && (
                          <Ionicons name="checkmark" size={16} color="#fff" />
                        )}
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Logo */}
              <View>
                <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">
                  Logo
                </Text>

                {logoUri ? (
                  <View style={{ backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: "#f1f5f9", alignItems: "center", paddingVertical: 20, paddingHorizontal: 16 }}>
                    {/* Tappable logo — image fills area, overlay sits on top */}
                    <Pressable
                      onPress={handleChangeLogo}
                      disabled={logoUploading}
                      style={({ pressed }) => ({
                        width: 88, height: 88, borderRadius: 16,
                        borderWidth: 1, borderColor: "#e2e8f0",
                        backgroundColor: "#f8fafc",
                        overflow: "hidden",
                        opacity: pressed ? 0.82 : 1,
                      })}
                    >
                      <Image
                        source={{ uri: logoUri }}
                        style={{ width: 88, height: 88 }}
                        resizeMode="contain"
                      />
                      {/* Overlay strip — "Change" */}
                      <View
                        pointerEvents="none"
                        style={{
                          position: "absolute", left: 0, right: 0, bottom: 0,
                          height: 26, backgroundColor: "rgba(0,0,0,0.52)",
                          alignItems: "center", justifyContent: "center",
                          flexDirection: "row", gap: 4,
                        }}
                      >
                        {logoUploading
                          ? <ActivityIndicator size="small" color="rgba(255,255,255,0.9)" />
                          : (
                            <>
                              <Ionicons name="camera-outline" size={12} color="rgba(255,255,255,0.9)" />
                              <Text style={{ color: "rgba(255,255,255,0.9)", fontSize: 10, fontWeight: "600" }}>Change</Text>
                            </>
                          )
                        }
                      </View>
                    </Pressable>

                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12 }}>
                      {!logoUploading && (
                        <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: "#16a34a", alignItems: "center", justifyContent: "center" }}>
                          <Ionicons name="checkmark" size={10} color="#fff" />
                        </View>
                      )}
                      <Text style={{ fontSize: 13, fontWeight: "600", color: "#0f172a" }}>
                        {logoUploading ? "Saving logo…" : "Logo added"}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>
                      Appears on all invoice templates
                    </Text>
                  </View>
                ) : (
                    <Pressable
                      onPress={handleChangeLogo}
                      disabled={logoUploading}
                      style={({ pressed }) => [{
                        height: 64, borderRadius: 14,
                        borderWidth: 1.5, borderColor: "#e2e8f0", borderStyle: "dashed",
                        alignItems: "center", justifyContent: "center",
                        flexDirection: "row", gap: 8,
                        backgroundColor: pressed ? "#f8fafc" : "#fff",
                        opacity: logoUploading ? 0.6 : 1,
                      }]}
                    >
                      {logoUploading
                        ? <ActivityIndicator color="#94a3b8" />
                        : <>
                            <Ionicons name="image-outline" size={18} color="#94a3b8" />
                            <Text style={{ fontSize: 14, color: "#94a3b8" }}>Add company logo</Text>
                          </>
                      }
                    </Pressable>
                  )}
                </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Fixed CTA */}
      <View
        className="absolute inset-x-0 bottom-0 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 w-full"
        style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: insets.bottom + 14 }}
      >
        {/* Background lives on the View, not the Pressable — fixes Android paint bug */}
        <View
          style={{
            height: 58,
            borderRadius: 16,
            backgroundColor: selectedColor,
            overflow: "hidden",
            paddingHorizontal: 20,
            paddingVertical: 10,
          }}
        >
          <Pressable
            onPress={handleUse}
            android_ripple={{ color: "rgba(255,255,255,0.18)", borderless: false }}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.92 : 1,
              width: "100%",
            })}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ color: "#fff", fontSize: 17, fontWeight: "700" }} className="text-center">Continue</Text>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </View>
            <Text style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, marginTop: 2 }}>
              {selectedTemplate.name} template
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
