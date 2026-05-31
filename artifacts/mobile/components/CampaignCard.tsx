import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { Campaign } from "@/context/AppContext";

const STATUS_CONFIG = {
  draft: { label: "Draft", color: "#8B9CC8" },
  active: { label: "Active", color: "#10B981" },
  completed: { label: "Completed", color: "#2563EB" },
};

const PLATFORM_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  tiktok: "video",
  instagram: "instagram",
  youtube: "youtube",
  pinterest: "image",
  blog: "file-text",
  substack: "mail",
  email: "mail",
};

interface CampaignCardProps {
  campaign: Campaign;
  contentCount: number;
  onPress: () => void;
}

export function CampaignCard({ campaign, contentCount, onPress }: CampaignCardProps) {
  const colors = useColors();
  const cfg = STATUS_CONFIG[campaign.status];

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
      onPress={onPress}
    >
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
            {campaign.name}
          </Text>
          <Text style={[styles.program, { color: colors.primary }]} numberOfLines={1}>
            {campaign.programName}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: cfg.color + "22" }]}>
          <View style={[styles.dot, { backgroundColor: cfg.color }]} />
          <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
      </View>

      <Text style={[styles.product, { color: colors.mutedForeground }]} numberOfLines={1}>
        {campaign.productTitle || campaign.productCategory}
      </Text>

      <View style={styles.bottomRow}>
        <View style={styles.platforms}>
          {campaign.platforms.slice(0, 4).map((p) => (
            <View
              key={p}
              style={[styles.platformIcon, { backgroundColor: colors.cardElevated }]}
            >
              <Feather
                name={PLATFORM_ICONS[p] ?? "globe"}
                size={11}
                color={colors.mutedForeground}
              />
            </View>
          ))}
          {campaign.platforms.length > 4 && (
            <Text style={[styles.morePlatforms, { color: colors.mutedForeground }]}>
              +{campaign.platforms.length - 4}
            </Text>
          )}
        </View>
        <View style={styles.stats}>
          <Feather name="file-text" size={12} color={colors.mutedForeground} />
          <Text style={[styles.statText, { color: colors.mutedForeground }]}>
            {contentCount} pieces
          </Text>
          <Feather name="chevron-right" size={14} color={colors.mutedForeground} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
    gap: 8,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  program: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    gap: 4,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  product: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  platforms: {
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
  },
  platformIcon: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  morePlatforms: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
  },
  stats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
