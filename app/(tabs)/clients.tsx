import { useEffect, useMemo, useState, useCallback } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Fab } from "../components/fab";
import { SearchBar } from "../components/search-bar";
import { useClientsStore, Client } from "@/stores/clientsStore";
import { useAuthStore } from "@/stores/authStore";

const FILTERS = ["All", "Active", "Overdue", "Inactive"];

const OPEN_STATUSES = ['sent', 'viewed', 'overdue'];

function deriveStatus(client: Client): 'active' | 'overdue' | 'inactive' {
  const invs = client.invoices ?? [];
  if (invs.some((i) => i.status === 'overdue')) return 'overdue';
  if (invs.some((i) => i.status === 'sent' || i.status === 'viewed')) return 'active';
  return 'inactive';
}

function fmt(amount: number) {
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}k`;
  return amount.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export default function ClientsScreen() {
  const { user } = useAuthStore();
  const { clients, isLoading, error, searchQuery, activeFilter, setSearchQuery, setFilter, fetch } = useClientsStore();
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

  const stats = useMemo(() => {
    const allInvoices = clients.flatMap((c) => c.invoices ?? []);
    const outstanding = allInvoices
      .filter((i) => OPEN_STATUSES.includes(i.status))
      .reduce((sum, i) => sum + Number(i.total), 0);
    const active = clients.filter((c) =>
      (c.invoices ?? []).some((i) => OPEN_STATUSES.includes(i.status))
    ).length;
    return { total: clients.length, outstanding, active };
  }, [clients]);

  const filtered = useMemo(() => {
    return clients.filter((c) => {
      const status = deriveStatus(c);
      const matchesFilter =
        activeFilter === 'All' || status === activeFilter.toLowerCase();
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.email ?? '').toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [clients, activeFilter, searchQuery]);

  const isFiltering = searchQuery.length > 0 || activeFilter !== 'All';

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      {/* Sticky search bar */}
      <View className="px-5 pt-3 pb-2">
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search clients..."
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#135bec"
            colors={["#135bec"]}
          />
        }
      >
        {/* Overview Stats — hidden when filtering or searching */}
        {!isFiltering && (
          <View className="px-5 mb-5 mt-1">
            <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Overview</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingRight: 20, paddingVertical: 4 }}
            >
              <OverviewCard label="Total Clients" value={String(stats.total)} trend="All time" icon="people" color="blue" />
              <OverviewCard label="Outstanding" value={`GHS ${fmt(stats.outstanding)}`} trend="Open invoices" icon="wallet" color="orange" />
              <OverviewCard label="Active" value={String(stats.active)} trend="With open invoices" icon="trophy" color="purple" />
            </ScrollView>
          </View>
        )}

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
          className="mb-4"
        >
          {FILTERS.map((filter) => (
            <Pressable
              key={filter}
              onPress={() => setFilter(filter)}
              className={`px-5 py-2 rounded-full border ${
                activeFilter === filter
                  ? 'bg-blue-600 border-blue-600'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <Text className={`font-medium ${activeFilter === filter ? 'text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                {filter}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Client List Header */}
        <View className="flex-row justify-between items-center px-5 mb-3">
          <Text className="text-sm font-bold text-slate-500 uppercase tracking-wide">
            Client List
          </Text>
          <Text className="text-blue-600 font-medium text-sm">
            {filtered.length} {filtered.length === 1 ? 'client' : 'clients'}
          </Text>
        </View>

        {/* Loading */}
        {isLoading && (
          <View className="items-center py-16">
            <ActivityIndicator size="large" color="#135bec" />
          </View>
        )}

        {/* Error */}
        {!isLoading && error && (
          <View className="mx-5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
            <Text className="text-sm text-red-600 dark:text-red-400">{error}</Text>
          </View>
        )}

        {/* Empty State */}
        {!isLoading && !error && filtered.length === 0 && (
          <View className="items-center py-16">
            <Ionicons name="people-outline" size={52} color="#94a3b8" />
            <Text className="text-slate-500 dark:text-slate-400 font-semibold mt-3 text-base">
              {isFiltering ? 'No clients match your filter' : 'No clients yet'}
            </Text>
            {!isFiltering && (
              <Text className="text-slate-400 text-sm mt-1">Tap + to add your first client</Text>
            )}
          </View>
        )}

        {/* Client Cards */}
        <View className="px-5 gap-3">
          {filtered.map((client) => (
            <ClientCard key={client.id} client={client} />
          ))}
        </View>
      </ScrollView>

      <Fab onPress={() => router.push("/create-client")} />
    </View>
  );
}

function OverviewCard({ label, value, trend, icon, color }: {
  label: string; value: string; trend: string;
  icon: keyof typeof Ionicons.glyphMap; color: 'blue' | 'orange' | 'purple';
}) {
  const colorMap = {
    blue:   { bg: 'bg-blue-50 dark:bg-blue-900/20',    icon: '#2563eb', trend: 'text-green-600' },
    orange: { bg: 'bg-orange-50 dark:bg-orange-900/20', icon: '#ea580c', trend: 'text-slate-400' },
    purple: { bg: 'bg-purple-50 dark:bg-purple-900/20', icon: '#9333ea', trend: 'text-slate-400' },
  };
  const c = colorMap[color];

  return (
    <View className="w-40 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
      <View className={`w-9 h-9 rounded-lg ${c.bg} items-center justify-center mb-3`}>
        <Ionicons name={icon} size={18} color={c.icon} />
      </View>
      <Text className="text-slate-500 text-xs font-medium mb-1">{label}</Text>
      <Text className="text-xl font-bold text-slate-900 dark:text-white mb-1">{value}</Text>
      <Text className={`text-[10px] font-medium ${c.trend}`}>{trend}</Text>
    </View>
  );
}

const STATUS_STYLES = {
  active:   { avatarBg: 'bg-green-50 dark:bg-green-900/20',  avatarText: 'text-green-600 dark:text-green-400',  badge: 'bg-green-50 dark:bg-green-900/20',  badgeText: 'text-green-600 dark:text-green-400',  label: 'ACTIVE',   stripColor: '#16a34a' },
  overdue:  { avatarBg: 'bg-red-50 dark:bg-red-900/20',      avatarText: 'text-red-500 dark:text-red-400',       badge: 'bg-red-50 dark:bg-red-900/20',        badgeText: 'text-red-500 dark:text-red-400',      label: 'OVERDUE',  stripColor: '#ef4444' },
  inactive: { avatarBg: 'bg-slate-100 dark:bg-slate-800',    avatarText: 'text-slate-400 dark:text-slate-500',   badge: 'bg-slate-100 dark:bg-slate-800',      badgeText: 'text-slate-400 dark:text-slate-500',  label: 'INACTIVE', stripColor: '#94a3b8' },
};

function deriveOutstanding(client: Client): number {
  return (client.invoices ?? [])
    .filter((i) => OPEN_STATUSES.includes(i.status))
    .reduce((sum, i) => sum + Number(i.total), 0);
}

function fmtAmount(amount: number): string {
  return `GHS ${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function ClientCard({ client }: { client: Client }) {
  const status      = deriveStatus(client);
  const outstanding = deriveOutstanding(client);
  const openCount   = (client.invoices ?? []).filter((i) => OPEN_STATUSES.includes(i.status)).length;
  const initial     = client.name.charAt(0).toUpperCase();
  const s           = STATUS_STYLES[status];

  return (
    <Pressable className="active:opacity-75">
      <View className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        {/* Left status strip */}
        <View
          style={{
            position: 'absolute',
            left: 0, top: 0, bottom: 0,
            width: 4,
            backgroundColor: s.stripColor,
          }}
        />

        <View style={{ paddingLeft: 14, paddingRight: 12, paddingTop: 12, paddingBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {/* Left: avatar + name/email */}
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, minWidth: 0, gap: 10, marginRight: 12 }}>
              <View className={`w-9 h-9 rounded-full ${s.avatarBg} items-center justify-center`} style={{ flexShrink: 0 }}>
                <Text className={`font-bold text-base ${s.avatarText}`}>{initial}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text className="font-semibold text-slate-900 dark:text-white" style={{ fontSize: 14, lineHeight: 19 }} numberOfLines={1}>{client.name}</Text>
                <Text className="text-slate-400 dark:text-slate-500" style={{ fontSize: 11, marginTop: 2 }} numberOfLines={1}>{client.email ?? 'No email'}</Text>
              </View>
            </View>

            {/* Right: pill + amount + invoice count */}
            <View style={{ alignItems: 'flex-end', flexShrink: 0 }}>
              <View className={`px-2 rounded-md ${s.badge}`} style={{ paddingVertical: 3, marginBottom: 5 }}>
                <Text className={`font-bold ${s.badgeText}`} style={{ fontSize: 9 }}>{s.label}</Text>
              </View>
              {outstanding > 0 ? (
                <>
                  <Text className="font-bold text-slate-900 dark:text-white" style={{ fontSize: 15 }}>
                    {fmtAmount(outstanding)}
                  </Text>
                  <Text className="text-slate-400 dark:text-slate-500" style={{ fontSize: 11, marginTop: 2 }}>
                    {openCount} open invoice{openCount !== 1 ? 's' : ''}
                  </Text>
                </>
              ) : (
                <Text className="text-slate-400 dark:text-slate-500 font-medium" style={{ fontSize: 11 }}>No balance</Text>
              )}
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
