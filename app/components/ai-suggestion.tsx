import { useState, useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface AiSuggestionProps {
  suggestion: string;
  onPress?: () => void;
  autoHideMs?: number; // auto-dismiss after this many ms (default 10s)
}

export const AiSuggestion = ({
  suggestion,
  onPress,
  autoHideMs = 10000,
}: AiSuggestionProps) => {
  const [dismissed, setDismissed] = useState(false);

  // Auto-dismiss after timeout
  useEffect(() => {
    const timer = setTimeout(() => setDismissed(true), autoHideMs);
    return () => clearTimeout(timer);
  }, [autoHideMs]);

  if (dismissed) {
    return (
      <Pressable
        onPress={() => setDismissed(false)}
        className="flex-row items-center gap-2 self-start bg-blue-50 dark:bg-slate-900 border border-blue-100 dark:border-slate-800 rounded-full px-3 py-1.5 mb-4"
      >
        <Ionicons name="sparkles" size={13} color="#2563eb" />
        <Text className="text-xs font-semibold text-blue-600 dark:text-blue-400">
          AI suggestion
        </Text>
        <View className="w-1.5 h-1.5 rounded-full bg-blue-500" />
      </Pressable>
    );
  }

  return (
    <View className="bg-blue-50 dark:bg-slate-900 border border-blue-100 dark:border-slate-800 rounded-2xl p-4 mb-6">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Ionicons name="sparkles" size={18} color="#2563eb" />
          <Text className="font-semibold text-slate-900 dark:text-white">
            AI Suggestion
          </Text>
        </View>

        <View className="flex-row items-center gap-3">
          {onPress && (
            <Pressable onPress={onPress}>
              <Text className="text-blue-600 font-medium text-sm">Review</Text>
            </Pressable>
          )}
          <Pressable onPress={() => setDismissed(true)} hitSlop={8}>
            <Ionicons name="close" size={18} color="#94a3b8" />
          </Pressable>
        </View>
      </View>

      <Text className="text-slate-600 dark:text-slate-400 text-sm mt-3 leading-relaxed">
        {suggestion}
      </Text>
    </View>
  );
};
