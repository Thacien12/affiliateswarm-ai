import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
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
const GOALS = ["clicks", "leads", "sales", "audience growth"];

const AI_CONTENT_TEMPLATES = {
  tiktok: (product: string, pain: string, audience: string) => [
    {
      title: `Stop scrolling — you need to see this ${product}`,
      body: `Stop scrolling. If you're a ${audience} dealing with "${pain}", this changes everything. Found on eBay — link in bio.\n\n#ebayfinds #${product.replace(/\s+/g, "").toLowerCase()} #dealsoftiktok`,
    },
    {
      title: `What I wish I knew before buying ${product}`,
      body: `What I wish someone told me before buying ${product}. Saved $40 finding this on eBay instead of retail. Here's what to look for. #budgetshopping #${product.replace(/\s+/g, "").toLowerCase()}`,
    },
    {
      title: `Honest ${product} review — worth it?`,
      body: `Honest ${product} review nobody asked for but everyone needed. I found mine on eBay. Here's the truth. #honestreviews #ebay #${product.replace(/\s+/g, "").toLowerCase()}`,
    },
  ],
  instagram: (product: string, pain: string, audience: string) => [
    {
      title: `${product} — the eBay find that solved everything`,
      body: `If you're a ${audience}, you've probably dealt with this: ${pain}.\n\nThis ${product} on eBay fixed it for me. The price difference vs retail was honestly embarrassing. Link in bio.\n\n#${product.replace(/\s+/g, "").toLowerCase()} #ebayfinds #savemoney #${audience.split(" ")[0].toLowerCase()}life`,
    },
    {
      title: `3 reasons I buy ${product} on eBay`,
      body: `3 reasons I stopped buying ${product} anywhere except eBay:\n\n1. Prices are 20-40% lower than retail\n2. Reviews are brutally honest\n3. You can find discontinued models\n\nCurrently loving my find — tap the link in bio.\n\nAs an eBay Partner, I may earn from qualifying purchases.`,
    },
  ],
  blog: (product: string, pain: string, audience: string) => [
    {
      title: `The Complete ${audience} Guide to Buying ${product} on eBay`,
      body: `# The Complete ${audience} Guide to Buying ${product} on eBay\n\nIf you're a ${audience} struggling with "${pain}", this guide is for you.\n\n## What to Look For\n\nNot all ${product} are created equal. Here are the specifications that actually matter...\n\n## Best Budget Picks Under $30\n\n## Best Value Picks $30-$75\n\n## What to Avoid\n\n## Final Verdict\n\n*As an eBay Partner, I may earn from qualifying purchases.*`,
    },
  ],
  email: (product: string, pain: string, audience: string) => [
    {
      title: `The ${product} deal I couldn't keep to myself`,
      body: `Subject: The ${product} deal I couldn't keep to myself\n\nHi [First Name],\n\nYou know that feeling when you find something so good you have to tell everyone?\n\nI found the best ${product} deal for ${audience} on eBay, and I've been using it for [time period] now.\n\nThe quick summary:\n• Solves: ${pain}\n• Cost: Under $[X] on eBay vs $[Y] retail\n• My honest rating: 9/10\n\n→ [See it on eBay]\n\n[Your Name]\n\n---\n*As an eBay Partner, I may earn from qualifying purchases.*`,
    },
  ],
};

export default function NewCampaignScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { programs, addCampaign, addContent, settings } = useApp();

  const [step, setStep] = useState(0);
  const [generating, setGenerating] = useState(false);

  const [name, setName] = useState("");
  const [programId, setProgramId] = useState(programs[0]?.id ?? "");
  const [productUrl, setProductUrl] = useState("");
  const [productTitle, setProductTitle] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [targetAudience, setTargetAudience] = useState(settings.defaultAudience);
  const [painPoint, setPainPoint] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["tiktok", "instagram"]);
  const [goal, setGoal] = useState("clicks");

  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const togglePlatform = (p: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const selectedProgram = programs.find((p) => p.id === programId);

  const handleGenerate = async () => {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter a campaign name.");
      return;
    }
    if (selectedPlatforms.length === 0) {
      Alert.alert("Required", "Select at least one platform.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setGenerating(true);

    const campaign = await addCampaign({
      name: name.trim(),
      programId,
      programName: selectedProgram?.name ?? "eBay Partner Network",
      productUrl,
      productTitle: productTitle.trim() || productCategory.trim(),
      productCategory: productCategory.trim(),
      targetAudience,
      painPoint,
      platforms: selectedPlatforms,
      numPosts: 10,
      goal,
      status: "active",
    });

    const disclosure =
      selectedProgram?.disclosure ?? settings.defaultDisclosure;

    const productKey = productTitle.trim() || productCategory.trim() || "product";
    const encodedProduct = encodeURIComponent(productKey.replace(/\s+/g, "+"));
    const campId = selectedProgram?.campaignId ?? settings.defaultCampaignId;
    const trackId = selectedProgram?.trackingId ?? name.toLowerCase().replace(/\s+/g, "_");
    const affiliateLink = productUrl.trim()
      ? `${productUrl.trim()}?campid=${campId}&customid=${trackId}`
      : `https://www.ebay.com/sch/i.html?_nkw=${encodedProduct}&campid=${campId}&customid=${trackId}`;

    const contentItems: Parameters<typeof addContent>[0] = [];

    for (const p of selectedPlatforms) {
      const gen =
        (AI_CONTENT_TEMPLATES as any)[p]?.(productKey, painPoint, targetAudience) ?? [];
      for (const item of gen) {
        contentItems.push({
          campaignId: campaign.id,
          platform: p as any,
          title: item.title,
          body: item.body,
          affiliateLink,
          disclosure,
          status: settings.requireApproval ? "draft" : "approved",
        });
      }
    }

    contentItems.push({
      campaignId: campaign.id,
      platform: "image_prompt",
      title: `Visual prompt for ${productKey}`,
      body: `Clean, professional product photography flat-lay of ${productKey} arranged on a neutral background. Natural lighting, lifestyle aesthetic. No text overlay. High resolution. Suitable for Instagram and Pinterest.`,
      affiliateLink,
      disclosure,
      status: "draft",
    });

    await addContent(contentItems);

    setGenerating(false);
    Alert.alert(
      "Campaign Created",
      `Generated ${contentItems.length} content pieces for "${name}".`,
      [
        {
          text: "View Campaign",
          onPress: () => router.replace(`/campaign/${campaign.id}` as any),
        },
      ]
    );
  };

  const STEPS = ["Campaign Info", "Product", "Audience", "Platforms & Goal"];

  const topInset = Platform.OS === "web" ? 67 : insets.top;

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={topInset}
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
        <Pressable onPress={() => (step > 0 ? setStep(step - 1) : router.back())}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          New Campaign
        </Text>
        <View style={{ width: 22 }} />
      </View>

      <View style={[styles.stepRow, { borderBottomColor: colors.border }]}>
        {STEPS.map((s, i) => (
          <View key={s} style={styles.stepItem}>
            <View
              style={[
                styles.stepDot,
                {
                  backgroundColor:
                    i <= step ? colors.primary : colors.card,
                  borderColor: i <= step ? colors.primary : colors.border,
                },
              ]}
            >
              {i < step ? (
                <Feather name="check" size={10} color={colors.primaryForeground} />
              ) : (
                <Text
                  style={[
                    styles.stepNum,
                    { color: i === step ? colors.primaryForeground : colors.mutedForeground },
                  ]}
                >
                  {i + 1}
                </Text>
              )}
            </View>
          </View>
        ))}
        <View
          style={[styles.stepTrack, { backgroundColor: colors.border }]}
        />
        <View
          style={[
            styles.stepProgress,
            { backgroundColor: colors.primary, width: `${(step / (STEPS.length - 1)) * 100}%` },
          ]}
        />
      </View>

      <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>
        Step {step + 1}: {STEPS[step]}
      </Text>

      <ScrollView
        contentContainerStyle={[styles.form, { paddingBottom: 100 + bottomPad }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {step === 0 && (
          <View style={styles.fields}>
            <FormField label="Campaign Name" required>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                value={name}
                onChangeText={setName}
                placeholder="e.g. eBay Dog Supplies Starter"
                placeholderTextColor={colors.mutedForeground}
              />
            </FormField>

            <FormField label="Affiliate Program">
              {programs.length === 0 ? (
                <Pressable
                  style={[styles.programBtn, { borderColor: colors.border }]}
                  onPress={() => router.push("/programs")}
                >
                  <Text style={[styles.programBtnText, { color: colors.primary }]}>
                    + Add Affiliate Program first
                  </Text>
                </Pressable>
              ) : (
                <View style={styles.chipWrap}>
                  {programs.map((p) => (
                    <Pressable
                      key={p.id}
                      style={[
                        styles.chip,
                        programId === p.id
                          ? { backgroundColor: colors.primary }
                          : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                      ]}
                      onPress={() => setProgramId(p.id)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          { color: programId === p.id ? colors.primaryForeground : colors.mutedForeground },
                        ]}
                      >
                        {p.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </FormField>
          </View>
        )}

        {step === 1 && (
          <View style={styles.fields}>
            <FormField label="Product URL">
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                value={productUrl}
                onChangeText={setProductUrl}
                placeholder="https://www.ebay.com/itm/..."
                placeholderTextColor={colors.mutedForeground}
                autoCapitalize="none"
                keyboardType="url"
              />
            </FormField>

            <FormField label="Product Title">
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                value={productTitle}
                onChangeText={setProductTitle}
                placeholder="e.g. Top-Rated Dog Beds on eBay"
                placeholderTextColor={colors.mutedForeground}
              />
            </FormField>

            <FormField label="Product Category" required>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                value={productCategory}
                onChangeText={setProductCategory}
                placeholder="e.g. Dog supplies, Electronics, Home"
                placeholderTextColor={colors.mutedForeground}
              />
            </FormField>
          </View>
        )}

        {step === 2 && (
          <View style={styles.fields}>
            <FormField label="Target Audience">
              <TextInput
                style={[styles.inputMulti, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                value={targetAudience}
                onChangeText={setTargetAudience}
                placeholder="e.g. Dog owners looking for affordable pet products"
                placeholderTextColor={colors.mutedForeground}
                multiline
                numberOfLines={3}
              />
            </FormField>

            <FormField label="Main Pain Point">
              <TextInput
                style={[styles.inputMulti, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
                value={painPoint}
                onChangeText={setPainPoint}
                placeholder="e.g. Too many confusing options online"
                placeholderTextColor={colors.mutedForeground}
                multiline
                numberOfLines={3}
              />
            </FormField>
          </View>
        )}

        {step === 3 && (
          <View style={styles.fields}>
            <FormField label="Platforms">
              <View style={styles.chipWrap}>
                {PLATFORMS.map((p) => {
                  const active = selectedPlatforms.includes(p);
                  return (
                    <Pressable
                      key={p}
                      style={[
                        styles.chip,
                        active
                          ? { backgroundColor: colors.primary }
                          : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                      ]}
                      onPress={() => togglePlatform(p)}
                    >
                      {active && (
                        <Feather name="check" size={11} color={colors.primaryForeground} />
                      )}
                      <Text
                        style={[
                          styles.chipText,
                          { color: active ? colors.primaryForeground : colors.mutedForeground },
                        ]}
                      >
                        {p}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </FormField>

            <FormField label="Campaign Goal">
              <View style={styles.chipWrap}>
                {GOALS.map((g) => {
                  const active = goal === g;
                  return (
                    <Pressable
                      key={g}
                      style={[
                        styles.chip,
                        active
                          ? { backgroundColor: colors.secondary }
                          : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                      ]}
                      onPress={() => setGoal(g)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          { color: active ? colors.secondaryForeground : colors.mutedForeground },
                        ]}
                      >
                        {g}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </FormField>

            <View
              style={[
                styles.previewBox,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Feather name="info" size={14} color={colors.primary} />
              <Text style={[styles.previewText, { color: colors.mutedForeground }]}>
                AI will generate content for:{" "}
                <Text style={{ color: colors.foreground }}>
                  {selectedPlatforms.join(", ") || "no platforms selected"}
                </Text>
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + 16,
          },
        ]}
      >
        {step < STEPS.length - 1 ? (
          <Pressable
            style={[styles.nextBtn, { backgroundColor: colors.primary }]}
            onPress={() => setStep(step + 1)}
          >
            <Text style={[styles.nextBtnText, { color: colors.primaryForeground }]}>
              Continue
            </Text>
            <Feather name="arrow-right" size={16} color={colors.primaryForeground} />
          </Pressable>
        ) : (
          <Pressable
            style={[
              styles.nextBtn,
              {
                backgroundColor: generating ? colors.mutedForeground : colors.primary,
              },
            ]}
            onPress={handleGenerate}
            disabled={generating}
          >
            <Feather name="zap" size={16} color={colors.primaryForeground} />
            <Text style={[styles.nextBtnText, { color: colors.primaryForeground }]}>
              {generating ? "Generating..." : "Generate Campaign"}
            </Text>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
        {label}
        {required && <Text style={{ color: colors.destructive }}> *</Text>}
      </Text>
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
  headerTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  stepRow: {
    position: "relative",
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
  },
  stepItem: { alignItems: "center", zIndex: 1 },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  stepNum: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  stepTrack: { position: "absolute", top: 28, left: 40, right: 40, height: 2 },
  stepProgress: { position: "absolute", top: 28, left: 40, height: 2 },
  stepLabel: {
    paddingHorizontal: 16,
    paddingTop: 12,
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  form: { padding: 16 },
  fields: { gap: 16 },
  fieldGroup: { gap: 6 },
  fieldLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  inputMulti: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 80,
    textAlignVertical: "top",
  },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  programBtn: {
    borderWidth: 1,
    borderRadius: 10,
    borderStyle: "dashed",
    padding: 12,
    alignItems: "center",
  },
  programBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  previewBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  previewText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
  },
  nextBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
