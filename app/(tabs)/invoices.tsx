import { useEffect, useMemo, useState, useCallback } from "react";
import {
  View, Text, ScrollView,
  Pressable, ActivityIndicator, useColorScheme, RefreshControl, Alert,
} from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { AiSuggestion } from "../components/ai-suggestion";
import { Fab } from "../components/fab";
import { SearchBar } from "../components/search-bar";
import { useInvoicesStore, Invoice, InvoiceStatus } from "@/stores/invoicesStore";
import { useAuthStore } from "@/stores/authStore";
import { supabase } from "@/lib/supabase";

const FILTERS = ["All", "Draft", "Sent", "Paid", "Overdue"];

function fmt(amount: number, currency = "GHS") {
  return `${currency} ${Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// ─── status style ─────────────────────────────────────────────────────────────

type StatusStyle = {
  container: string;
  text: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  stripColor: string;
};

function getStatusStyle(status: InvoiceStatus, isDark: boolean): StatusStyle {
  switch (status) {
    case "sent":
      return { container: "bg-blue-50 dark:bg-blue-500/10", text: "text-blue-600 dark:text-blue-400", label: "SENT",      icon: "send",             iconColor: isDark ? "#60a5fa" : "#2563eb", stripColor: "#2563eb" };
    case "viewed":
      return { container: "bg-blue-50 dark:bg-blue-500/10", text: "text-blue-600 dark:text-blue-400", label: "VIEWED",    icon: "eye",              iconColor: isDark ? "#60a5fa" : "#2563eb", stripColor: "#2563eb" };
    case "overdue":
      return { container: "bg-red-50 dark:bg-red-500/10",   text: "text-red-600 dark:text-red-400",   label: "OVERDUE",   icon: "alert-circle",     iconColor: isDark ? "#f87171" : "#dc2626", stripColor: "#ef4444" };
    case "paid":
      return { container: "bg-green-50 dark:bg-green-500/10", text: "text-green-600 dark:text-green-400", label: "PAID", icon: "checkmark-circle", iconColor: isDark ? "#4ade80" : "#16a34a", stripColor: "#16a34a" };
    case "cancelled":
      return { container: "bg-slate-100 dark:bg-slate-800", text: "text-slate-500 dark:text-slate-400", label: "CANCELLED", icon: "close-circle",  iconColor: isDark ? "#94a3b8" : "#64748b", stripColor: "#e2e8f0" };
    default:
      return { container: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400", label: "DRAFT",  icon: "document-text",    iconColor: isDark ? "#94a3b8" : "#475569", stripColor: "#94a3b8" };
  }
}

// ─── urgency text ─────────────────────────────────────────────────────────────

function getUrgency(inv: Invoice): { text: string; urgent: boolean } {
  if (inv.status === "paid" && inv.paid_at) {
    const d = new Date(inv.paid_at);
    return { text: `Paid ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`, urgent: false };
  }
  if (inv.status === "draft")     return { text: "Not yet sent", urgent: false };
  if (inv.status === "cancelled") return { text: "Cancelled", urgent: false };
  if (!inv.due_date)              return { text: "No due date", urgent: false };

  const due   = new Date(inv.due_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  const diff = Math.round((due.getTime() - today.getTime()) / 86400000);

  if (inv.status === "overdue") {
    const days = Math.abs(diff);
    return { text: `${days} day${days !== 1 ? "s" : ""} overdue`, urgent: true };
  }
  if (diff <= 0)  return { text: "Due today", urgent: true };
  if (diff === 1) return { text: "Due tomorrow", urgent: false };
  if (diff <= 3)  return { text: `Due in ${diff} days`, urgent: true };
  if (diff <= 14) return { text: `Due in ${diff} days`, urgent: false };
  return { text: `Due ${due.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`, urgent: false };
}

// ─── smart AI message ─────────────────────────────────────────────────────────

function buildAiMessage(invoices: Invoice[]): string | null {
  const overdue = invoices.filter((i) => i.status === "overdue" && i.due_date);
  if (overdue.length === 0) return null;

  const worst = [...overdue].sort(
    (a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime()
  )[0];

  const days = Math.floor(
    (Date.now() - new Date(worst.due_date!).getTime()) / 86400000
  );
  const name = worst.clients?.name ?? "A client";

  if (overdue.length === 1) {
    return `${name} is ${days} day${days !== 1 ? "s" : ""} late on ${fmt(worst.total, worst.currency)}. Tap to send a reminder.`;
  }

  const total = overdue.reduce((s, i) => s + Number(i.total), 0);
  return `${name} is ${days} days late. You have ${fmt(total, worst.currency)} overdue across ${overdue.length} invoices. Follow up now.`;
}

// ─── screen ───────────────────────────────────────────────────────────────────

export default function InvoicesScreen() {
  const isDark = useColorScheme() === "dark";
  const { user } = useAuthStore();
  const { invoices, isLoading, error, activeFilter, searchQuery, setFilter, setSearchQuery, fetch } = useInvoicesStore();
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

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesFilter =
        activeFilter === "All" ||
        inv.status.toLowerCase() === activeFilter.toLowerCase();
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        (inv.clients?.name ?? "").toLowerCase().includes(q) ||
        inv.invoice_number.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [invoices, activeFilter, searchQuery]);

  const aiMessage = useMemo(() => buildAiMessage(invoices), [invoices]);

  async function markPaid(invoiceId: string) {
    const { error } = await supabase
      .from("invoices")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", invoiceId);
    if (!error && user) fetch(user.id);
  }

  function sendReminder(clientName: string) {
    Alert.alert(
      "Send Reminder",
      `Send a payment reminder to ${clientName}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send",
          onPress: () =>
            Alert.alert("Reminder sent", `A reminder has been sent to ${clientName}.`),
        },
      ]
    );
  }

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      {/* Sticky search */}
      <View className="px-5 pt-3 pb-2">
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search client or invoice #..."
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        className="px-5"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#135bec"
            colors={["#135bec"]}
          />
        }
      >
        {/* Filter pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4 mt-1">
          {FILTERS.map((filter) => (
            <Pressable
              key={filter}
              onPress={() => setFilter(filter)}
              className={`px-6 py-2 rounded-full mr-2 border ${
                activeFilter === filter
                  ? "bg-blue-600 border-blue-600"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
              }`}
            >
              <Text className={`font-medium ${activeFilter === filter ? "text-white" : "text-slate-600 dark:text-slate-400"}`}>
                {filter}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Smart AI banner */}
        {aiMessage && (
          <AiSuggestion
            suggestion={aiMessage}
            onPress={() => setFilter("Overdue")}
          />
        )}

        {isLoading && (
          <View className="items-center py-16">
            <ActivityIndicator size="large" color="#135bec" />
          </View>
        )}

        {!isLoading && error && (
          <View className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 mb-4">
            <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text>
          </View>
        )}

        {!isLoading && !error && filtered.length === 0 && (
          <View className="items-center py-16">
            <Ionicons name="document-text-outline" size={52} color="#94a3b8" />
            <Text className="text-slate-500 dark:text-slate-400 font-semibold mt-3 text-base">
              {searchQuery || activeFilter !== "All" ? "No invoices match your filter" : "No invoices yet"}
            </Text>
            {activeFilter === "All" && !searchQuery && (
              <Text className="text-slate-400 text-sm mt-1">Tap + to create your first invoice</Text>
            )}
          </View>
        )}

        <View className="gap-2">
          {filtered.map((item) => (
            <InvoiceCard
              key={item.id}
              item={item}
              isDark={isDark}
              onMarkPaid={() => markPaid(item.id)}
              onSendReminder={() => sendReminder(item.clients?.name ?? "the client")}
            />
          ))}
        </View>
      </ScrollView>

      <Fab onPress={() => router.push("/template-picker")} />
    </View>
  );
}

// ─── invoice card ─────────────────────────────────────────────────────────────

function InvoiceCard({
  item,
  isDark,
  onMarkPaid,
  onSendReminder,
}: {
  item: Invoice;
  isDark: boolean;
  onMarkPaid: () => void;
  onSendReminder: () => void;
}) {
  const style   = getStatusStyle(item.status, isDark);
  const urgency = getUrgency(item);
  const client  = item.clients?.name ?? "Unknown Client";
  const initial = client.charAt(0).toUpperCase();
  const canAct  = item.status === "sent" || item.status === "viewed" || item.status === "overdue";

  return (
    <ReanimatedSwipeable
      overshootLeft={false}
      overshootRight={false}
      friction={2}
      renderLeftActions={canAct ? () => (
        <Pressable
          onPress={onMarkPaid}
          style={{ width: 80, justifyContent: "center", alignItems: "center", backgroundColor: "#16a34a", borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }}
        >
          <Ionicons name="checkmark-circle" size={22} color="white" />
          <Text style={{ color: "white", fontSize: 10, fontWeight: "700", marginTop: 4 }}>Mark Paid</Text>
        </Pressable>
      ) : undefined}
      renderRightActions={canAct ? () => (
        <Pressable
          onPress={onSendReminder}
          style={{ width: 80, justifyContent: "center", alignItems: "center", backgroundColor: "#2563eb", borderTopRightRadius: 16, borderBottomRightRadius: 16 }}
        >
          <Ionicons name="send" size={20} color="white" />
          <Text style={{ color: "white", fontSize: 10, fontWeight: "700", marginTop: 4 }}>Remind</Text>
        </Pressable>
      ) : undefined}
    >
      <View className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        {/* Left status strip */}
        <View
          style={{
            position: "absolute",
            left: 0, top: 0, bottom: 0,
            width: 4,
            backgroundColor: style.stripColor,
          }}
        />

        <View style={{ paddingLeft: 14, paddingRight: 12, paddingTop: 12, paddingBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {/* Left: avatar + name/invoice# */}
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, minWidth: 0, gap: 10, marginRight: 12 }}>
              <View className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center" style={{ flexShrink: 0 }}>
                <Text className="text-blue-600 dark:text-blue-400 font-bold text-base">{initial}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text className="font-semibold text-slate-900 dark:text-white" style={{ fontSize: 14, lineHeight: 19 }} numberOfLines={1}>{client}</Text>
                <Text className="text-slate-400 dark:text-slate-500" style={{ fontSize: 11, marginTop: 2, letterSpacing: 0.3 }} numberOfLines={1}>{item.invoice_number}</Text>
              </View>
            </View>

            {/* Right: pill + amount + urgency */}
            <View style={{ alignItems: 'flex-end', flexShrink: 0 }}>
              <View className={`flex-row items-center px-2 rounded-md gap-1 ${style.container}`} style={{ paddingVertical: 3, marginBottom: 5 }}>
                <Ionicons name={style.icon} size={9} color={style.iconColor} />
                <Text className={`font-bold ${style.text}`} style={{ fontSize: 9 }}>{style.label}</Text>
              </View>
              <Text className="font-bold text-slate-900 dark:text-white" style={{ fontSize: 15 }}>
                {fmt(item.total, item.currency)}
              </Text>
              <Text
                className={`font-medium ${urgency.urgent ? "text-red-500 dark:text-red-400" : "text-slate-400 dark:text-slate-500"}`}
                style={{ fontSize: 11, marginTop: 2 }}
              >{urgency.text}</Text>
            </View>
          </View>
        </View>
      </View>
    </ReanimatedSwipeable>
  );
}
