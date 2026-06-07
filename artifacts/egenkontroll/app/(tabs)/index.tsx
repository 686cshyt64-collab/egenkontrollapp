import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useProjects } from "@/context/ProjectsContext";
import { useColors } from "@/hooks/useColors";

function formatRelative(iso: string): string {
  const now = new Date();
  const date = new Date(iso);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 2) return "Precis nu";
  if (diffMins < 60) return `${diffMins} min sedan`;
  if (diffDays === 0) return "Idag";
  if (diffDays === 1) return "Igår";
  if (diffDays < 7) return `${diffDays} dagar sedan`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} veckor sedan`;
  return date.toLocaleDateString("sv-SE", { day: "numeric", month: "short" });
}

function ProjectCard({
  project,
  index,
  onDelete,
}: {
  project: import("@/constants/templates").Project;
  index: number;
  onDelete: () => void;
}) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const total = project.kontrollpunkter.length;
  const done = project.kontrollpunkter.filter(
    (c) => c.godkand || c.ej_godkand
  ).length;
  const approved = project.kontrollpunkter.filter((c) => c.godkand).length;
  const rejected = project.kontrollpunkter.filter((c) => c.ej_godkand).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const labelColor =
    project.blankettyp === "VS3" ? colors.primary : "#4A90D9";

  return (
    <Animated.View entering={FadeInDown.delay(index * 60).springify()}>
      <Animated.View style={animatedStyle}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push(`/project/${project.id}`);
          }}
          onLongPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            Alert.alert(
              "Ta bort projekt",
              `Vill du ta bort "${project.fastighet || "Namnlöst projekt"}"?`,
              [
                { text: "Avbryt", style: "cancel" },
                {
                  text: "Ta bort",
                  style: "destructive",
                  onPress: onDelete,
                },
              ]
            );
          }}
        >
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <View style={styles.cardHeader}>
              <View style={{ flexDirection: "row", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                <View
                  style={[
                    styles.typeBadge,
                    { backgroundColor: labelColor + "18" },
                  ]}
                >
                  <Text style={[styles.typeLabel, { color: labelColor }]}>
                    {project.blankettyp === "VS3" ? "VVS Montage" : "Ventilation"}
                  </Text>
                </View>
                {pct === 100 && rejected === 0 && (
                  <View
                    style={[
                      styles.typeBadge,
                      { backgroundColor: colors.success + "18" },
                    ]}
                  >
                    <Text style={[styles.typeLabel, { color: colors.success }]}>
                      ✓ Slutförd
                    </Text>
                  </View>
                )}
                {pct === 100 && rejected > 0 && (
                  <View
                    style={[
                      styles.typeBadge,
                      { backgroundColor: colors.destructive + "15" },
                    ]}
                  >
                    <Text style={[styles.typeLabel, { color: colors.destructive }]}>
                      Avvikelser
                    </Text>
                  </View>
                )}
              </View>
              <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
                {project.datum}
              </Text>
            </View>

            <Text
              style={[styles.cardTitle, { color: colors.foreground }]}
              numberOfLines={2}
            >
              {project.fastighet || "Namnlöst projekt"}
            </Text>

            {project.ansvarig ? (
              <Text
                style={[styles.cardSub, { color: colors.mutedForeground }]}
                numberOfLines={1}
              >
                {project.ansvarig} · {project.foretagsnamn}
              </Text>
            ) : (
              <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
                {project.foretagsnamn}
              </Text>
            )}

            <View style={styles.progressRow}>
              <View
                style={[
                  styles.progressTrack,
                  { backgroundColor: colors.muted },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${pct}%` as any,
                      backgroundColor:
                        rejected > 0 ? colors.destructive : colors.primary,
                    },
                  ]}
                />
              </View>
              <Text
                style={[styles.pctLabel, { color: colors.mutedForeground }]}
              >
                {pct}%
              </Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Feather name="check-circle" size={13} color={colors.success} />
                <Text style={[styles.statText, { color: colors.mutedForeground }]}>
                  {approved} ok
                </Text>
              </View>
              {rejected > 0 && (
                <View style={styles.stat}>
                  <Feather name="x-circle" size={13} color={colors.destructive} />
                  <Text
                    style={[styles.statText, { color: colors.destructive }]}
                  >
                    {rejected} avvikelse{rejected !== 1 ? "r" : ""}
                  </Text>
                </View>
              )}
              <View style={styles.stat}>
                <Feather name="list" size={13} color={colors.mutedForeground} />
                <Text style={[styles.statText, { color: colors.mutedForeground }]}>
                  {total} punkter
                </Text>
              </View>
            </View>

            <View style={[styles.stat, { marginTop: 2 }]}>
              <Feather name="clock" size={11} color={colors.mutedForeground} style={{ opacity: 0.6 }} />
              <Text style={[styles.statText, { color: colors.mutedForeground, opacity: 0.6, fontSize: 11 }]}>
                {formatRelative(project.updatedAt)}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { projects, loading, createProject, deleteProject } = useProjects();
  const [search, setSearch] = useState("");

  const filtered = projects.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.fastighet.toLowerCase().includes(q) ||
      p.ansvarig.toLowerCase().includes(q) ||
      p.kund.toLowerCase().includes(q)
    );
  });

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Animated.View
        entering={FadeIn.duration(400)}
        style={[styles.header, { paddingTop: topPad + 12 }]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.appTitle, { color: colors.primary }]}>
              Egenkontroll
            </Text>
            <Text style={[styles.appSub, { color: colors.mutedForeground }]}>
              {projects.length} projekt
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/new");
            }}
            style={[
              styles.addBtn,
              { backgroundColor: colors.primary },
            ]}
          >
            <Feather name="plus" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.muted,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Sök projekt..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {/* List */}
      {loading ? (
        <View style={styles.empty}>
          <Feather name="loader" size={32} color={colors.mutedForeground} />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="clipboard" size={48} color={colors.border} />
          <Text style={[styles.emptyTitle, { color: colors.mutedForeground }]}>
            {search ? "Inga resultat" : "Inga projekt ännu"}
          </Text>
          {!search && (
            <TouchableOpacity
              onPress={() => router.push("/new")}
              style={[
                styles.emptyBtn,
                {
                  backgroundColor: colors.secondary,
                  borderRadius: colors.radius,
                },
              ]}
            >
              <Text style={[styles.emptyBtnText, { color: colors.primary }]}>
                Skapa första projektet
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.list,
            {
              paddingBottom:
                (Platform.OS === "web" ? 34 : insets.bottom) + 20,
            },
          ]}
          renderItem={({ item, index }) => (
            <ProjectCard
              project={item}
              index={index}
              onDelete={() => deleteProject(item.id)}
            />
          )}
          scrollEnabled={!!filtered.length}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 12,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  appTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  appSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  list: { padding: 16, gap: 12 },
  card: {
    padding: 16,
    borderWidth: 1,
    gap: 6,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  dateText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  cardTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: -0.2,
    marginTop: 2,
  },
  cardSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  pctLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    minWidth: 30,
    textAlign: "right",
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 2,
  },
  stat: { flexDirection: "row", alignItems: "center", gap: 4 },
  statText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingBottom: 60,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_500Medium",
  },
  emptyBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 4,
  },
  emptyBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
