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

const PLATFORMS = [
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

export default function ContentScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { content, updateContent, deleteContent } = useApp();
  const [activePlatform, setActivePlatform] = useState("all");

  const filtered =
    activePlatform === "all"
      ? content
      : content.filter((c) => c.platform === activePlatform);

  const topTab = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topTab + 16,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>Content Library</Text>
        <Text style={[styles.count, { color: colors.mutedForeground }]}>
          {filtered.length} piece{filtered.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.tabs, { borderBottomColor: colors.border }]}
        style={{ backgroundColor: colors.background }}
      >
        {PLATFORMS.map((p) => {
          const isActive = activePlatform === p.key;
          const cnt =
            p.key === "all"
              ? content.length
              : content.filter((c) => c.platform === p.key).length;
          return (
            <Pressable
              key={p.key}
              style={[
                styles.tab,
                isActive
                  ? { backgroundColor: colors.primary }
                  : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
              ]}
              onPress={() => setActivePlatform(p.key)}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color: isActive ? colors.primaryForeground : colors.mutedForeground,
                  },
                ]}
              >
                {p.label}
                {cnt > 0 ? ` (${cnt})` : ""}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item: GeneratedContent) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: 100 + bottomPad }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        renderItem={({ item }: { item: GeneratedContent }) => (
          <ContentCard
            item={item}
            onApprove={() => updateContent(item.id, { status: "approved" })}
            onDelete={() => deleteContent(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No content here yet
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Create a campaign to generate AI content for this platform
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  count: { fontSize: 13, fontFamily: "Inter_400Regular" },
  tabs: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    flexDirection: "row",
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  tabText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  list: { padding: 16 },
  empty: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 8,
    paddingHorizontal: 30,
  },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
