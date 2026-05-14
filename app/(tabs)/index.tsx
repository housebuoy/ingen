import { useEffect, useMemo, useState, useCallback } from "react";
import { View, Text, ScrollView, ActivityIndicator, Pressable, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ActivityItem } from "../components/activity-item";
import { StatCard } from "../components/stat-card";
import { AiSuggestion } from "../components/ai-suggestion";
import { Fab } from "../components/fab";
import { useInvoicesStore, Invoice } from "@/stores/invoicesStore";
import { useAuthStore } from "@/stores/authStore";

// ─── helpers ────────────────────────────────────────────────────────────────

function fmtShort(amount: number): string {
  if (amount >= 1000) return `GHS ${(amount / 1000).toFixed(1)}k`;
  return `GHS ${amount.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function fmtFull(amount: number): string {
  return `GHS ${Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function relativeTime(dateStr: string | null): string {
  if (!dateStr) return "";
  const days = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

type ActivityColor = "blue" | "purple" | "green" | "red" | "slate";

function activityMeta(inv: Invoice): {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: ActivityColor;
} {
  switch (inv.status) {
    case "paid":      return { title: `Payment received`,                      icon: "checkmark-circle", color: "green"  };
    case "sent":      return { title: `Invoice ${inv.invoice_number} sent`,    icon: "send",             color: "blue"   };
    case "viewed":    return { title: `Invoice ${inv.invoice_number} viewed`,  icon: "eye",              color: "purple" };
    case "overdue":   return { title: `Invoice ${inv.invoice_number} overdue`, icon: "alert-circle",     color: "red"    };
    case "draft":     return { title: `Draft ${inv.invoice_number} saved`,     icon: "document-text",    color: "slate"  };
    case "cancelled": return { title: `Invoice ${inv.invoice_number} cancelled`,icon: "close-circle",    color: "slate"  };
  }
}

// ─── revenue bar chart ───────────────────────────────────────────────────────

type MonthBucket = { month: string; value: number };

function RevenueChart({ data }: { data: MonthBucket[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const minBarFlex = max * 0.05;

  return (
    <View className="h-28 mt-4 rounded-xl bg-blue-50 dark:bg-slate-800 overflow-hidden">
      {/* bars */}
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          alignItems: "stretch",
          paddingHorizontal: 12,
          paddingTop: 10,
          paddingBottom: 20,
          gap: 6,
        }}
      >
        {data.map(({ month, value }, i) => {
          const isNow = i === data.length - 1;
          const barFlex = Math.max(value, minBarFlex);
          const spacerFlex = max - barFlex;
          return (
            <View key={month} style={{ flex: 1, flexDirection: "column" }}>
              <View style={{ flex: spacerFlex }} />
              <LinearGradient
                colors={isNow ? ["#60a5fa", "#2563eb"] : ["#bfdbfe", "#93c5fd"]}
                style={{ flex: barFlex, borderRadius: 4 }}
              />
            </View>
          );
        })}
      </View>

      {/* month labels */}
      <View
        style={{
          position: "absolute",
          bottom: 5,
          left: 12,
          right: 12,
          flexDirection: "row",
          gap: 6,
        }}
      >
        {data.map(({ month }) => (
          <View key={month} style={{ flex: 1, alignItems: "center" }}>
            <Text style={{ fontSize: 9, color: "#94a3b8" }}>{month}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── screen ──────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { invoices, isLoading, fetch } = useInvoicesStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) fetch(user.id);
  }, [user]);

  const onRefresh = useCallback(async () => {
    if (!user) return;
    setRefreshing(true);
    await fetch(user.id);
    setRefreshing(false);
  }, [user, fetch]);

  const { outstanding, collected, overdue } = useMemo(
    () => ({
      outstanding: invoices
        .filter((i) => i.status === "sent" || i.status === "viewed")
        .reduce((s, i) => s + Number(i.total), 0),
      collected: invoices
        .filter((i) => i.status === "paid")
        .reduce((s, i) => s + Number(i.total), 0),
      overdue: invoices
        .filter((i) => i.status === "overdue")
        .reduce((s, i) => s + Number(i.total), 0),
    }),
    [invoices]
  );

  const monthlyRevenue = useMemo<MonthBucket[]>(() => {
    // Build last-6-months buckets keyed by "YYYY-MM"
    const buckets: Record<string, number> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      buckets[key] = 0;
    }
    invoices
      .filter((i) => i.status === "paid" && i.paid_at)
      .forEach((i) => {
        const d = new Date(i.paid_at!);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        if (key in buckets) buckets[key] += Number(i.total);
      });
    return Object.entries(buckets).map(([key, value]) => ({
      month: new Date(`${key}-01`).toLocaleDateString("en-US", { month: "short" }),
      value,
    }));
  }, [invoices]);

  const overdueInvoices = useMemo(
    () => invoices.filter((i) => i.status === "overdue"),
    [invoices]
  );

  const recentActivity = useMemo(
    () =>
      invoices.slice(0, 5).map((inv) => ({
        ...activityMeta(inv),
        id: inv.id,
        subtitle: inv.clients?.name ?? "Unknown",
        time: relativeTime(inv.issue_date),
      })),
    [invoices]
  );

  return (
    <View className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
        className="px-5 pt-4"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#135bec"
            colors={["#135bec"]}
          />
        }
      >
        {/* AI Suggestion */}
        {overdueInvoices.length > 0 && (
          <AiSuggestion
            suggestion={`You have ${overdueInvoices.length} overdue invoice${overdueInvoices.length > 1 ? "s" : ""} totalling ${fmtFull(overdue)}. Sending a reminder now increases your chance of payment by 3×.`}
            onPress={() => router.push("/(tabs)/invoices")}
          />
        )}

        {/* Revenue Card */}
        <View className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 mb-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-slate-500 text-sm">Total Revenue</Text>
            <Ionicons name="wallet-outline" size={18} color="#64748b" />
          </View>

          <View className="mt-2">
            {isLoading ? (
              <ActivityIndicator color="#135bec" />
            ) : (
              <Text className="text-3xl font-bold text-slate-900 dark:text-white">
                {fmtFull(collected)}
              </Text>
            )}
          </View>

          {isLoading ? (
            <View className="h-28 mt-4 rounded-xl bg-blue-50 dark:bg-slate-800 items-center justify-center">
              <ActivityIndicator color="#93c5fd" />
            </View>
          ) : (
            <RevenueChart data={monthlyRevenue} />
          )}
        </View>

        {/* Quick Stats */}
        <Text className="font-semibold text-slate-900 dark:text-white mb-3">
          Quick Stats
        </Text>

        <View className="flex-row justify-between mb-6">
          <StatCard
            label="Outstanding"
            value={fmtShort(outstanding)}
            color="orange"
            icon="time-outline"
          />
          <StatCard
            label="Collected"
            value={fmtShort(collected)}
            color="green"
            icon="wallet-outline"
          />
          <StatCard
            label="Overdue"
            value={fmtShort(overdue)}
            color="red"
            icon="alert-circle-outline"
          />
        </View>

        {/* Recent Activity */}
        <View className="flex-row items-center justify-between mb-3">
          <Text className="font-semibold text-slate-900 dark:text-white">
            Recent Activity
          </Text>
          <Pressable onPress={() => router.push("/(tabs)/invoices")}>
            <Text className="text-blue-600 text-sm font-medium">View All</Text>
          </Pressable>
        </View>

        {isLoading ? (
          <View className="items-center py-8">
            <ActivityIndicator color="#135bec" />
          </View>
        ) : recentActivity.length === 0 ? (
          <View className="items-center py-8 gap-2">
            <Ionicons name="document-text-outline" size={40} color="#94a3b8" />
            <Text className="text-slate-400 text-sm">
              No invoices yet — tap + to create one
            </Text>
          </View>
        ) : (
          <View className="gap-3">
            {recentActivity.map((item) => (
              <ActivityItem
                key={item.id}
                title={item.title}
                subtitle={item.subtitle}
                time={item.time}
                icon={item.icon}
                color={item.color}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <Fab onPress={() => router.push("/template-picker")} />
    </View>
  );
}
