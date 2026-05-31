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
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AgentCard } from "@/components/AgentCard";
import { useApp, type AgentTask } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const AGENT_ROLES: Record<string, string> = {
  product_research: "Finds product ideas and winning angles for your niche",
  seo_keyword: "Generates buyer-intent keywords and hashtags",
  content_creation: "Creates social, blog, email, and newsletter content",
  visual_prompt: "Creates prompts for images, thumbnails, reels, and pins",
  compliance: "Checks for FTC compliance, false claims, and safe wording",
  analytics: "Tracks campaign performance and surface insights",
  optimization: "Suggests what to test and improve next",
  outreach: "Creates outreach messages for sellers, influencers, and groups",
};

export default function AgentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { agentTasks, updateAgentTask } = useApp();
  const [outputModal, setOutputModal] = useState<AgentTask | null>(null);

  const topTab = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const handleRun = (agent: AgentTask) => {
    updateAgentTask(agent.agentId, { status: "running" });
    setTimeout(() => {
      const outputs: Record<string, string> = {
        product_research:
          "Top 12 trending dog supply products on eBay:\n1. Orthopedic dog beds (🔥 +34% search volume)\n2. Elevated feeders (steady demand)\n3. Puzzle enrichment toys (+22%)\n4. Slow-feed bowls (evergreen)\n5. LED safety collars (+18%)\n6. Snuffle mats (rising fast)\n7. Cooling mats (seasonal peak)\n8. Waterproof car seat covers\n9. Freeze-dried raw treats\n10. Portable water bottles\n\nRecommended focus: orthopedic beds + puzzle toys combo campaign.",
        seo_keyword:
          "Top buyer-intent keywords:\n• best dog supplies on eBay\n• affordable dog products under $30\n• orthopedic dog bed sale\n• puzzle toys for dogs bored\n• dog supplies bulk buy\n• eBay pet deals today\n\nHashtags:\n#dogsupplies #petproducts #dogtok #affordablepets #petcare #dogowner #ebayfinds #petshopping",
        content_creation:
          "Generated 10 new content pieces:\n• 3 TikTok hooks\n• 3 Instagram captions\n• 2 blog post outlines\n• 1 email newsletter\n• 1 Pinterest description\n\nAll include FTC disclosure. Average reading grade: 7th grade. Tone: friendly & practical.",
        visual_prompt:
          "5 image prompts generated:\n1. Flat lay of 6 dog products on white background\n2. Happy golden retriever using elevated feeder\n3. Close-up of slow-feed bowl with kibble\n4. Dog solving snuffle mat, natural lighting\n5. Night walk scene with LED collar glowing",
        compliance:
          "Compliance check complete:\n✅ All 6 content pieces include FTC disclosure\n✅ No guaranteed income claims found\n✅ No unsupported product claims\n✅ No misleading urgency language\n✅ No fake testimonials detected\n✅ Platform-safe for TikTok, Instagram, Pinterest\n\nAll content APPROVED for publishing.",
        analytics:
          "7-day performance summary:\n• Total clicks: 401\n• Conversions: 7\n• Est. revenue: $15.60\n• Best platform: Blog (91 clicks/day)\n• Best day: Day 4 (91 clicks)\n• CTR trend: improving (+12% week-over-week)\n• Recommendation: Double down on blog content",
        optimization:
          "Optimization suggestions:\n1. Blog posts are driving 40% more clicks — create 2 more\n2. TikTok engagement drops after 45 seconds — trim hook videos\n3. Instagram captions with questions get 2× saves — ask a question in every caption\n4. Best posting time: 7-9pm based on current data\n5. Test a product comparison post (vs pet store prices)",
        outreach:
          "Outreach templates ready:\n1. Dog training influencer DM (Instagram)\n2. Pet blogger collaboration email\n3. Facebook group post (dog owners community)\n4. YouTube comment template\n\nDraft: 'Hi [Name], I noticed your amazing content about [dog topic]. I run an eBay affiliate dog supplies channel and would love to collaborate — I generate product lists my audience actually buys. Interested in a quick chat?'",
      };
      updateAgentTask(agent.agentId, {
        status: "completed",
        lastTask: `Ran at ${new Date().toLocaleTimeString()}`,
        output: outputs[agent.agentId] ?? "Task completed successfully.",
      });
    }, 2000);
  };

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
        <Text style={[styles.title, { color: colors.foreground }]}>AI Agents</Text>
        <View style={[styles.countBadge, { backgroundColor: colors.primary + "22" }]}>
          <Text style={[styles.countText, { color: colors.primary }]}>
            {agentTasks.filter((a) => a.status === "completed").length} active
          </Text>
        </View>
      </View>

      <FlatList
        data={agentTasks}
        keyExtractor={(item: AgentTask) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: 100 + bottomPad }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!agentTasks.length}
        renderItem={({ item }: { item: AgentTask }) => (
          <AgentCard
            name={item.agentName}
            role={AGENT_ROLES[item.agentId] ?? "AI agent"}
            status={item.status}
            lastTask={item.lastTask}
            onRun={() => handleRun(item)}
            onViewOutput={() => {
              if (!item.output) {
                Alert.alert(
                  item.agentName,
                  "No output yet. Run this agent to generate output.",
                  [{ text: "OK" }]
                );
                return;
              }
              setOutputModal(item);
            }}
          />
        )}
      />

      <Modal
        visible={!!outputModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setOutputModal(null)}
      >
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              {outputModal?.agentName}
            </Text>
            <Pressable
              onPress={() => setOutputModal(null)}
              style={[styles.closeBtn, { backgroundColor: colors.card }]}
            >
              <Text style={[styles.closeBtnText, { color: colors.foreground }]}>Done</Text>
            </Pressable>
          </View>
          <ScrollView
            contentContainerStyle={styles.modalContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.outputText, { color: colors.foreground }]}>
              {outputModal?.output}
            </Text>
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
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  countText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  list: { padding: 16 },
  modal: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  closeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  closeBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  modalContent: { padding: 20 },
  outputText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
});
