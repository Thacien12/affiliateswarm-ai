import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ContentCard } from "@/components/ContentCard";
import { useApp, type GeneratedContent } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const PLATFORM_FILTERS = [
  { key: "all", label: "All" },
  { key: "tiktok", label: "TikTok" },
  { key: "instagram", label: "Instagram" },
  { key: "youtube", label: "YouTube" },
  { key: "pinterest", label: "Pinterest" },
  { key: "blog", label: "Blog" },
  { key: "substack", label: "Substack" },
  { key: "email", label: "Email" },
  { key: "image_prompt", label: "Prompts" },
];

export default function CampaignDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { campaigns, getContentByCampaign, updateContent, deleteContent } = useApp();
  const [filter, setFilter] = useState("all");

  const campaign = campaigns.find((c) => c.id === id);
  const allContent = getContentByCampaign(id ?? "");
  const filtered = filter === "all" ? allContent : allContent.filter((c) => c.platform === filter);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  if (!campaign) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>
          Campaign not found
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.back, { color: colors.primary }]}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const stats = {
    total: allContent.length,
    approved: allContent.filter((c) => c.status === "approved").length,
    published: allContent.filter((c) => c.status === "published").length,
    draft: allContent.filter((c) => c.status === "draft").length,
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topInset + 12,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
            {campaign.name}
          </Text>
          <Text style={[styles.headerSub, { color: colors.primary }]}>
            {campaign.programName}
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 + bottomPad }}
      >
        <View style={[styles.meta, { borderBottomColor: colors.border }]}>
          <View style={styles.statsRow}>
            {[
              { label: "Total", value: stats.total },
              { label: "Draft", value: stats.draft, color: colors.mutedForeground },
              { label: "Approved", value: stats.approved, color: colors.success },
              { label: "Published", value: stats.published, color: colors.secondary },
            ].map((s) => (
              <View key={s.label} style={[styles.statChip, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.statValue, { color: s.color ?? colors.primary }]}>
                  {s.value}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  {s.label}
                </Text>
              </View>
            ))}
          </View>

          <View style={[styles.infoRow, { borderTopColor: colors.border }]}>
            <Feather name="target" size={13} color={colors.mutedForeground} />
            <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
              {campaign.goal} · {campaign.platforms.join(", ")}
            </Text>
          </View>

          {campaign.targetAudience ? (
            <View style={[styles.infoRow]}>
              <Feather name="users" size={13} color={colors.mutedForeground} />
              <Text style={[styles.infoText, { color: colors.mutedForeground }]} numberOfLines={2}>
                {campaign.targetAudience}
              </Text>
            </View>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {PLATFORM_FILTERS.map((p) => {
            const cnt = p.key === "all" ? allContent.length : allContent.filter((c) => c.platform === p.key).length;
            if (cnt === 0 && p.key !== "all") return null;
            const active = filter === p.key;
            return (
              <Pressable
                key={p.key}
                style={[
                  styles.filterChip,
                  active
                    ? { backgroundColor: colors.primary }
                    : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                ]}
                onPress={() => setFilter(p.key)}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? colors.primaryForeground : colors.mutedForeground },
                  ]}
                >
                  {p.label} ({cnt})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.contentList}>
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No content for this filter
              </Text>
            </View>
          ) : (
            filtered.map((item: GeneratedContent) => (
              <ContentCard
                key={item.id}
                item={item}
                onApprove={() => updateContent(item.id, { status: "approved" })}
                onDelete={() => deleteContent(item.id)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFound: { fontSize: 16, fontFamily: "Inter_500Medium" },
  back: { fontSize: 14, fontFamily: "Inter_500Medium" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  headerSub: { fontSize: 12, fontFamily: "Inter_500Medium", marginTop: 2 },
  meta: { padding: 16, gap: 10, borderBottomWidth: 1 },
  statsRow: { flexDirection: "row", gap: 8 },
  statChip: {
    flex: 1,
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
  },
  statValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 10, fontFamily: "Inter_500Medium", marginTop: 2 },
  infoRow: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  infoText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  filters: { paddingHorizontal: 16, paddingVertical: 12, gap: 8, flexDirection: "row" },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  filterText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  contentList: { padding: 16 },
  empty: { paddingVertical: 40, alignItems: "center" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
