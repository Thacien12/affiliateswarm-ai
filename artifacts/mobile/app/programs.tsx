import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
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
import { useApp, type AffiliateProgram } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const BLANK: Omit<AffiliateProgram, "id" | "createdAt"> = {
  name: "",
  network: "",
  affiliateId: "",
  campaignId: "",
  trackingId: "",
  commissionRate: "",
  cookieDuration: "",
  disclosure: "As an eBay Partner, I may earn from qualifying purchases.",
  programRules: "",
  active: true,
};

export default function ProgramsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { programs, addProgram, updateProgram, deleteProgram } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AffiliateProgram | null>(null);
  const [form, setForm] = useState(BLANK);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const openNew = () => {
    setForm(BLANK);
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (p: AffiliateProgram) => {
    setForm({
      name: p.name,
      network: p.network,
      affiliateId: p.affiliateId,
      campaignId: p.campaignId,
      trackingId: p.trackingId,
      commissionRate: p.commissionRate,
      cookieDuration: p.cookieDuration,
      disclosure: p.disclosure,
      programRules: p.programRules,
      active: p.active,
    });
    setEditing(p);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert("Required", "Program name is required.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (editing) {
      await updateProgram(editing.id, form);
    } else {
      await addProgram(form);
    }
    setShowForm(false);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert("Delete Program", `Remove "${name}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteProgram(id) },
    ]);
  };

  const FIELDS: { key: keyof typeof BLANK; label: string; placeholder: string; multiline?: boolean }[] = [
    { key: "name", label: "Program Name", placeholder: "e.g. eBay Partner Network" },
    { key: "network", label: "Network", placeholder: "e.g. eBay" },
    { key: "affiliateId", label: "Affiliate ID", placeholder: "Your affiliate user ID" },
    { key: "campaignId", label: "Campaign ID", placeholder: "e.g. 5338940345" },
    { key: "trackingId", label: "Tracking ID", placeholder: "e.g. campaign_v1" },
    { key: "commissionRate", label: "Commission Rate", placeholder: "e.g. 1-4%" },
    { key: "cookieDuration", label: "Cookie Duration", placeholder: "e.g. 24 hours" },
    { key: "disclosure", label: "Default Disclosure", placeholder: "FTC disclosure text", multiline: true },
    { key: "programRules", label: "Program Rules (optional)", placeholder: "Any rules from the affiliate network", multiline: true },
  ];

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
        <Text style={[styles.title, { color: colors.foreground }]}>Affiliate Programs</Text>
        <Pressable
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={openNew}
        >
          <Feather name="plus" size={16} color={colors.primaryForeground} />
        </Pressable>
      </View>

      <FlatList
        data={programs}
        keyExtractor={(item: AffiliateProgram) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: 100 + bottomPad }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!programs.length}
        renderItem={({ item }: { item: AffiliateProgram }) => (
          <View
            style={[styles.programCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={styles.programTop}>
              <View style={styles.programInfo}>
                <Text style={[styles.programName, { color: colors.foreground }]}>
                  {item.name}
                </Text>
                <Text style={[styles.programNetwork, { color: colors.primary }]}>
                  {item.network}
                </Text>
              </View>
              <View style={styles.programActions}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: item.active ? colors.success : colors.mutedForeground },
                  ]}
                />
                <Pressable onPress={() => openEdit(item)} style={styles.editBtn}>
                  <Feather name="edit-2" size={14} color={colors.mutedForeground} />
                </Pressable>
                <Pressable
                  onPress={() => handleDelete(item.id, item.name)}
                  style={styles.editBtn}
                >
                  <Feather name="trash-2" size={14} color={colors.destructive} />
                </Pressable>
              </View>
            </View>

            {[
              { label: "Campaign ID", value: item.campaignId },
              { label: "Commission", value: item.commissionRate },
              { label: "Cookie", value: item.cookieDuration },
            ]
              .filter((r) => r.value)
              .map((r) => (
                <View key={r.label} style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>
                    {r.label}
                  </Text>
                  <Text style={[styles.detailValue, { color: colors.foreground }]}>
                    {r.value}
                  </Text>
                </View>
              ))}

            <View style={[styles.disclosureWrap, { borderTopColor: colors.border }]}>
              <Feather name="alert-circle" size={11} color={colors.mutedForeground} />
              <Text style={[styles.disclosure, { color: colors.mutedForeground }]}>
                {item.disclosure}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="layers" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No programs yet
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Add your eBay Partner Network or other affiliate accounts
            </Text>
            <Pressable
              style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
              onPress={openNew}
            >
              <Text style={[styles.emptyBtnText, { color: colors.primaryForeground }]}>
                Add Program
              </Text>
            </Pressable>
          </View>
        }
      />

      <Modal
        visible={showForm}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowForm(false)}
      >
        <KeyboardAvoidingView
          style={[styles.modalFlex, { backgroundColor: colors.background }]}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Pressable onPress={() => setShowForm(false)}>
              <Text style={[styles.cancel, { color: colors.mutedForeground }]}>Cancel</Text>
            </Pressable>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              {editing ? "Edit Program" : "Add Program"}
            </Text>
            <Pressable onPress={handleSave}>
              <Text style={[styles.save, { color: colors.primary }]}>Save</Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {FIELDS.map((f) => (
              <View key={f.key} style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                  {f.label}
                </Text>
                <TextInput
                  style={[
                    f.multiline ? styles.inputMulti : styles.input,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      color: colors.foreground,
                    },
                  ]}
                  value={form[f.key] as string}
                  onChangeText={(v) => setForm((prev) => ({ ...prev, [f.key]: v }))}
                  placeholder={f.placeholder}
                  placeholderTextColor={colors.mutedForeground}
                  multiline={f.multiline}
                  numberOfLines={f.multiline ? 3 : 1}
                />
              </View>
            ))}

            <View style={styles.switchRow}>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                Active
              </Text>
              <Switch
                value={form.active}
                onValueChange={(v) => setForm((prev) => ({ ...prev, active: v }))}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  programCard: { borderRadius: 12, padding: 14, borderWidth: 1, marginBottom: 12, gap: 8 },
  programTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  programInfo: { flex: 1 },
  programName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  programNetwork: { fontSize: 12, fontFamily: "Inter_500Medium", marginTop: 2 },
  programActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  editBtn: { padding: 4 },
  detailRow: { flexDirection: "row", justifyContent: "space-between" },
  detailLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  detailValue: { fontSize: 11, fontFamily: "Inter_400Regular" },
  disclosureWrap: { flexDirection: "row", gap: 5, alignItems: "flex-start", borderTopWidth: 1, paddingTop: 8 },
  disclosure: { flex: 1, fontSize: 10, fontFamily: "Inter_400Regular", fontStyle: "italic", lineHeight: 15 },
  empty: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 30, lineHeight: 20 },
  emptyBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  emptyBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  modalFlex: { flex: 1 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1 },
  cancel: { fontSize: 15, fontFamily: "Inter_400Regular" },
  modalTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  save: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  modalContent: { padding: 16, gap: 14, paddingBottom: 60 },
  fieldGroup: { gap: 5 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  input: { borderRadius: 8, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular" },
  inputMulti: { borderRadius: 8, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", minHeight: 70, textAlignVertical: "top" },
  switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});
