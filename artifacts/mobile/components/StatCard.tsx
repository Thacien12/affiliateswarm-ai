import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
  gold?: boolean;
}

export function StatCard({ label, value, sub, accent, gold }: StatCardProps) {
  const colors = useColors();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: gold
            ? colors.primary
            : accent
            ? colors.secondary
            : colors.card,
          borderColor: gold ? colors.primary : accent ? colors.secondary : colors.border,
        },
      ]}
    >
      <Text
        style={[
          styles.value,
          {
            color: gold
              ? colors.primaryForeground
              : accent
              ? colors.secondaryForeground
              : colors.foreground,
          },
        ]}
      >
        {value}
      </Text>
      <Text
        style={[
          styles.label,
          {
            color: gold
              ? colors.primaryForeground
              : accent
              ? colors.secondaryForeground
              : colors.mutedForeground,
            opacity: gold || accent ? 0.85 : 1,
          },
        ]}
      >
        {label}
      </Text>
      {sub ? (
        <Text
          style={[
            styles.sub,
            {
              color: gold
                ? colors.primaryForeground
                : accent
                ? colors.secondaryForeground
                : colors.mutedForeground,
              opacity: 0.7,
            },
          ]}
        >
          {sub}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    flex: 1,
    minWidth: 140,
  },
  value: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.3,
  },
  sub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
});
