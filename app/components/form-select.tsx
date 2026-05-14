import { useState } from "react";
import { View, Text, Pressable, Modal, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";

type Props = {
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  value: string;
  placeholder: string;
  options: string[];
  onSelect: (value: string) => void;
};

export function FormSelect({ label, icon, value, placeholder, options, onSelect }: Props) {
  const [open, setOpen] = useState(false);

  function handleSelect(option: string) {
    onSelect(option);
    setOpen(false);
  }

  return (
    <View className="space-y-1.5">
      <Text className="text-xs font-bold mb-2 text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">
        {label}
      </Text>

      <Pressable
        onPress={() => setOpen(true)}
        className="h-14 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex-row items-center px-4"
      >
        <MaterialIcons name={icon} size={20} color="#94a3b8" />
        <Text
          className={`flex-1 ml-3 font-medium ${
            value ? "text-slate-900 dark:text-white" : "text-slate-400"
          }`}
          numberOfLines={1}
        >
          {value || placeholder}
        </Text>
        <MaterialIcons name="arrow-drop-down" size={24} color="#94a3b8" />
      </Pressable>

      <Modal visible={open} animationType="slide" transparent>
        <Pressable
          className="flex-1 bg-black/40"
          onPress={() => setOpen(false)}
        />
        <SafeAreaView className="bg-white dark:bg-slate-900 rounded-t-3xl max-h-[60%]">
          {/* Handle */}
          <View className="items-center pt-3 pb-2">
            <View className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
          </View>

          {/* Title */}
          <View className="flex-row items-center justify-between px-5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">
              {label}
            </Text>
            <Pressable onPress={() => setOpen(false)}>
              <MaterialIcons name="close" size={22} color="#94a3b8" />
            </Pressable>
          </View>

          <FlatList
            data={options}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => handleSelect(item)}
                className="flex-row items-center justify-between px-5 py-4 border-b border-slate-50 dark:border-slate-800 active:bg-slate-50 dark:active:bg-slate-800"
              >
                <Text className="text-base text-slate-800 dark:text-slate-200 font-medium">
                  {item}
                </Text>
                {value === item && (
                  <MaterialIcons name="check" size={20} color="#135bec" />
                )}
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}
