import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { GeneratedContent } from "@/context/AppContext";

const PLATFORM_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  tiktok: "video",
  instagram: "instagram",
  youtube: "youtube",
  pinterest: "image",
  blog: "file-text",
  substack: "mail",
  email: "mail",
  image_prompt: "camera",
};

const STATUS_COLORS: Record<string, string> = {
  draft: "#8B9CC8",
  approved: "#10B981",
  published: "#2563EB",
};

interface ContentCardProps {
  item: GeneratedContent;
  onApprove: () => void;
  onDelete: () => void;
}

export function ContentCard({ item, onApprove, onDelete }: ContentCardProps) {
  const colors = useColors();
  const [copied, setCopied] = useState(false);
  const icon = PLATFORM_ICONS[item.platform] ?? "file-text";

  const copyText = async (text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    }
  };

  const handleCopy = async () => {
    await copyText(`${item.body}\n\n${item.affiliateLink}\n\n${item.disclosure}`);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const confirmDelete = () => {
    Alert.alert("Delete Content", "Are you sure you want to delete this content?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: onDelete },
    ]);
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: colors.cardElevated }]}>
          <Feather name={icon} size={16} color={colors.primary} />
        </View>
        <View style={styles.meta}>
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.platform, { color: colors.mutedForeground }]}>
            {item.platform.replace("_", " ").toUpperCase()}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: (STATUS_COLORS[item.status] ?? "#8B9CC8") + "22" },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: STATUS_COLORS[item.status] ?? "#8B9CC8" },
            ]}
          >
            {item.status}
          </Text>
        </View>
      </View>

      <Text style={[styles.body, { color: colors.mutedForeground }]} numberOfLines={3}>
        {item.body}
      </Text>

      <View
        style={[styles.disclosureRow, { borderColor: colors.border }]}
      >
        <Feather name="alert-circle" size={11} color={colors.mutedForeground} />
        <Text style={[styles.disclosure, { color: colors.mutedForeground }]} numberOfLines={1}>
          {item.disclosure}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={[styles.actionBtn, { backgroundColor: colors.primary }]} onPress={handleCopy}>
          <Feather name={copied ? "check" : "copy"} size={13} color={colors.primaryForeground} />
          <Text style={[styles.actionText, { color: colors.primaryForeground }]}>
            {copied ? "Copied" : "Copy"}
          </Text>
        </Pressable>
        {item.status === "draft" && (
          <Pressable
            style={[styles.actionBtn, { backgroundColor: colors.success + "22", borderWidth: 1, borderColor: colors.success }]}
            onPress={onApprove}
          >
            <Feather name="check-circle" size={13} color={colors.success} />
            <Text style={[styles.actionText, { color: colors.success }]}>Approve</Text>
          </Pressable>
        )}
        <Pressable
          style={[styles.deleteBtn, { borderColor: colors.border }]}
          onPress={confirmDelete}
        >
          <Feather name="trash-2" size={14} color={colors.destructive} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
    gap: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  meta: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  platform: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
    letterSpacing: 0.5,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textTransform: "capitalize",
  },
  body: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  disclosureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderTopWidth: 1,
    paddingTop: 8,
  },
  disclosure: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    flex: 1,
    fontStyle: "italic",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  actionText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  deleteBtn: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginLeft: "auto",
  },
});
