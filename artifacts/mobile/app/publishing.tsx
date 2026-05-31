import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp, type PublishingItem } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const PLATFORMS = ["tiktok", "instagram", "youtube", "pinterest", "blog", "substack", "email"];

const STATUS_CONFIG = {
  pending: { label: "Pending", color: "#8B9CC8" },
  scheduled: { label: "Scheduled", color: "#F59E0B" },
  published: { label: "Published", color: "#10B981" },
};

export default function PublishingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    publishingQueue,
    content,
    addPublishingItem,
    updatePublishingItem,
    deletePublishingItem,
    settings,
  } = useApp();

  const [showAdd, setShowAdd] = useState(false);
  const [platform, setPlatform] = useState("tiktok");
  const [contentText, setContentText] = useState("");
  const [affiliateLink, setAffiliateLink] = useState("");
  const [scheduledDate, setScheduledDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const handleAdd = async () => {
    if (!contentText.trim()) {
      Alert.alert("Required", "Content is required.");
      return;
    }
    await addPublishingItem({
      platform,
      content: contentText.trim(),
      affiliateLink: affiliateLink.trim(),
      disclosure: settings.defaultDisclosure,
      scheduledDate,
      status: "pending",
      campaignId: "",
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setContentText("");
    setAffiliateLink("");
    setShowAdd(false);
  };

  const copyText = async (text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    }
  };

  const handleCopy = async (item: PublishingItem) => {
    const text = [item.content, item.affiliateLink, item.disclosure]
      .filter(Boolean)
      .join("\n\n");
    await copyText(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleMarkPublished = (id: string) => {
    updatePublishingItem(id, { status: "published" });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const approvedContent = content.filter((c) => c.status === "approved");
  const addFromContent = (c: typeof approvedContent[0]) => {
    setContentText(c.body);
    setAffiliateLink(c.affiliateLink);
    setPlatform(c.platform === "image_prompt" ? "instagram" : c.platform);
    setShowAdd(true);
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
        <Text style={[styles.title, { color: colors.foreground }]}>Publishing Queue</Text>
        <Pressable
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => setShowAdd(true)}
        >
          <Feather name="plus" size={16} color={colors.primaryForeground} />
        </Pressable>
      </View>

      <FlatList
        data={publishingQueue}
        keyExtractor={(item: PublishingItem) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: 100 + bottomPad }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!publishingQueue.length}
        ListHeaderComponent={
          approvedContent.length > 0 ? (
            <View style={styles.suggestions}>
              <Text style={[styles.suggestTitle, { color: colors.foreground }]}>
                Ready to Queue ({approvedContent.length} approved)
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestScroll}>
                {approvedContent.slice(0, 5).map((c) => (
                  <Pressable
                    key={c.id}
                    style={[styles.suggestCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => addFromContent(c)}
                  >
                    <Text style={[styles.suggestPlatform, { color: colors.primary }]}>
                      {c.platform.replace("_", " ").toUpperCase()}
                    </Text>
                    <Text style={[styles.suggestTitle2, { color: colors.foreground }]} numberOfLines={2}>
                      {c.title}
                    </Text>
                    <Text style={[styles.suggestAdd, { color: colors.primary }]}>
                      + Add to queue
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null
        }
        renderItem={({ item }: { item: PublishingItem }) => {
          const cfg = STATUS_CONFIG[item.status];
          return (
            <View
              style={[styles.queueCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.cardTop}>
                <View style={styles.cardMeta}>
                  <Text style={[styles.cardPlatform, { color: colors.primary }]}>
                    {item.platform.toUpperCase()}
                  </Text>
                  <Text style={[styles.cardDate, { color: colors.mutedForeground }]}>
                    {item.scheduledDate}
                  </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: cfg.color + "22" }]}>
                  <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
                </View>
              </View>

              <Text style={[styles.cardContent, { color: colors.foreground }]} numberOfLines={3}>
                {item.content}
              </Text>

              {item.affiliateLink ? (
                <Text style={[styles.cardLink, { color: colors.secondary }]} numberOfLines={1}>
                  {item.affiliateLink}
                </Text>
              ) : null}

              <View style={[styles.cardDisclosure, { borderTopColor: colors.border }]}>
                <Feather name="alert-circle" size={10} color={colors.mutedForeground} />
                <Text style={[styles.cardDisclosureText, { color: colors.mutedForeground }]}>
                  {item.disclosure}
                </Text>
              </View>

              <View style={styles.cardActions}>
                <Pressable
                  style={[styles.actionBtn, { backgroundColor: colors.primary }]}
                  onPress={() => handleCopy(item)}
                >
                  <Feather
                    name={copiedId === item.id ? "check" : "copy"}
                    size={13}
                    color={colors.primaryForeground}
                  />
                  <Text style={[styles.actionBtnText, { color: colors.primaryForeground }]}>
                    {copiedId === item.id ? "Copied" : "Copy All"}
                  </Text>
                </Pressable>
                {item.status !== "published" && (
                  <Pressable
                    style={[
                      styles.actionBtn,
                      { backgroundColor: colors.success + "22", borderWidth: 1, borderColor: colors.success },
                    ]}
                    onPress={() => handleMarkPublished(item.id)}
                  >
                    <Feather name="check" size={13} color={colors.success} />
                    <Text style={[styles.actionBtnText, { color: colors.success }]}>
                      Mark Published
                    </Text>
                  </Pressable>
                )}
                <Pressable
                  style={[styles.deleteBtn, { borderColor: colors.border }]}
                  onPress={() =>
                    Alert.alert("Remove", "Remove from queue?", [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Remove",
                        style: "destructive",
                        onPress: () => deletePublishingItem(item.id),
                      },
                    ])
                  }
                >
                  <Feather name="trash-2" size={14} color={colors.destructive} />
                </Pressable>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="send" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              Queue is empty
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Approve content in a campaign to add it here, or tap + to add manually
            </Text>
          </View>
        }
      />

      <Modal
        visible={showAdd}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAdd(false)}
      >
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Pressable onPress={() => setShowAdd(false)}>
              <Text style={[styles.cancel, { color: colors.mutedForeground }]}>Cancel</Text>
            </Pressable>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Add to Queue</Text>
            <Pressable onPress={handleAdd}>
              <Text style={[styles.saveText, { color: colors.primary }]}>Add</Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Platform</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  {PLATFORMS.map((p) => (
                    <Pressable
                      key={p}
                      style={[
                        styles.chip,
                        platform === p
                          ? { backgroundColor: colors.primary }
                          : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                      ]}
                      onPress={() => setPlatform(p)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          { color: platform === p ? colors.primaryForeground : colors.mutedForeground },
                        ]}
                      >
                        {p}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                Content *
              </Text>
              <TextInput
                style={[
                  styles.inputMulti,
                  { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
                ]}
                value={contentText}
                onChangeText={setContentText}
                placeholder="Paste your caption, post, or blog excerpt..."
                placeholderTextColor={colors.mutedForeground}
                multiline
                numberOfLines={5}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                Affiliate Link
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
                ]}
                value={affiliateLink}
                onChangeText={setAffiliateLink}
                placeholder="https://www.ebay.com/..."
                placeholderTextColor={colors.mutedForeground}
                autoCapitalize="none"
                keyboardType="url"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                Scheduled Date
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
                ]}
                value={scheduledDate}
                onChangeText={setScheduledDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.mutedForeground}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  addBtn: { width: 34, height: 34, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, gap: 0 },
  suggestions: { marginBottom: 16 },
  suggestTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 10 },
  suggestScroll: { overflow: "visible" },
  suggestCard: { width: 140, borderRadius: 10, padding: 10, borderWidth: 1, marginRight: 8, gap: 4 },
  suggestPlatform: { fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  suggestTitle2: { fontSize: 11, fontFamily: "Inter_500Medium", lineHeight: 15 },
  suggestAdd: { fontSize: 11, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  queueCard: { borderRadius: 12, padding: 14, borderWidth: 1, marginBottom: 12, gap: 10 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardMeta: { gap: 2 },
  cardPlatform: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  cardDate: { fontSize: 11, fontFamily: "Inter_400Regular" },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  statusText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  cardContent: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  cardLink: { fontSize: 11, fontFamily: "Inter_400Regular" },
  cardDisclosure: { flexDirection: "row", alignItems: "flex-start", gap: 5, borderTopWidth: 1, paddingTop: 8 },
  cardDisclosureText: { flex: 1, fontSize: 10, fontFamily: "Inter_400Regular", fontStyle: "italic" },
  cardActions: { flexDirection: "row", gap: 8 },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  actionBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  deleteBtn: { padding: 8, borderRadius: 8, borderWidth: 1, marginLeft: "auto" },
  empty: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 30, lineHeight: 20 },
  modal: { flex: 1 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1 },
  cancel: { fontSize: 15, fontFamily: "Inter_400Regular" },
  modalTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  saveText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  modalContent: { padding: 16, gap: 14 },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  chipRow: { flexDirection: "row", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  input: { borderRadius: 8, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular" },
  inputMulti: { borderRadius: 8, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", minHeight: 100, textAlignVertical: "top" },
});
