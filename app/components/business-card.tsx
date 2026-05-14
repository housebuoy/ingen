import { View, Text, Pressable } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

type Props = {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  description: string;
  color: string;
  selected: boolean;
  onPress: () => void;
};

export function BusinessTypeCard({
  icon,
  title,
  description,
  color,
  selected,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      className={`relative h-44 rounded-2xl border-2 p-5 justify-between ${
        selected
          ? "border-background-primary bg-primary/5"
          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
      }`}
    >
      {/* Icon */}
      <View
        className="w-12 h-12 rounded-xl items-center justify-center bg-slate-100 dark:bg-slate-800"
      >
        <MaterialIcons
          name={icon}
          size={28}
          color={color}
        />
      </View>

      {/* Text */}
      <View>
        <Text
          className={`text-lg font-bold ${
            selected ? "text-background-primary" : "text-slate-900 dark:text-white"
          }`}
        >
          {title}
        </Text>
        <Text className="text-xs font-medium text-slate-400 mt-1">
          {description}
        </Text>
      </View>

      {/* Check */}
      {selected && (
        <View className="absolute top-4 right-4">
          <MaterialIcons name="check-circle" size={20} color="#135bec" />
        </View>
      )}
    </Pressable>
  );
}
