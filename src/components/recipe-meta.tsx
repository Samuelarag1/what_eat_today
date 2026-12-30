import { StyleSheet, Text, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { useAppSettings } from "@/context/app-settings-context";
import { palette, spacing } from "@/lib/theme";
import { MaterializedRecipe } from "@/types/domain";

export function RecipeMeta({ recipe }: { recipe: MaterializedRecipe }) {
  const { strings } = useAppSettings();
  const difficulty = recipe.difficulty === "easy" ? strings.recipe.difficultyEasy : strings.recipe.difficultyMedium;

  return (
    <View style={styles.row}>
      <View style={styles.item}>
        <Ionicons name="time-outline" size={16} color={palette.inkMuted} />
        <Text style={styles.text}>
          {recipe.durationMinutes} {strings.recipe.minutes}
        </Text>
      </View>
      <View style={styles.item}>
        <Ionicons name="flame-outline" size={16} color={palette.inkMuted} />
        <Text style={styles.text}>{difficulty}</Text>
      </View>
      <Text style={styles.text}>{strings.badges[recipe.badgeKeys[0]]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", columnGap: spacing.md, rowGap: spacing.xxs },
  item: { flexDirection: "row", alignItems: "center", gap: spacing.xxs },
  text: { color: palette.inkMuted, fontSize: 14, fontWeight: "600" }
});
