import { StyleSheet, TextInput, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { IconButton } from "@/components/icon-button";
import { palette, radius, spacing, touchTarget } from "@/lib/theme";

type SearchFieldProps = {
  value: string;
  placeholder: string;
  clearLabel: string;
  onChangeText: (value: string) => void;
};

export function SearchField({ value, placeholder, clearLabel, onChangeText }: SearchFieldProps) {
  return (
    <View style={styles.container}>
      <Ionicons name="search" size={20} color={palette.inkMuted} />
      <TextInput
        accessibilityLabel={placeholder}
        autoCorrect={false}
        returnKeyType="search"
        placeholder={placeholder}
        placeholderTextColor={palette.inkMuted}
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
      />
      {value ? <IconButton icon="close" label={clearLabel} onPress={() => onChangeText("")} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: touchTarget + spacing.xxs,
    paddingLeft: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: palette.border,
    backgroundColor: palette.surface
  },
  input: { flex: 1, minWidth: 0, minHeight: touchTarget, color: palette.ink, fontSize: 16 }
});
