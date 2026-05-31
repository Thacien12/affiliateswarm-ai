import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const PLATFORMS = ["tiktok", "instagram", "youtube", "pinterest", "blog", "substack", "email"];

const TONES = [
  "Friendly & practical",
  "Professional & authoritative",
  "Casual & conversational",
  "Enthusiastic & energetic",
  "Educational & informative",
];

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useApp();

  const [disclosure, setDisclosure] = useState(settings.defaultDisclosure);
  const [campaignId, setCampaignId] = useState(settings.defaultCampaignId);
  const [audience, setAudience] = useState(settings.defaultAudience);
  const [tone, setTone] = useState(settings.brandTone);
  const [platforms, setPlatforms] = useState<string[]>(settings.preferredPlatforms);
  const [requireApproval, setRequireApproval] = useState(settings.requireApproval);
  const [saved, setSaved] = useState(false);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const togglePlatform = (p: string) => {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const handleSave = async () => {
    await updateSettings({
      defaultDisclosure: disclosure,
      defaultCampaignId: campaignId,
      defaultAudience: audience,
      brandTone: tone,
      preferredPlatforms: platforms,
      requireApproval,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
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
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
        <Pressable
          style={[
            styles.saveBtn,
            { backgroundColor: saved ? colors.success : colors.primary },
          ]}
          onPress={handleSave}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
            {saved ? "Saved" : "Save"}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 100 + bottomPad }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <SectionHeader label="Affiliate Defaults" colors={colors} />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <FieldGroup label="Default Disclosure">
            <TextInput
              style={[
                styles.inputMulti,
                { backgroundColor: colors.cardElevated, borderColor: colors.border, color: colors.foreground },
              ]}
              value={disclosure}
              onChangeText={setDisclosure}
              multiline
              numberOfLines={3}
              placeholderTextColor={colors.mutedForeground}
            />
          </FieldGroup>

          <FieldGroup label="Default Campaign ID">
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.cardElevated, borderColor: colors.border, color: colors.foreground },
              ]}
              value={campaignId}
              onChangeText={setCampaignId}
              placeholder="e.g. 5338940345"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="numeric"
            />
          </FieldGroup>
        </View>

        <SectionHeader label="Campaign Defaults" colors={colors} />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <FieldGroup label="Default Target Audience">
            <TextInput
              style={[
                styles.inputMulti,
                { backgroundColor: colors.cardElevated, borderColor: colors.border, color: colors.foreground },
              ]}
              value={audience}
              onChangeText={setAudience}
              multiline
              numberOfLines={2}
              placeholderTextColor={colors.mutedForeground}
            />
          </FieldGroup>

          <FieldGroup label="Brand Tone">
            <View style={styles.chipWrap}>
              {TONES.map((t) => (
                <Pressable
                  key={t}
                  style={[
                    styles.chip,
                    tone === t
                      ? { backgroundColor: colors.primary }
                      : { backgroundColor: colors.cardElevated, borderColor: colors.border, borderWidth: 1 },
                  ]}
                  onPress={() => setTone(t)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: tone === t ? colors.primaryForeground : colors.mutedForeground },
                    ]}
                  >
                    {t}
                  </Text>
                </Pressable>
              ))}
            </View>
          </FieldGroup>

          <FieldGroup label="Preferred Platforms">
            <View style={styles.chipWrap}>
              {PLATFORMS.map((p) => {
                const active = platforms.includes(p);
                return (
                  <Pressable
                    key={p}
                    style={[
                      styles.chip,
                      active
                        ? { backgroundColor: colors.secondary }
                        : { backgroundColor: colors.cardElevated, borderColor: colors.border, borderWidth: 1 },
                    ]}
                    onPress={() => togglePlatform(p)}
                  >
                    {active && <Feather name="check" size={10} color={colors.secondaryForeground} />}
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? colors.secondaryForeground : colors.mutedForeground },
                      ]}
                    >
                      {p}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </FieldGroup>
        </View>

        <SectionHeader label="Content Workflow" colors={colors} />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.switchRow}>
            <View style={styles.switchInfo}>
              <Text style={[styles.switchLabel, { color: colors.foreground }]}>
                Require Content Approval
              </Text>
              <Text style={[styles.switchSub, { color: colors.mutedForeground }]}>
                All generated content starts as draft until manually approved
              </Text>
            </View>
            <Switch
              value={requireApproval}
              onValueChange={setRequireApproval}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <SectionHeader label="API Keys" colors={colors} />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View
            style={[
              styles.apiNotice,
              { backgroundColor: colors.primary + "15", borderColor: colors.primary + "33" },
            ]}
          >
            <Feather name="key" size={14} color={colors.primary} />
            <Text style={[styles.apiNoticeText, { color: colors.mutedForeground }]}>
              Set{" "}
              <Text style={{ color: colors.foreground, fontFamily: "Inter_500Medium" }}>
                OPENAI_API_KEY
              </Text>{" "}
              and{" "}
              <Text style={{ color: colors.foreground, fontFamily: "Inter_500Medium" }}>
                GEMINI_API_KEY
              </Text>{" "}
              as environment secrets in your deployment settings for full AI generation.
            </Text>
          </View>
        </View>

        <SectionHeader label="Compliance" colors={colors} />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[
            "No guaranteed income claims",
            "No fake product claims or reviews",
            "FTC disclosure in all affiliate content",
            "No unsupported medical/financial claims",
            "No auto-publishing without approval",
          ].map((rule) => (
            <View key={rule} style={styles.ruleRow}>
              <Feather name="check-circle" size={14} color={colors.success} />
              <Text style={[styles.ruleText, { color: colors.foreground }]}>{rule}</Text>
            </View>
          ))}
        </View>

        <SectionHeader label="About" colors={colors} />
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[
            { label: "App Name", value: "AffiliateSwarm AI" },
            { label: "Version", value: "1.0.0 MVP" },
            { label: "Primary Network", value: "eBay Partner Network" },
          ].map((row) => (
            <View key={row.label} style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: colors.mutedForeground }]}>
                {row.label}
              </Text>
              <Text style={[styles.aboutValue, { color: colors.foreground }]}>
                {row.value}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SectionHeader({ label, colors }: { label: string; colors: any }) {
  return (
    <Text style={[styles.sectionHeader, { color: colors.mutedForeground }]}>{label}</Text>
  );
}

function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      {children}
    </View>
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
  saveBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  saveBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  content: { padding: 16, gap: 8 },
  sectionHeader: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 2,
  },
  card: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 14 },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.5 },
  input: { borderRadius: 8, borderWidth: 1, padding: 10, fontSize: 14, fontFamily: "Inter_400Regular" },
  inputMulti: { borderRadius: 8, borderWidth: 1, padding: 10, fontSize: 13, fontFamily: "Inter_400Regular", minHeight: 60, textAlignVertical: "top" },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  switchInfo: { flex: 1 },
  switchLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  switchSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2, lineHeight: 16 },
  apiNotice: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 10, borderRadius: 8, borderWidth: 1 },
  apiNoticeText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  ruleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  ruleText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  aboutRow: { flexDirection: "row", justifyContent: "space-between" },
  aboutLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  aboutValue: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
