import { View, TextInput, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onFocus?: () => void;
  onBlur?: () => void;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = "Search...",
  onFocus,
  onBlur,
}: SearchBarProps) {
  return (
    <View className="flex-row items-center bg-white dark:bg-slate-900 rounded-xl px-4 py-3  border border-slate-100 dark:border-slate-800">
      <Ionicons name="search" size={20} color="#94a3b8" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        onFocus={onFocus}
        onBlur={onBlur}
        className="flex-1 ml-3 text-slate-700 dark:text-slate-200 font-medium"
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText("")}>
          <Ionicons name="close-circle" size={18} color="#94a3b8" />
        </Pressable>
      )}
    </View>
  );
}
