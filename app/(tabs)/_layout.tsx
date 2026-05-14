import { Tabs } from "expo-router";
import { View, useColorScheme } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NavigationHeader } from "../components/navigation-header";


export default function TabsLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View className="flex-1 ">
      <Tabs
        screenOptions={{
          headerShown: true,
          header: (props) => <NavigationHeader {...props} />,
          tabBarShowLabel: true,
          tabBarStyle: {
            height: 70,
            paddingBottom: 10,
            backgroundColor: isDark ? "#101622" : "#FFFFFF",
            borderWidth: 0,
            borderColor: isDark ? "#101622" : "#FFFFFF",
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="invoices"
          options={{
            title: "Invoices",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="document-text-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="clients"
          options={{
            title: "Clients",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="people-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="settings"
          options={{
            title: "Settings",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="settings-outline" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}
