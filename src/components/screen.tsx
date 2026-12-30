import { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { router } from "expo-router";
import { Edge, SafeAreaView } from "react-native-safe-area-context";

import { IconButton } from "@/components/icon-button";
import { useAppSettings } from "@/context/app-settings-context";
import { contentMaxWidth, displayFont, palette, spacing, touchTarget } from "@/lib/theme";

type ScreenProps = { children: ReactNode; edges?: Edge[] };

export function Screen({ children, edges = ["top"] }: ScreenProps) {
  return (
    <SafeAreaView edges={[...edges, "left", "right"]} style={styles.screen}>
      {children}
    </SafeAreaView>
  );
}

export function Loading() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={palette.teal} />
    </View>
  );
}

function goBack() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace("/");
  }
}

type ScreenHeaderProps = { title: string; back?: boolean; action?: ReactNode };

export function ScreenHeader({ title, back = false, action }: ScreenHeaderProps) {
  const { strings } = useAppSettings();

  return (
    <View style={[styles.header, back && styles.headerBack]}>
      {back ? <IconButton icon="arrow-back" label={strings.recipe.back} onPress={goBack} /> : null}
      <View style={styles.titleWrap}>
        {title ? (
          <Text accessibilityRole="header" style={[styles.title, back && styles.titleSmall]}>
            {title}
          </Text>
        ) : null}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: palette.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    width: "100%",
    maxWidth: contentMaxWidth,
    minHeight: touchTarget + spacing.md,
    alignSelf: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs
  },
  headerBack: { paddingLeft: spacing.xxs },
  titleWrap: { flex: 1 },
  title: { color: palette.ink, fontFamily: displayFont, fontSize: 34, lineHeight: 40 },
  titleSmall: { fontSize: 26, lineHeight: 32 }
});

export const listContentStyle = {
  width: "100%",
  maxWidth: contentMaxWidth,
  alignSelf: "center",
  paddingHorizontal: spacing.md,
  paddingBottom: spacing.xxl,
  gap: spacing.sm
} as const;
