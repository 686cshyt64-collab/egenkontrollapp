import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ControlPoint, Deviation, getVENTTemplate, getVS3Template } from "@/constants/templates";
import { useProjects } from "@/context/ProjectsContext";
import { useColors } from "@/hooks/useColors";

type Segment = "checklist" | "deviations" | "info";

// ── Checklist Item ────────────────────────────────────────────────────────────

function ChecklistRow({
  item,
  onToggle,
  onDateChange,
  index,
}: {
  item: ControlPoint;
  onToggle: (field: "godkand" | "ej_godkand") => void;
  onDateChange: (date: string) => void;
  index: number;
}) {
  const colors = useColors();
  const [expanded, setExpanded] = useState(false);

  const bgColor = item.ej_godkand
    ? colors.destructive + "12"
    : item.godkand
    ? colors.success + "12"
    : colors.card;

  return (
    <Animated.View entering={FadeInDown.delay(index * 30).springify()}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => setExpanded((e) => !e)}
        style={[
          styles.cpRow,
          {
            backgroundColor: bgColor,
            borderColor: item.ej_godkand
              ? colors.destructive + "40"
              : item.godkand
              ? colors.success + "40"
              : colors.border,
          },
        ]}
      >
        <View style={styles.cpTop}>
          <View style={styles.cpMeta}>
            <Text style={[styles.cpKod, { color: colors.primary }]}>
              {item.kod}
            </Text>
            <Text
              style={[styles.cpName, { color: colors.foreground }]}
              numberOfLines={expanded ? undefined : 2}
            >
              {item.kontrollpunkt}
            </Text>
          </View>

          <View style={styles.cpActions}>
            {/* Godkänd */}
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                onToggle("godkand");
              }}
              style={[
                styles.checkBtn,
                {
                  backgroundColor: item.godkand
                    ? colors.success
                    : colors.muted,
                  borderColor: item.godkand ? colors.success : colors.border,
                },
              ]}
            >
              <Feather
                name="check"
                size={16}
                color={item.godkand ? "#fff" : colors.mutedForeground}
              />
            </TouchableOpacity>

            {/* Ej godkänd */}
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                onToggle("ej_godkand");
              }}
              style={[
                styles.checkBtn,
                {
                  backgroundColor: item.ej_godkand
                    ? colors.destructive
                    : colors.muted,
                  borderColor: item.ej_godkand
                    ? colors.destructive
                    : colors.border,
                },
              ]}
            >
              <Feather
                name="x"
                size={16}
                color={item.ej_godkand ? "#fff" : colors.mutedForeground}
              />
            </TouchableOpacity>
          </View>
        </View>

        {expanded && (
          <View style={styles.cpExpanded}>
            {item.krav ? (
              <Text style={[styles.cpKrav, { color: colors.mutedForeground }]}>
                {item.krav}
              </Text>
            ) : null}
            <View
              style={[
                styles.dateField,
                {
                  backgroundColor: colors.muted,
                  borderRadius: colors.radius / 2,
                },
              ]}
            >
              <Feather
                name="calendar"
                size={13}
                color={colors.mutedForeground}
              />
              <TextInput
                value={item.rad_datum}
                onChangeText={onDateChange}
                placeholder="Datum (ÅÅÅÅ-MM-DD)"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.dateInput, { color: colors.foreground }]}
              />
            </View>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Deviation Row ─────────────────────────────────────────────────────────────

function DeviationRow({
  dev,
  onUpdate,
  onDelete,
  index,
}: {
  dev: Deviation;
  onUpdate: (changes: Partial<Deviation>) => void;
  onDelete: () => void;
  index: number;
}) {
  const colors = useColors();

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 40).springify()}
      style={[
        styles.devRow,
        {
          backgroundColor: colors.card,
          borderColor: dev.isAuto ? colors.destructive + "40" : colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <View style={styles.devHeader}>
        {dev.isAuto && (
          <View
            style={[
              styles.autoBadge,
              { backgroundColor: colors.destructive + "15" },
            ]}
          >
            <Feather name="alert-triangle" size={10} color={colors.destructive} />
            <Text style={[styles.autoLabel, { color: colors.destructive }]}>
              Auto
            </Text>
          </View>
        )}
        <TouchableOpacity onPress={onDelete} style={styles.devDelete}>
          <Feather name="trash-2" size={15} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <View style={styles.devFields}>
        <FieldRow
          label="Kod"
          value={dev.avv_kod}
          onChange={(v) => onUpdate({ avv_kod: v })}
          placeholder="Ex. VS3.2"
        />
        <FieldRow
          label="Avvikelse och åtgärd"
          value={dev.atgard}
          onChange={(v) => onUpdate({ atgard: v })}
          placeholder="Beskriv avvikelsen och åtgärd..."
          multiline
        />
        <FieldRow
          label="Åtgärdat datum"
          value={dev.atgardat_datum}
          onChange={(v) => onUpdate({ atgardat_datum: v })}
          placeholder="ÅÅÅÅ-MM-DD"
        />
        <FieldRow
          label="Sign"
          value={dev.avv_sign}
          onChange={(v) => onUpdate({ avv_sign: v })}
          placeholder="Signatur"
          isLast
        />
      </View>
    </Animated.View>
  );
}

function FieldRow({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  isLast,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  isLast?: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.devField,
        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <Text style={[styles.devFieldLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        multiline={multiline}
        style={[
          styles.devFieldInput,
          { color: colors.foreground },
          multiline && { minHeight: 60 },
        ]}
      />
    </View>
  );
}

// ── Info Panel ────────────────────────────────────────────────────────────────

function InfoPanel({ projectId }: { projectId: string }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getProject, updateProject } = useProjects();
  const project = getProject(projectId);
  if (!project) return null;

  async function handlePickSignature() {
    if (Platform.OS === "web") {
      Alert.alert(
        "Inte tillgängligt",
        "Signaturuppladdning är tillgänglig i Expo Go-appen på iOS eller Android."
      );
      return;
    }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Behörighet saknas",
        "Tillåt åtkomst till fotobiblioteket i telefonens inställningar."
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      base64: true,
      quality: 0.6,
      allowsEditing: true,
      aspect: [4, 1],
    });
    if (!result.canceled && result.assets[0]?.base64) {
      const dataUri = `data:image/jpeg;base64,${result.assets[0].base64}`;
      updateProject(projectId, { signatur: dataUri });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  function Field({
    label,
    value,
    onChange,
    isLast,
    placeholder,
  }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    isLast?: boolean;
    placeholder?: string;
  }) {
    return (
      <View
        style={[
          styles.infoField,
          !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
        ]}
      >
        <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>
          {label}
        </Text>
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder || label}
          placeholderTextColor={colors.mutedForeground}
          style={[styles.infoInput, { color: colors.foreground }]}
        />
      </View>
    );
  }

  function Section({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) {
    return (
      <View style={styles.infoSection}>
        <Text style={[styles.infoSectionTitle, { color: colors.mutedForeground }]}>
          {title.toUpperCase()}
        </Text>
        <View
          style={[
            styles.infoBox,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          {children}
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.infoScroll,
        { paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 20 },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Section title="Projekt">
        <Field
          label="Fastighet / Objekt"
          value={project.fastighet}
          onChange={(v) => updateProject(projectId, { fastighet: v })}
          placeholder="Ex. Aspvägen 23b, Sollentuna"
        />
        <Field
          label="Kund"
          value={project.kund}
          onChange={(v) => updateProject(projectId, { kund: v })}
        />
        <Field
          label="Entreprenör"
          value={project.entreprenor}
          onChange={(v) => updateProject(projectId, { entreprenor: v })}
        />
        <Field
          label="Ansvarig / Montör"
          value={project.ansvarig}
          onChange={(v) => updateProject(projectId, { ansvarig: v })}
        />
        <Field
          label="Datum"
          value={project.datum}
          onChange={(v) => updateProject(projectId, { datum: v })}
          isLast
        />
      </Section>

      <Section title="Företag">
        <Field
          label="Företagsnamn"
          value={project.foretagsnamn}
          onChange={(v) => updateProject(projectId, { foretagsnamn: v })}
        />
        <Field
          label="Adress / Kontakt"
          value={project.adress}
          onChange={(v) => updateProject(projectId, { adress: v })}
          isLast
        />
      </Section>

      <Section title="Not">
        <View style={[styles.infoField]}>
          <TextInput
            value={project.not_text}
            onChangeText={(v) => updateProject(projectId, { not_text: v })}
            multiline
            style={[styles.infoInput, { color: colors.foreground, minHeight: 80 }]}
          />
        </View>
      </Section>

      <Section title="Signatur">
        <View style={styles.infoField}>
          {project.signatur ? (
            <View style={{ gap: 10 }}>
              <Image
                source={{ uri: project.signatur }}
                style={{
                  width: "100%",
                  height: 80,
                  borderRadius: 6,
                  backgroundColor: colors.muted,
                }}
                resizeMode="contain"
              />
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity
                  onPress={handlePickSignature}
                  style={[
                    styles.sigBtn,
                    { backgroundColor: colors.muted, flex: 1 },
                  ]}
                >
                  <Feather name="upload" size={14} color={colors.foreground} />
                  <Text style={[styles.sigBtnText, { color: colors.foreground }]}>
                    Byt signatur
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    updateProject(projectId, { signatur: undefined });
                  }}
                  style={[
                    styles.sigBtn,
                    { backgroundColor: colors.destructive + "15" },
                  ]}
                >
                  <Feather name="trash-2" size={14} color={colors.destructive} />
                  <Text
                    style={[styles.sigBtnText, { color: colors.destructive }]}
                  >
                    Ta bort
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              onPress={handlePickSignature}
              style={[
                styles.sigUpload,
                { borderColor: colors.border },
              ]}
              activeOpacity={0.7}
            >
              <Feather name="upload" size={22} color={colors.mutedForeground} />
              <Text
                style={[styles.sigUploadTitle, { color: colors.mutedForeground }]}
              >
                Ladda upp signatur
              </Text>
              <Text
                style={[styles.sigUploadSub, { color: colors.mutedForeground }]}
              >
                Välj en bild från fotobiblioteket
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Section>
    </ScrollView>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────

export default function ProjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {
    getProject,
    updateControlPoint,
    resetChecklist,
    addDeviation,
    updateDeviation,
    deleteDeviation,
  } = useProjects();

  const [segment, setSegment] = useState<Segment>("checklist");
  const [exporting, setExporting] = useState(false);

  const project = getProject(id);

  const autoDeviations = useMemo(() => {
    if (!project) return [];
    return project.kontrollpunkter
      .filter((cp) => cp.ej_godkand)
      .map((cp) => ({
        id: "auto_" + cp.id,
        avv_kod: cp.kod,
        atgard: "",
        atgardat_datum: "",
        avv_sign: "",
        isAuto: true,
      }));
  }, [project]);

  const allDeviations = useMemo(() => {
    const manualIds = new Set(
      (project?.avvikelser || []).map((d) => d.avv_kod)
    );
    const auto = autoDeviations.filter((a) => !manualIds.has(a.avv_kod));
    return [...auto, ...(project?.avvikelser || [])];
  }, [autoDeviations, project]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title:
        project?.fastighet
          ? project.fastighet.length > 24
            ? project.fastighet.slice(0, 22) + "…"
            : project.fastighet
          : "Projekt",
      headerRight: () => (
        <TouchableOpacity
          onPress={handleExport}
          disabled={exporting}
          style={{ marginRight: Platform.OS === "ios" ? 0 : 8 }}
        >
          {exporting ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Feather name="share" size={22} color={colors.primary} />
          )}
        </TouchableOpacity>
      ),
    });
  }, [project, exporting, colors.primary]);

  if (!project) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Projekt hittades inte</Text>
      </View>
    );
  }

  const handleToggleCP = (cpId: string, field: "godkand" | "ej_godkand") => {
    const cp = project.kontrollpunkter.find((c) => c.id === cpId);
    if (!cp) return;
    const current = cp[field];
    const other = field === "godkand" ? "ej_godkand" : "godkand";
    updateControlPoint(id, cpId, {
      [field]: !current,
      [other]: false,
    });
  };

  const handleResetChecklist = () => {
    Alert.alert(
      "Ladda mall",
      "Återställ alla kontrollpunkter till standardmallen? Befintlig data raderas.",
      [
        { text: "Avbryt", style: "cancel" },
        {
          text: "Ladda mall",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            resetChecklist(id);
          },
        },
      ]
    );
  };

  const handleExport = async () => {
    if (Platform.OS === "web") {
      Alert.alert(
        "PDF Export",
        "PDF-export är tillgänglig på iOS via Expo Go eller en publicerad app.",
        [{ text: "OK" }]
      );
      return;
    }
    setExporting(true);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const isVS3 = project.blankettyp === "VS3";
      const title = isVS3 ? "Egenkontroll VS3 – VVS Montage" : "Checklista – Montage Ventilation";

      const cpRows = project.kontrollpunkter
        .map((cp) => {
          const rowBg = cp.ej_godkand ? "#fff0f0" : cp.godkand ? "#f0fff0" : "#fff";
          return `<tr style="background:${rowBg}">
            <td style="font-weight:bold;color:#E05A00">${cp.kod}</td>
            <td>${cp.kontrollpunkt}</td>
            ${isVS3 ? `<td style="font-size:11px;color:#555">${cp.krav}</td>` : ""}
            <td style="text-align:center">${cp.rad_datum}</td>
            <td style="text-align:center;color:#2a7a2a;font-weight:bold">${cp.godkand ? "✓" : ""}</td>
            <td style="text-align:center;color:#c0392b;font-weight:bold">${cp.ej_godkand ? "✓" : ""}</td>
            <td style="text-align:center;color:#888">${cp.godkand || cp.ej_godkand ? "Sign." : ""}</td>
          </tr>`;
        })
        .join("");

      const devRows = allDeviations
        .map(
          (d) => `<tr>
          <td style="color:#c0392b;font-weight:bold">${d.avv_kod}</td>
          <td>${d.atgard || '<em style="color:#aaa">Fyll i åtgärd...</em>'}</td>
          <td style="text-align:center">${d.atgardat_datum}</td>
          <td style="text-align:center">${d.avv_sign}</td>
        </tr>`
        )
        .join("");

      const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  body { font-family: Helvetica, sans-serif; font-size: 12px; color: #333; margin: 0; padding: 20px; }
  h1 { color: #E05A00; font-size: 18px; margin-bottom: 4px; }
  h2 { font-size: 14px; color: #444; margin: 16px 0 8px; }
  .header { border-bottom: 2px solid #E05A00; padding-bottom: 12px; margin-bottom: 16px; }
  .company { color: #666; font-size: 11px; margin-top: 2px; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: #f5f5f5; padding: 10px; border-radius: 6px; margin-bottom: 16px; }
  .info-item label { display: block; font-size: 10px; color: #888; margin-bottom: 1px; }
  .info-item span { font-size: 12px; color: #222; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th { background: #E05A00; color: #fff; padding: 6px 8px; text-align: left; }
  td { padding: 5px 8px; border: 0.5px solid #ddd; vertical-align: top; }
  .dev-table th { background: #555; }
  .note { font-style: italic; font-size: 10px; color: #777; margin: 6px 0 16px; }
  .footer { margin-top: 24px; border-top: 2px solid #E05A00; padding-top: 12px; display: flex; justify-content: space-between; font-size: 11px; color: #555; }
</style>
</head>
<body>
<div class="header">
  <h1>${title}</h1>
  <div class="company">${project.foretagsnamn} · ${project.adress}</div>
</div>

<div class="info-grid">
  <div class="info-item"><label>Fastighet / Objekt</label><span>${project.fastighet || "—"}</span></div>
  <div class="info-item"><label>Kund</label><span>${project.kund || "—"}</span></div>
  <div class="info-item"><label>Entreprenör</label><span>${project.entreprenor || "—"}</span></div>
  <div class="info-item"><label>Ansvarig / Montör</label><span>${project.ansvarig || "—"}</span></div>
</div>

<h2>${isVS3 ? "Egenkontroll VS3 – VVS Montage" : "Montage ventilationssystem"}</h2>
<table>
  <thead>
    <tr>
      <th>Kod</th>
      <th>Kontrollen avser</th>
      ${isVS3 ? "<th>Krav / tolerans</th>" : ""}
      <th>Datum</th>
      <th>Godkänd</th>
      <th>Ej godkänd</th>
      <th>Signera</th>
    </tr>
  </thead>
  <tbody>${cpRows}</tbody>
</table>

<p class="note">${project.not_text}</p>

<h2>Avvikelse och åtgärd</h2>
<table class="dev-table">
  <thead>
    <tr>
      <th>Kod</th>
      <th>Avvikelse och åtgärd</th>
      <th>Åtgärdat datum</th>
      <th>Sign</th>
    </tr>
  </thead>
  <tbody>${devRows || '<tr><td colspan="4" style="color:#aaa;text-align:center">Inga avvikelser</td></tr>'}</tbody>
</table>

<div class="footer">
  <div>
    <div style="font-size:10px;color:#888;margin-bottom:6px">Underskrift / Ansvarig montör</div>
    ${project.signatur
      ? `<img src="${project.signatur}" style="height:50px;max-width:200px;object-fit:contain;display:block;margin-bottom:4px">`
      : `<div style="width:200px;border-bottom:1px solid #333;margin-top:24px;margin-bottom:4px"></div>`
    }
    <div style="font-size:11px;color:#333">${project.ansvarig || "—"}</div>
  </div>
  <div style="text-align:right">
    <div style="font-size:10px;color:#888;margin-bottom:4px">Datum</div>
    <div style="font-size:12px;color:#222">${project.datum}</div>
    <div style="font-size:11px;color:#555;margin-top:4px">${project.foretagsnamn}</div>
  </div>
</div>
</body>
</html>`;

      const Print = await import("expo-print");
      const Sharing = await import("expo-sharing");

      const { uri } = await Print.printToFileAsync({ html });

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/pdf",
          dialogTitle: "Spara PDF",
          UTI: "com.adobe.pdf",
        });
      } else {
        Alert.alert("PDF skapad", `Sparad till: ${uri}`);
      }
    } catch (e) {
      Alert.alert("Fel", "Kunde inte skapa PDF. Försök igen.");
    } finally {
      setExporting(false);
    }
  };

  const segments: { key: Segment; label: string }[] = [
    { key: "checklist", label: "Kontroll" },
    { key: "deviations", label: "Avvikelser" },
    { key: "info", label: "Info" },
  ];

  const total = project.kontrollpunkter.length;
  const done = project.kontrollpunkter.filter(
    (c) => c.godkand || c.ej_godkand
  ).length;
  const rejected = project.kontrollpunkter.filter((c) => c.ej_godkand).length;

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Progress bar */}
      <View
        style={[styles.progressStrip, { backgroundColor: colors.muted }]}
      >
        <View
          style={[
            styles.progressFill,
            {
              width: `${total > 0 ? (done / total) * 100 : 0}%` as any,
              backgroundColor: rejected > 0 ? colors.destructive : colors.primary,
            },
          ]}
        />
      </View>

      {/* Segment control */}
      <View
        style={[
          styles.segmentBar,
          {
            backgroundColor: colors.muted,
            borderBottomColor: colors.border,
          },
        ]}
      >
        {segments.map((seg) => (
          <TouchableOpacity
            key={seg.key}
            onPress={() => {
              Haptics.selectionAsync();
              setSegment(seg.key);
            }}
            style={[
              styles.segBtn,
              segment === seg.key && {
                backgroundColor: colors.card,
                borderRadius: colors.radius / 2,
              },
            ]}
          >
            <Text
              style={[
                styles.segLabel,
                {
                  color:
                    segment === seg.key
                      ? colors.primary
                      : colors.mutedForeground,
                  fontFamily:
                    segment === seg.key ? "Inter_600SemiBold" : "Inter_400Regular",
                },
              ]}
            >
              {seg.label}
              {seg.key === "deviations" && allDeviations.length > 0
                ? ` (${allDeviations.length})`
                : ""}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Checklist */}
      {segment === "checklist" && (
        <FlatList
          data={project.kontrollpunkter}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: bottomPad + 20 },
          ]}
          ListHeaderComponent={
            <View style={styles.cpHeader}>
              <Text style={[styles.cpHeaderText, { color: colors.mutedForeground }]}>
                {done}/{total} kontrollerade
              </Text>
              <TouchableOpacity onPress={handleResetChecklist}>
                <Feather name="refresh-ccw" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item, index }) => (
            <ChecklistRow
              item={item}
              index={index}
              onToggle={(field) => handleToggleCP(item.id, field)}
              onDateChange={(date) =>
                updateControlPoint(id, item.id, { rad_datum: date })
              }
            />
          )}
          scrollEnabled={!!project.kontrollpunkter.length}
        />
      )}

      {/* Deviations */}
      {segment === "deviations" && (
        <FlatList
          data={allDeviations}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: bottomPad + 20 },
          ]}
          ListHeaderComponent={
            allDeviations.length > 0 ? (
              <Text
                style={[styles.devNote, { color: colors.mutedForeground }]}
              >
                Avvikelser markerade med "Auto" genereras automatiskt från
                misslyckade kontrollpunkter.
              </Text>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.devEmpty}>
              <Feather name="check-circle" size={40} color={colors.border} />
              <Text style={[styles.devEmptyText, { color: colors.mutedForeground }]}>
                Inga avvikelser
              </Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <DeviationRow
              dev={item}
              index={index}
              onUpdate={(changes) => {
                if (item.isAuto) return;
                updateDeviation(id, item.id, changes);
              }}
              onDelete={() => {
                if (item.isAuto) return;
                deleteDeviation(id, item.id);
              }}
            />
          )}
          scrollEnabled={!!allDeviations.length}
        />
      )}
      {segment === "deviations" && (
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            addDeviation(id);
          }}
          style={[
            styles.fabBtn,
            {
              backgroundColor: colors.primary,
              bottom: bottomPad + 16,
            },
          ]}
        >
          <Feather name="plus" size={22} color="#fff" />
        </TouchableOpacity>
      )}

      {/* Info */}
      {segment === "info" && <InfoPanel projectId={id} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  progressStrip: { height: 3 },
  progressFill: { height: "100%" },

  segmentBar: {
    flexDirection: "row",
    padding: 4,
    margin: 12,
    borderRadius: 10,
    gap: 2,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
  },
  segLabel: { fontSize: 14, textAlign: "center" },

  listContent: { paddingHorizontal: 12, gap: 8 },

  cpHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  cpHeaderText: { fontSize: 12, fontFamily: "Inter_500Medium" },

  cpRow: {
    borderWidth: 1,
    borderRadius: 10,
    overflow: "hidden",
    padding: 12,
    gap: 8,
  },
  cpTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  cpMeta: { flex: 1, gap: 2 },
  cpKod: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  cpName: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    lineHeight: 20,
  },
  cpActions: { flexDirection: "row", gap: 6 },
  checkBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  cpExpanded: { gap: 8, marginTop: 4 },
  cpKrav: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
  dateField: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  dateInput: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },

  devNote: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  devEmpty: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 60,
  },
  devEmptyText: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  devRow: {
    borderWidth: 1,
    overflow: "hidden",
  },
  devHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    paddingBottom: 6,
    gap: 8,
  },
  autoBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
  },
  autoLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  devDelete: { marginLeft: "auto" },
  devFields: {},
  devField: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  devFieldLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  devFieldInput: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },

  fabBtn: {
    position: "absolute",
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },

  sigUpload: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: 10,
    paddingVertical: 20,
    alignItems: "center",
    gap: 6,
  },
  sigUploadTitle: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  sigUploadSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    opacity: 0.7,
  },
  sigBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  sigBtnText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  infoScroll: { padding: 16, gap: 4 },
  infoSection: { gap: 6, marginBottom: 16 },
  infoSectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    marginLeft: 4,
  },
  infoBox: { borderWidth: 1, overflow: "hidden" },
  infoField: { paddingHorizontal: 16, paddingVertical: 12 },
  infoLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  infoInput: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
});
