import React from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  SafeAreaView,
  StatusBar,
  ViewStyle,
  useColorScheme,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

// --- 1. Screen Container (Handles Safe Area & BG) ---
export function ScreenContainer({ children }: { children: React.ReactNode }) {
  const isDark = useColorScheme() === "dark";
  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 pt-2">
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View className="flex-1">{children}</View>
    </SafeAreaView>
  );
}

// --- 2. Screen Header (Title + Actions) ---
interface HeaderProps {
  title: string;
  onSearchPress?: () => void;
  onAddPress?: () => void;
}

export function ScreenHeader({ title, onSearchPress, onAddPress }: HeaderProps) {
  return (
    <View className="flex-row items-center justify-between px-5 mb-4 mt-2">
      <Text className="text-3xl font-bold text-slate-900 dark:text-white">
        {title}
      </Text>
      <View className="flex-row gap-3">
        {onSearchPress && (
          <Pressable
            onPress={onSearchPress}
            className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center"
          >
            <Ionicons name="search" size={20} color="#64748b" />
          </Pressable>
        )}
        {onAddPress && (
          <Pressable
            onPress={onAddPress}
            className="w-10 h-10 rounded-full bg-blue-600 items-center justify-center shadow-lg shadow-blue-200"
          >
            <Ionicons name="add" size={24} color="white" />
          </Pressable>
        )}
      </View>
    </View>
  );
}

// --- 3. Search Bar ---
interface SearchBarProps {
  placeholder?: string;
  showFilterIcon?: boolean;
}

export function SearchBar({
  placeholder = "Search...",
  showFilterIcon = false,
}: SearchBarProps) {
  return (
    <View className="px-5 mb-6">
      <View className="flex-row items-center bg-white dark:bg-slate-900 rounded-xl px-4 py-3 shadow-sm border border-slate-100 dark:border-slate-800">
        <Ionicons name="search" size={20} color="#94a3b8" />
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          className="flex-1 ml-3 text-slate-700 dark:text-slate-200 font-medium text-base"
        />
        {showFilterIcon && (
          <View className="bg-blue-50 dark:bg-blue-900/20 p-1.5 rounded-md">
            <Ionicons name="options" size={18} color="#2563eb" />
          </View>
        )}
      </View>
    </View>
  );
}

// --- 4. Filter Tabs ---
interface FilterTabsProps {
  filters: string[];
  activeFilter?: string;
  onFilterPress?: (filter: string) => void;
}

export function FilterTabs({
  filters,
  activeFilter = "All", // Default to first
  onFilterPress,
}: FilterTabsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
      className="mb-6"
    >
      {filters.map((filter) => {
        const isActive = filter === activeFilter;
        return (
          <Pressable
            key={filter}
            onPress={() => onFilterPress?.(filter)}
            className={`px-5 py-2 rounded-full border ${
              isActive
                ? "bg-blue-600 border-blue-600"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            }`}
          >
            <Text
              className={`font-medium ${
                isActive
                  ? "text-white"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {filter}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// --- 5. Floating Action Button (FAB) ---
interface FABProps {
  onPress?: () => void;
  label?: string; // Optional text below button (like "Profile")
}

export function FloatingActionBtn({ onPress, label }: FABProps) {
  return (
    <View className="absolute bottom-8 right-5 items-center">
      <Pressable
        onPress={onPress}
        className="w-16 h-16 rounded-full bg-blue-600 items-center justify-center shadow-xl shadow-blue-500/30"
      >
        <Ionicons name="add" size={32} color="white" />
      </Pressable>
      {label && (
        <Text className="text-[10px] font-medium text-slate-500 mt-1">
          {label}
        </Text>
      )}
    </View>
  );
}