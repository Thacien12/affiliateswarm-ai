import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface AgentCardProps {
  name: string;
  role: string;
  status: "idle" | "running" | "completed" | "error";
  lastTask: string;
  onRun: () => void;
  onViewOutput: () => void;
}

const STATUS_CONFIG = {
  idle: { label: "Idle", color: "#8B9CC8" },
  running: { label: "Running", color: "#F59E0B" },
  completed: { label: "Completed", color: "#10B981" },
  error: { label: "Error", color: "#EF4444" },
};

const AGENT_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  "Product Research Agent": "search",
  "SEO Keyword Agent": "hash",
  "Content Creation Agent": "edit-3",
  "Visual Prompt Agent": "image",
  "Compliance Agent": "shield",
  "Analytics Agent": "bar-chart-2",
  "Optimization Agent": "trending-up",
  "Outreach Agent": "send",
};

export function AgentCard({ name, role, status, lastTask, onRun, onViewOutput }: AgentCardProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;
  const cfg = STATUS_CONFIG[status];
  const icon = AGENT_ICONS[name] ?? "cpu";

  const handleRun = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    onRun();
  };

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          transform: [{ scale }],
        },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: colors.cardElevated }]}>
          <Feather name={icon} size={20} color={colors.primary} />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.name, { color: colors.foreground }]}>{name}</Text>
          <Text style={[styles.role, { color: colors.mutedForeground }]}>{role}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: cfg.color + "22" }]}>
          {status === "running" ? (
            <ActivityIndicator size={8} color={cfg.color} style={{ marginRight: 4 }} />
          ) : (
            <View style={[styles.dot, { backgroundColor: cfg.color }]} />
          )}
          <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
      </View>

      <Text style={[styles.lastTask, { color: colors.mutedForeground }]} numberOfLines={2}>
        {lastTask}
      </Text>

      <View style={styles.actions}>
        <Pressable
          style={[styles.runBtn, { backgroundColor: colors.primary }]}
          onPress={handleRun}
        >
          <Feather name="play" size={13} color={colors.primaryForeground} />
          <Text style={[styles.runText, { color: colors.primaryForeground }]}>Run</Text>
        </Pressable>
        <Pressable
          style={[styles.outputBtn, { borderColor: colors.border }]}
          onPress={onViewOutput}
        >
          <Text style={[styles.outputText, { color: colors.mutedForeground }]}>View Output</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  role: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  lastTask: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  runBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  runText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  outputBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  outputText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
});
