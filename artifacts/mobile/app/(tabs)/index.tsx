import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatCard } from "@/components/StatCard";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getDashboardStats, campaigns, content, agentTasks } = useApp();
  const stats = getDashboardStats();

  const recentContent = [...content]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  const activeAgents = agentTasks.filter((a) => a.status === "running").length;
  const recentActivity = agentTasks
    .filter((a) => a.status !== "idle")
    .slice(0, 4);

  const topTab = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: topTab + 16,
          paddingBottom: 100 + bottomPad,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            AffiliateSwarm AI
          </Text>
          <Text style={[styles.headingMain, { color: colors.foreground }]}>
            Dashboard
          </Text>
        </View>
        <Pressable
          style={[styles.newBtn, { backgroundColor: colors.primary }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/campaign/new");
          }}
        >
          <Feather name="plus" size={16} color={colors.primaryForeground} />
          <Text style={[styles.newBtnText, { color: colors.primaryForeground }]}>
            New Campaign
          </Text>
        </Pressable>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statsRow}>
          <StatCard label="Campaigns" value={stats.totalCampaigns} gold />
          <StatCard label="Content Pieces" value={stats.totalPosts} accent />
        </View>
        <View style={styles.statsRow}>
          <StatCard
            label="Est. Clicks"
            value={stats.estimatedClicks.toLocaleString()}
          />
          <StatCard label="Conversions" value={stats.estimatedConversions} />
        </View>
        <View style={styles.statsRow}>
          <StatCard
            label="Est. Revenue"
            value={`$${stats.estimatedRevenue.toFixed(2)}`}
          />
          <StatCard label="Affiliate Links" value={stats.totalLinks} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Quick Actions
        </Text>
        <View style={styles.quickActions}>
          {[
            { icon: "zap" as const, label: "New Campaign", route: "/campaign/new" },
            { icon: "link" as const, label: "Generate Link", route: "/links" },
            { icon: "layers" as const, label: "Programs", route: "/programs" },
            { icon: "send" as const, label: "Publishing", route: "/publishing" },
          ].map((action) => (
            <Pressable
              key={action.label}
              style={({ pressed }) => [
                styles.quickAction,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push(action.route as any);
              }}
            >
              <View
                style={[
                  styles.quickActionIcon,
                  { backgroundColor: colors.primary + "22" },
                ]}
              >
                <Feather name={action.icon} size={18} color={colors.primary} />
              </View>
              <Text style={[styles.quickActionLabel, { color: colors.foreground }]}>
                {action.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {campaigns.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Active Campaigns
            </Text>
            <Pressable onPress={() => router.push("/(tabs)/campaigns")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </Pressable>
          </View>
          {campaigns.slice(0, 2).map((c) => (
            <Pressable
              key={c.id}
              style={({ pressed }) => [
                styles.campaignRow,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
              onPress={() => router.push(`/campaign/${c.id}` as any)}
            >
              <View
                style={[
                  styles.campaignDot,
                  {
                    backgroundColor:
                      c.status === "active" ? colors.success : colors.mutedForeground,
                  },
                ]}
              />
              <View style={styles.campaignInfo}>
                <Text
                  style={[styles.campaignName, { color: colors.foreground }]}
                  numberOfLines={1}
                >
                  {c.name}
                </Text>
                <Text style={[styles.campaignSub, { color: colors.mutedForeground }]}>
                  {c.programName} · {c.goal}
                </Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </Pressable>
          ))}
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Agent Activity
        </Text>
        {recentActivity.map((agent) => (
          <View
            key={agent.id}
            style={[
              styles.activityRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.activityDot,
                {
                  backgroundColor:
                    agent.status === "completed"
                      ? colors.success
                      : agent.status === "running"
                      ? colors.warning
                      : colors.destructive,
                },
              ]}
            />
            <View style={styles.activityInfo}>
              <Text style={[styles.activityName, { color: colors.foreground }]}>
                {agent.agentName}
              </Text>
              <Text
                style={[styles.activityTask, { color: colors.mutedForeground }]}
                numberOfLines={1}
              >
                {agent.lastTask}
              </Text>
            </View>
          </View>
        ))}
        {activeAgents > 0 && (
          <View
            style={[
              styles.activeAgentBanner,
              { backgroundColor: colors.primary + "22", borderColor: colors.primary + "44" },
            ]}
          >
            <Feather name="activity" size={14} color={colors.primary} />
            <Text style={[styles.activeAgentText, { color: colors.primary }]}>
              {activeAgents} agent{activeAgents > 1 ? "s" : ""} currently running
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 0 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  headingMain: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  newBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  statsGrid: { gap: 8, marginBottom: 24 },
  statsRow: { flexDirection: "row", gap: 8 },
  section: { marginBottom: 24 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 12,
  },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
  quickActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  quickAction: {
    width: "47%",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    gap: 10,
    alignItems: "flex-start",
  },
  quickActionIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  campaignRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
    gap: 10,
  },
  campaignDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  campaignInfo: { flex: 1 },
  campaignName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  campaignSub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
    gap: 10,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activityInfo: { flex: 1 },
  activityName: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  activityTask: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  activeAgentBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
  },
  activeAgentText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
});
