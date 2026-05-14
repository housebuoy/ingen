import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export function StatCard({
  label,
  value,
  color,
  icon,
}: {
  label: string;
  value: string;
  color: "green" | "orange" | "red";
  icon: keyof typeof Ionicons.glyphMap;
}) {
const styles = {
    green: {
      bg: "bg-green-50 dark:bg-green-900/20",
      text: "text-green-600 dark:text-green-400",
      hex: "#16a34a", // tailwind green-600
    },
    orange: {
      bg: "bg-orange-50 dark:bg-orange-900/20",
      text: "text-orange-600 dark:text-orange-400",
      hex: "#ea580c", // tailwind orange-600
    },
    red: {
      bg: "bg-red-50 dark:bg-red-900/20",
      text: "text-red-600 dark:text-red-400",
      hex: "#dc2626", // tailwind red-600
    },
  };

  const currentStyle = styles[color];

  return (
    <View className="w-[31%] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
      <View
        className={`w-8 h-8 rounded-full ${currentStyle.bg} items-center justify-center mb-2`}
      >
        <Ionicons name={icon} size={16} color={currentStyle.hex} />
      </View>
      <Text className="text-xs text-slate-500">{label}</Text>
      <Text className="font-semibold text-slate-900 dark:text-white mt-1">
        {value}
      </Text>
    </View>
  );
}
