import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export function ActivityItem({
  title,
  subtitle,
  time,
  icon,
  color,
}: {
  title: string;
  subtitle: string;
  time: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: "blue" | "purple" | "green" | "red" | "slate";
}) {
  const colors = {
    blue:   { container: "bg-blue-100 dark:bg-blue-900/30",     hex: "#2563eb" },
    purple: { container: "bg-purple-100 dark:bg-purple-900/30", hex: "#9333ea" },
    green:  { container: "bg-green-100 dark:bg-green-900/30",   hex: "#16a34a" },
    red:    { container: "bg-red-100 dark:bg-red-900/30",       hex: "#dc2626" },
    slate:  { container: "bg-slate-100 dark:bg-slate-800",      hex: "#64748b" },
  };

  return (
    <View className="flex-row mb-2 items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
      <View
        className={`w-9 h-9 rounded-full ${colors[color].container} items-center justify-center`}
      >
        <Ionicons name={icon} size={16} color={colors[color].hex} />
      </View>

      <View className="flex-1">
        <Text className="font-medium text-slate-900 dark:text-white">
          {title}
        </Text>
        <Text className="text-xs text-slate-500">{subtitle}</Text>
      </View>

      <Text className="text-xs text-slate-400">{time}</Text>
    </View>
  );
}
