import { View, Text, TextInput } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";

type Props = {
  label: string;
  placeholder: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  value: string;
  onChangeText: (v: string) => void;
};

export function FormInput({
  label,
  placeholder,
  icon,
  value,
  onChangeText,
}: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View className="space-y-2">
      <Text className="text-xs mb-2 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">
        {label}
      </Text>

      <View
        className={`relative h-14 rounded-xl border flex-row items-center ${
          focused
            ? "border-[#135bec] bg-white dark:bg-slate-900"
            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        }`}
      >
        <MaterialIcons
          name={icon}
          size={22}
          color={focused ? "#135bec" : "#94a3b8"}
          style={{ marginLeft: 16, marginRight: 8 }}
        />

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          className="flex-1 text-slate-900 dark:text-white font-medium"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </View>
    </View>
  );
}
