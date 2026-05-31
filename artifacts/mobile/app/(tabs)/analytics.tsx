import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const PLATFORMS = ["tiktok", "instagram", "youtube", "pinterest", "blog", "substack", "email"];

export default function AnalyticsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { analytics, campaigns, addAnalytics } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id ?? "");
  const [platform, setPlatform] = useState("tiktok");
  const [clicks, setClicks] = useState("");
  const [conversions, setConversions] = useState("");
  const [revenue, setRevenue] = useState("");

  const topTab = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const totals = analytics.reduce(
    (acc, a) => ({
      clicks: acc.clicks + a.clicks,
      conversions: acc.conversions + a.conversions,
      revenue: acc.revenue + a.revenue,
    }),
    { clicks: 0, conversions: 0, revenue: 0 }
  );

  const byPlatform = PLATFORMS.map((p) => {
    const items = analytics.filter((a) => a.platform === p);
    return {
      platform: p,
      clicks: items.reduce((s, a) => s + a.clicks, 0),
      conversions: items.reduce((s, a) => s + a.conversions, 0),
      revenue: items.reduce((s, a) => s + a.revenue, 0),
    };
  }).filter((p) => p.clicks > 0);

  const maxClicks = Math.max(...byPlatform.map((p) => p.clicks), 1);

  const last7 = analytics
    .filter((a) => {
      const d = new Date(a.date);
      const now = new Date();
      const diff = (now.getTime() - d.getTime()) / 86400000;
      return diff <= 7;
    })
    .reduce((acc: Record<string, { clicks: number; revenue: number }>, a) => {
      if (!acc[a.date]) acc[a.date] = { clicks: 0, revenue: 0 };
      acc[a.date].clicks += a.clicks;
      acc[a.date].revenue += a.revenue;
      return acc;
    }, {});

  const chartData = Object.entries(last7)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7);
  const maxChartClicks = Math.max(...chartData.map(([, v]) => v.clicks), 1);

  const handleSave = async () => {
    if (!clicks) return;
    const camp = campaigns.find((c) => c.id === campaignId);
    await addAnalytics({
      campaignId,
      campaignName: camp?.name ?? "Unknown",
      date: new Date().toISOString().split("T")[0],
      clicks: parseInt(clicks) || 0,
      conversions: parseInt(conversions) || 0,
      revenue: parseFloat(revenue) || 0,
      platform,
    });
    Alert.alert("Saved", "Analytics entry recorded.");
    setClicks("");
    setConversions("");
    setRevenue("");
    setShowForm(false);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topTab + 16, paddingBottom: 100 + bottomPad },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.foreground }]}>Analytics</Text>
        <Pressable
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => setShowForm(!showForm)}
        >
          <Feather name={showForm ? "x" : "plus"} size={16} color={colors.primaryForeground} />
          <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>
            {showForm ? "Cancel" : "Log Metrics"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.totalsRow}>
        {[
          { label: "Total Clicks", value: totals.clicks.toLocaleString() },
          { label: "Conversions", value: totals.conversions.toString() },
          { label: "Est. Revenue", value: `$${totals.revenue.toFixed(2)}` },
        ].map((s) => (
          <View
            key={s.label}
            style={[styles.totalCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Text style={[styles.totalValue, { color: colors.primary }]}>{s.value}</Text>
            <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      {showForm && (
        <View
          style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[styles.formTitle, { color: colors.foreground }]}>Log Performance</Text>

          {campaigns.length > 0 && (
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Campaign</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
                {campaigns.map((c) => (
                  <Pressable
                    key={c.id}
                    style={[
                      styles.chip,
                      campaignId === c.id
                        ? { backgroundColor: colors.primary }
                        : { backgroundColor: colors.cardElevated, borderColor: colors.border, borderWidth: 1 },
                    ]}
                    onPress={() => setCampaignId(c.id)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: campaignId === c.id ? colors.primaryForeground : colors.mutedForeground },
                      ]}
                    >
                      {c.name}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Platform</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {PLATFORMS.map((p) => (
                <Pressable
                  key={p}
                  style={[
                    styles.chip,
                    platform === p
                      ? { backgroundColor: colors.primary }
                      : { backgroundColor: colors.cardElevated, borderColor: colors.border, borderWidth: 1 },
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
            </ScrollView>
          </View>

          <View style={styles.inputRow}>
            {[
              { label: "Clicks", value: clicks, set: setClicks, placeholder: "0" },
              { label: "Conversions", value: conversions, set: setConversions, placeholder: "0" },
              { label: "Revenue ($)", value: revenue, set: setRevenue, placeholder: "0.00" },
            ].map((f) => (
              <View key={f.label} style={styles.inputGroup}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{f.label}</Text>
                <TextInput
                  style={[
                    styles.input,
                    { backgroundColor: colors.cardElevated, borderColor: colors.border, color: colors.foreground },
                  ]}
                  value={f.value}
                  onChangeText={f.set}
                  placeholder={f.placeholder}
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="numeric"
                />
              </View>
            ))}
          </View>

          <Pressable style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
            <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Save Entry</Text>
          </Pressable>
        </View>
      )}

      {chartData.length > 0 && (
        <View style={[styles.chartSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.chartTitle, { color: colors.foreground }]}>Clicks — Last 7 Days</Text>
          <View style={styles.chart}>
            {chartData.map(([date, v]) => {
              const height = Math.max((v.clicks / maxChartClicks) * 100, 4);
              const d = new Date(date);
              const label = d.toLocaleDateString("en-US", { weekday: "short" });
              return (
                <View key={date} style={styles.bar}>
                  <Text style={[styles.barValue, { color: colors.mutedForeground }]}>
                    {v.clicks}
                  </Text>
                  <View
                    style={[
                      styles.barFill,
                      { height, backgroundColor: colors.primary },
                    ]}
                  />
                  <Text style={[styles.barLabel, { color: colors.mutedForeground }]}>{label}</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {byPlatform.length > 0 && (
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.chartTitle, { color: colors.foreground }]}>By Platform</Text>
          {byPlatform
            .sort((a, b) => b.clicks - a.clicks)
            .map((p) => (
              <View key={p.platform} style={styles.platformRow}>
                <Text
                  style={[styles.platformName, { color: colors.foreground }]}
                >
                  {p.platform}
                </Text>
                <View style={styles.platformBarWrap}>
                  <View
                    style={[
                      styles.platformBar,
                      {
                        width: `${(p.clicks / maxClicks) * 100}%`,
                        backgroundColor: colors.secondary,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.platformClicks, { color: colors.primary }]}>
                  {p.clicks}
                </Text>
              </View>
            ))}
        </View>
      )}

      {analytics.length > 0 && (
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.chartTitle, { color: colors.foreground }]}>Recent Entries</Text>
          {[...analytics]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 8)
            .map((entry) => (
              <View
                key={entry.id}
                style={[styles.entryRow, { borderBottomColor: colors.border }]}
              >
                <View>
                  <Text style={[styles.entryDate, { color: colors.foreground }]}>
                    {entry.date} · {entry.platform}
                  </Text>
                  <Text style={[styles.entryCampaign, { color: colors.mutedForeground }]}>
                    {entry.campaignName}
                  </Text>
                </View>
                <View style={styles.entryStats}>
                  <Text style={[styles.entryStat, { color: colors.foreground }]}>
                    {entry.clicks} clicks
                  </Text>
                  <Text style={[styles.entryStat, { color: colors.success }]}>
                    ${entry.revenue.toFixed(2)}
                  </Text>
                </View>
              </View>
            ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 16 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  totalsRow: { flexDirection: "row", gap: 8 },
  totalCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  totalValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
  totalLabel: { fontSize: 10, fontFamily: "Inter_500Medium", marginTop: 2 },
  formCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    gap: 14,
  },
  formTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.5 },
  chipRow: { flexGrow: 0 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginRight: 8 },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  inputRow: { flexDirection: "row", gap: 8 },
  inputGroup: { flex: 1, gap: 4 },
  input: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  saveBtn: { padding: 12, borderRadius: 10, alignItems: "center" },
  saveBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  chartSection: { borderRadius: 12, padding: 16, borderWidth: 1 },
  section: { borderRadius: 12, padding: 16, borderWidth: 1 },
  chartTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 16 },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: 6, height: 120 },
  bar: { flex: 1, alignItems: "center", gap: 4 },
  barValue: { fontSize: 9, fontFamily: "Inter_500Medium" },
  barFill: { width: "100%", borderRadius: 4, minHeight: 4 },
  barLabel: { fontSize: 9, fontFamily: "Inter_500Medium" },
  platformRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  platformName: { width: 72, fontSize: 12, fontFamily: "Inter_500Medium", textTransform: "capitalize" },
  platformBarWrap: { flex: 1, height: 8, backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 4, overflow: "hidden" },
  platformBar: { height: "100%", borderRadius: 4 },
  platformClicks: { width: 36, fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "right" },
  entryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1 },
  entryDate: { fontSize: 12, fontFamily: "Inter_500Medium" },
  entryCampaign: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  entryStats: { alignItems: "flex-end", gap: 2 },
  entryStat: { fontSize: 12, fontFamily: "Inter_500Medium" },
});
