import { Platform } from "react-native";

export const palette = {
  background: "#EFF4EE",
  surface: "#FFFFFF",
  surfaceMuted: "#E1EAE2",
  ink: "#15302E",
  inkMuted: "#4C655F",
  teal: "#0F3D3E",
  onTeal: "#FFFFFF",
  amber: "#F2B750",
  amberSoft: "#FCEBC5",
  clay: "#B3451F",
  border: "#C9D6CC",
  disabled: "#D3DDD5"
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999
} as const;

export const touchTarget = 48;
export const contentMaxWidth = 720;
export const displayFont = "ProtestStrike";

export const cardShadow = Platform.select({
  android: { elevation: 2 },
  default: {
    shadowColor: "#0F3D3E",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  }
});
