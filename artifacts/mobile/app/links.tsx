import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp, type AffiliateLink } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function LinksScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { programs, links, addLink, deleteLink, settings } = useApp();

  const [productUrl, setProductUrl] = useState("");
  const [productTitle, setProductTitle] = useState("");
  const [category, setCategory] = useState("");
  const [customTracking, setCustomTracking] = useState("");
  const [generated, setGenerated] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const selectedProgram = programs[0];

  const handleGenerate = async () => {
    if (!productUrl.trim() && !productTitle.trim()) {
      Alert.alert("Required", "Enter a product URL or title.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const campId = selectedProgram?.campaignId ?? settings.defaultCampaignId ?? "5338940345";
    const trackId = customTracking.trim() || category.trim().toLowerCase().replace(/\s+/g, "_") || "default";

    let url: string;
    if (productUrl.trim()) {
      url = productUrl.includes("?")
        ? `${productUrl.trim()}&campid=${campId}&customid=${trackId}`
        : `${productUrl.trim()}?campid=${campId}&customid=${trackId}`;
    } else {
      const encoded = encodeURIComponent(productTitle.trim().replace(/\s+/g, "+"));
      url = `https://www.ebay.com/sch/i.html?_nkw=${encoded}&campid=${campId}&customid=${trackId}`;
    }

    setGenerated(url);
  };

  const handleSave = async () => {
    if (!generated) return;
    const campId = selectedProgram?.campaignId ?? settings.defaultCampaignId ?? "";
    const trackId = customTracking.trim() || category.trim().toLowerCase().replace(/\s+/g, "_") || "default";
    await addLink({
      productUrl: productUrl.trim(),
      productTitle: productTitle.trim(),
      category: category.trim(),
      campaignId: campId,
      trackingId: trackId,
      generatedUrl: generated,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Saved", "Affiliate link saved to your library.");
    setProductUrl("");
    setProductTitle("");
    setCategory("");
    setCustomTracking("");
    setGenerated(null);
  };

  const copyText = async (text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    }
  };

  const handleCopy = async (url: string, id?: string) => {
    await copyText(url);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopiedId(id ?? "gen");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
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
        <Text style={[styles.title, { color: colors.foreground }]}>Link Generator</Text>
        <View style={{ width: 22 }} />
      </View>

      <FlatList
        data={links}
        keyExtractor={(item: AffiliateLink) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.list, { paddingBottom: 100 + bottomPad }]}
        scrollEnabled={!!links.length}
        ListHeaderComponent={
          <View style={styles.form}>
            <View
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                Build Affiliate Link
              </Text>

              {selectedProgram && (
                <View style={[styles.programBadge, { backgroundColor: colors.primary + "22" }]}>
                  <Feather name="link" size={12} color={colors.primary} />
                  <Text style={[styles.programText, { color: colors.primary }]}>
                    {selectedProgram.name}
                  </Text>
                </View>
              )}

              {[
                { label: "Product URL", value: productUrl, set: setProductUrl, placeholder: "https://www.ebay.com/itm/...", keyboard: "url" as const },
                { label: "Product Title", value: productTitle, set: setProductTitle, placeholder: "e.g. Dog Orthopedic Bed", keyboard: "default" as const },
                { label: "Category", value: category, set: setCategory, placeholder: "e.g. dog-supplies", keyboard: "default" as const },
                { label: "Custom Tracking ID", value: customTracking, set: setCustomTracking, placeholder: "e.g. campaign_v1 (optional)", keyboard: "default" as const },
              ].map((f) => (
                <View key={f.label} style={styles.fieldGroup}>
                  <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                    {f.label}
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.cardElevated,
                        borderColor: colors.border,
                        color: colors.foreground,
                      },
                    ]}
                    value={f.value}
                    onChangeText={f.set}
                    placeholder={f.placeholder}
                    placeholderTextColor={colors.mutedForeground}
                    autoCapitalize="none"
                    keyboardType={f.keyboard}
                  />
                </View>
              ))}

              <Pressable
                style={[styles.generateBtn, { backgroundColor: colors.primary }]}
                onPress={handleGenerate}
              >
                <Feather name="link-2" size={16} color={colors.primaryForeground} />
                <Text style={[styles.generateBtnText, { color: colors.primaryForeground }]}>
                  Generate Link
                </Text>
              </Pressable>

              {generated && (
                <View
                  style={[
                    styles.resultBox,
                    { backgroundColor: colors.cardElevated, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.resultLabel, { color: colors.mutedForeground }]}>
                    Generated Link
                  </Text>
                  <Text
                    style={[styles.resultUrl, { color: colors.foreground }]}
                    numberOfLines={3}
                  >
                    {generated}
                  </Text>
                  <View style={[styles.disclosureWrap, { borderTopColor: colors.border }]}>
                    <Feather name="alert-circle" size={11} color={colors.mutedForeground} />
                    <Text style={[styles.disclosure, { color: colors.mutedForeground }]}>
                      {selectedProgram?.disclosure ?? settings.defaultDisclosure}
                    </Text>
                  </View>
                  <View style={styles.resultActions}>
                    <Pressable
                      style={[styles.copyBtn, { backgroundColor: colors.primary }]}
                      onPress={() => handleCopy(generated)}
                    >
                      <Feather
                        name={copiedId === "gen" ? "check" : "copy"}
                        size={13}
                        color={colors.primaryForeground}
                      />
                      <Text style={[styles.copyBtnText, { color: colors.primaryForeground }]}>
                        {copiedId === "gen" ? "Copied!" : "Copy Link"}
                      </Text>
                    </Pressable>
                    <Pressable
                      style={[styles.saveBtn, { borderColor: colors.border }]}
                      onPress={handleSave}
                    >
                      <Feather name="save" size={13} color={colors.foreground} />
                      <Text style={[styles.saveBtnText, { color: colors.foreground }]}>Save</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>

            {links.length > 0 && (
              <Text style={[styles.savedTitle, { color: colors.foreground }]}>
                Saved Links ({links.length})
              </Text>
            )}
          </View>
        }
        renderItem={({ item }: { item: AffiliateLink }) => (
          <View
            style={[
              styles.savedLink,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.savedLinkInfo}>
              <Text
                style={[styles.savedLinkTitle, { color: colors.foreground }]}
                numberOfLines={1}
              >
                {item.productTitle || item.category || "Untitled Link"}
              </Text>
              <Text
                style={[styles.savedLinkUrl, { color: colors.mutedForeground }]}
                numberOfLines={1}
              >
                {item.generatedUrl}
              </Text>
            </View>
            <View style={styles.savedLinkActions}>
              <Pressable
                style={[styles.iconBtn, { backgroundColor: colors.primary + "22" }]}
                onPress={() => handleCopy(item.generatedUrl, item.id)}
              >
                <Feather
                  name={copiedId === item.id ? "check" : "copy"}
                  size={14}
                  color={colors.primary}
                />
              </Pressable>
              <Pressable
                style={[styles.iconBtn, { backgroundColor: colors.destructive + "22" }]}
                onPress={() => {
                  Alert.alert("Delete Link", "Remove this saved link?", [
                    { text: "Cancel", style: "cancel" },
                    { text: "Delete", style: "destructive", onPress: () => deleteLink(item.id) },
                  ]);
                }}
              >
                <Feather name="trash-2" size={14} color={colors.destructive} />
              </Pressable>
            </View>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  list: { gap: 0 },
  form: { padding: 16, gap: 16 },
  card: { borderRadius: 12, padding: 16, borderWidth: 1, gap: 12 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  programBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  programText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  fieldGroup: { gap: 5 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  input: { borderRadius: 8, borderWidth: 1, padding: 10, fontSize: 13, fontFamily: "Inter_400Regular" },
  generateBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 12, borderRadius: 10 },
  generateBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  resultBox: { borderRadius: 10, borderWidth: 1, overflow: "hidden" },
  resultLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, padding: 10, paddingBottom: 4 },
  resultUrl: { fontSize: 12, fontFamily: "Inter_400Regular", paddingHorizontal: 10, paddingBottom: 10, lineHeight: 18 },
  disclosureWrap: { flexDirection: "row", alignItems: "flex-start", gap: 5, padding: 8, borderTopWidth: 1 },
  disclosure: { flex: 1, fontSize: 10, fontFamily: "Inter_400Regular", fontStyle: "italic", lineHeight: 15 },
  resultActions: { flexDirection: "row", gap: 8, padding: 10 },
  copyBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  copyBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  saveBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  saveBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  savedTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  savedLink: { marginHorizontal: 16, marginBottom: 10, borderRadius: 10, borderWidth: 1, padding: 12, flexDirection: "row", alignItems: "center", gap: 10 },
  savedLinkInfo: { flex: 1 },
  savedLinkTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  savedLinkUrl: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  savedLinkActions: { flexDirection: "row", gap: 6 },
  iconBtn: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
});
