import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useNavigation } from "expo-router";
import React, { useLayoutEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getELTemplate, getVENTTemplate, getVS3Template } from "@/constants/templates";
import { useProjects } from "@/context/ProjectsContext";
import { useColors } from "@/hooks/useColors";

type BlanketTyp = "VS3" | "VENT" | "EL";

const BLANKETT_OPTIONS: { value: BlanketTyp; label: string; sub: string; icon: string }[] = [
  { value: "VS3",  label: "VVS Montage",  sub: "Egenkontroll VS3 – VVS-installation",   icon: "droplet" },
  { value: "VENT", label: "Ventilation",  sub: "Checklista – Montage ventilationssystem", icon: "wind" },
  { value: "EL",   label: "Elinstallation", sub: "Egenkontroll – Elarbete (SS 436 40 00)", icon: "zap" },
];

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
        {title.toUpperCase()}
      </Text>
      <View
        style={[
          styles.sectionBox,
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

function Field({
  label,
  value,
  onChange,
  placeholder,
  isLast,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  isLast?: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.field,
        !isLast && {
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder || label}
        placeholderTextColor={colors.mutedForeground}
        style={[styles.fieldInput, { color: colors.foreground }]}
        returnKeyType="next"
      />
    </View>
  );
}

export default function NewProjectScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { createProject } = useProjects();

  const [blankettyp, setBlankettyp] = useState<BlanketTyp>("VS3");
  const [foretagsnamn, setForetagsnamn] = useState("TOHUS AB");
  const [adress, setAdress] = useState("Stenhagsvägen 12, 752 60 Uppsala");
  const [fastighet, setFastighet] = useState("");
  const [kund, setKund] = useState("");
  const [entreprenor, setEntreprenor] = useState("TOHUS AB");
  const [ansvarig, setAnsvarig] = useState("");
  const [datum, setDatum] = useState(new Date().toISOString().split("T")[0]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: "Nytt projekt",
      headerLeft: () => (
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="x" size={22} color={colors.foreground} />
        </TouchableOpacity>
      ),
    });
  }, [colors.foreground]);

  const handleCreate = async () => {
    if (!fastighet.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const kontrollpunkter =
      blankettyp === "VS3"
        ? getVS3Template()
        : blankettyp === "EL"
        ? getELTemplate()
        : getVENTTemplate();
    const project = await createProject({
      blankettyp,
      foretagsnamn: foretagsnamn.trim(),
      adress: adress.trim(),
      fastighet: fastighet.trim(),
      kund: kund.trim(),
      entreprenor: entreprenor.trim(),
      ansvarig: ansvarig.trim(),
      datum,
      kontrollpunkter,
    });
    router.replace(`/project/${project.id}`);
  };

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.scroll,
        { paddingBottom: bottomPad + 20 },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Section title="Blankettyp">
        {BLANKETT_OPTIONS.map((opt, i) => (
          <TouchableOpacity
            key={opt.value}
            onPress={() => {
              Haptics.selectionAsync();
              setBlankettyp(opt.value);
            }}
            style={[
              styles.typeOption,
              i < BLANKETT_OPTIONS.length - 1 && {
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              },
              blankettyp === opt.value && {
                backgroundColor: colors.secondary,
              },
            ]}
          >
            <View
              style={[
                styles.typeIcon,
                {
                  backgroundColor:
                    blankettyp === opt.value
                      ? colors.primary + "20"
                      : colors.muted,
                },
              ]}
            >
              <Feather
                name={opt.icon as any}
                size={16}
                color={
                  blankettyp === opt.value
                    ? colors.primary
                    : colors.mutedForeground
                }
              />
            </View>
            <View style={styles.typeOptionContent}>
              <Text
                style={[
                  styles.typeOptionLabel,
                  {
                    color:
                      blankettyp === opt.value
                        ? colors.primary
                        : colors.foreground,
                  },
                ]}
              >
                {opt.label}
              </Text>
              <Text
                style={[
                  styles.typeOptionSub,
                  { color: colors.mutedForeground },
                ]}
              >
                {opt.sub}
              </Text>
            </View>
            {blankettyp === opt.value && (
              <Feather name="check" size={18} color={colors.primary} />
            )}
          </TouchableOpacity>
        ))}
      </Section>

      <Section title="Projektinformation">
        <Field
          label="Fastighet / Objekt"
          value={fastighet}
          onChange={setFastighet}
          placeholder="Ex. Aspvägen 23b, Sollentuna"
        />
        <Field label="Kund" value={kund} onChange={setKund} placeholder="Kundnamn" />
        <Field
          label="Entreprenör"
          value={entreprenor}
          onChange={setEntreprenor}
        />
        <Field
          label="Ansvarig / Montör"
          value={ansvarig}
          onChange={setAnsvarig}
          placeholder="Namn"
        />
        <Field label="Datum" value={datum} onChange={setDatum} isLast />
      </Section>

      <Section title="Företag">
        <Field label="Företagsnamn" value={foretagsnamn} onChange={setForetagsnamn} />
        <Field
          label="Adress / Kontakt"
          value={adress}
          onChange={setAdress}
          isLast
        />
      </Section>

      <TouchableOpacity
        onPress={handleCreate}
        style={[
          styles.createBtn,
          {
            backgroundColor:
              fastighet.trim() ? colors.primary : colors.muted,
            borderRadius: colors.radius,
          },
        ]}
        activeOpacity={0.85}
      >
        <Feather
          name="plus-circle"
          size={18}
          color={fastighet.trim() ? "#fff" : colors.mutedForeground}
        />
        <Text
          style={[
            styles.createBtnText,
            {
              color: fastighet.trim() ? "#fff" : colors.mutedForeground,
            },
          ]}
        >
          Skapa projekt
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 4 },
  section: { gap: 6, marginBottom: 16 },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    marginLeft: 4,
  },
  sectionBox: { borderWidth: 1, overflow: "hidden" },
  field: { paddingHorizontal: 16, paddingVertical: 12 },
  fieldLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    marginBottom: 3,
    letterSpacing: 0.2,
  },
  fieldInput: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  typeOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  typeIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  typeOptionContent: { flex: 1, gap: 1 },
  typeOptionLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  typeOptionSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    marginTop: 4,
  },
  createBtnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
