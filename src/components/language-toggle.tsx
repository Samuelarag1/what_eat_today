import { Pressable, StyleSheet, Text, View } from "react-native";

import { palette, radius, touchTarget } from "@/lib/theme";
import { Locale } from "@/types/domain";

type LanguageToggleProps = { locale: Locale; onChange: (locale: Locale) => void };

const options: { locale: Locale; label: string; name: string }[] = [
  { locale: "es", label: "ES", name: "Español" },
  { locale: "en", label: "EN", name: "English" }
];

export function LanguageToggle({ locale, onChange }: LanguageToggleProps) {
  return (
    <View accessibilityRole="radiogroup" style={styles.container}>
      {options.map((option) => {
        const selected = option.locale === locale;

        return (
          <Pressable
            key={option.locale}
            accessibilityRole="radio"
            accessibilityLabel={option.name}
            accessibilityState={{ checked: selected }}
            aria-checked={selected}
            onPress={() => onChange(option.locale)}
            style={[styles.option, selected && styles.selected]}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: "row", borderRadius: radius.pill, backgroundColor: palette.surfaceMuted },
  option: {
    minWidth: touchTarget,
    minHeight: touchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill
  },
  selected: { backgroundColor: palette.teal },
  label: { color: palette.ink, fontSize: 14, fontWeight: "700" },
  labelSelected: { color: palette.onTeal }
});
