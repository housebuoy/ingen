import { useState, useMemo } from "react";
import { View, Text, Pressable, Modal, FlatList, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import { Client } from "@/stores/clientsStore";

type Props = {
  clients: Client[];
  value: string;
  onSelect: (name: string) => void;
};

export function ClientPicker({ clients, value, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return q
      ? clients.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            (c.email ?? "").toLowerCase().includes(q)
        )
      : clients;
  }, [clients, search]);

  function handleSelect(client: Client) {
    onSelect(client.name);
    setOpen(false);
    setSearch("");
  }

  function handleClose() {
    setOpen(false);
    setSearch("");
  }

  return (
    <View>
      <Text className="text-xs font-bold mb-2 text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">
        Client
      </Text>

      <Pressable
        onPress={() => setOpen(true)}
        className="h-14 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex-row items-center px-4"
      >
        <MaterialIcons name="person" size={20} color="#94a3b8" />
        <Text
          className={`flex-1 ml-3 font-medium ${value ? "text-slate-900 dark:text-white" : "text-slate-400"}`}
          numberOfLines={1}
        >
          {value || "Select client"}
        </Text>
        <MaterialIcons name="arrow-drop-down" size={24} color="#94a3b8" />
      </Pressable>

      <Modal visible={open} animationType="slide" transparent>
        <Pressable className="flex-1 bg-black/40" onPress={handleClose} />
        <SafeAreaView className="bg-white dark:bg-slate-900 rounded-t-3xl max-h-[75%]">
          <View className="items-center pt-3 pb-2">
            <View className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
          </View>

          <View className="flex-row items-center justify-between px-5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">Select Client</Text>
            <Pressable onPress={handleClose}>
              <MaterialIcons name="close" size={22} color="#94a3b8" />
            </Pressable>
          </View>

          <View className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
            <View className="flex-row items-center bg-slate-100 dark:bg-slate-800 rounded-xl px-3 py-2">
              <Ionicons name="search" size={18} color="#94a3b8" />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search by name or email..."
                placeholderTextColor="#94a3b8"
                autoCorrect={false}
                autoCapitalize="none"
                className="flex-1 ml-2 text-slate-800 dark:text-slate-200 font-medium"
              />
              {search.length > 0 && (
                <Pressable onPress={() => setSearch("")}>
                  <Ionicons name="close-circle" size={16} color="#94a3b8" />
                </Pressable>
              )}
            </View>
          </View>

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const initial = item.name.charAt(0).toUpperCase();
              return (
                <Pressable
                  onPress={() => handleSelect(item)}
                  className="flex-row items-center justify-between px-5 py-3.5 border-b border-slate-50 dark:border-slate-800 active:bg-slate-50 dark:active:bg-slate-800"
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                    <View className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center" style={{ flexShrink: 0 }}>
                      <Text className="text-blue-600 dark:text-blue-400 font-bold text-sm">{initial}</Text>
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text className="font-semibold text-slate-800 dark:text-slate-200" style={{ fontSize: 14 }} numberOfLines={1}>
                        {item.name}
                      </Text>
                      {item.email ? (
                        <Text className="text-slate-400 dark:text-slate-500" style={{ fontSize: 11, marginTop: 2 }} numberOfLines={1}>
                          {item.email}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                  {value === item.name && (
                    <MaterialIcons name="check" size={20} color="#135bec" style={{ marginLeft: 12 }} />
                  )}
                </Pressable>
              );
            }}
            ListEmptyComponent={
              <View className="items-center py-12">
                <Ionicons name="people-outline" size={36} color="#94a3b8" />
                <Text className="text-slate-400 text-sm mt-3">
                  {search ? "No clients match your search" : "No clients yet"}
                </Text>
              </View>
            }
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}
