import { ComponentProps } from "react";

import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppSettings } from "@/context/app-settings-context";
import { palette } from "@/lib/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

function tabIcon(active: IconName, inactive: IconName) {
  function TabIcon({ color, focused, size }: { color: string; focused: boolean; size: number }) {
    return <Ionicons name={focused ? active : inactive} color={color} size={size} />;
  }

  return TabIcon;
}

export default function TabsLayout() {
  const { strings } = useAppSettings();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: palette.background },
        tabBarActiveTintColor: palette.teal,
        tabBarInactiveTintColor: palette.inkMuted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        tabBarStyle: {
          height: 62 + insets.bottom,
          paddingTop: 4,
          backgroundColor: palette.surface,
          borderTopColor: palette.border
        }
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: strings.tabs.cook, tabBarIcon: tabIcon("restaurant", "restaurant-outline") }}
      />
      <Tabs.Screen
        name="favoritas"
        options={{ title: strings.tabs.favorites, tabBarIcon: tabIcon("heart", "heart-outline") }}
      />
      <Tabs.Screen
        name="historial"
        options={{ title: strings.tabs.history, tabBarIcon: tabIcon("time", "time-outline") }}
      />
    </Tabs>
  );
}
