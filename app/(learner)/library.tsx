import { LEARNING_RESOURCES, type LearningTrack } from "@/data/resources";
import { useMemo } from "react";
import {
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

const TRACK_LABEL: Record<LearningTrack, string> = {
  "web-development": "Web Development",
  "mobile-development": "Mobile Development",
  "data-science": "Data Science",
  "ui-ux": "UI/UX",
};

export default function LearnerLibraryScreen() {
  const grouped = useMemo(() => {
    return LEARNING_RESOURCES.reduce<
      Record<LearningTrack, typeof LEARNING_RESOURCES>
    >(
      (acc, resource) => {
        acc[resource.track] = [...acc[resource.track], resource];
        return acc;
      },
      {
        "web-development": [],
        "mobile-development": [],
        "data-science": [],
        "ui-ux": [],
      },
    );
  }, []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>Library Belajar Gratis</Text>
        <Text style={styles.subtitle}>
          Materi open-source dan free-tier yang dikurasi untuk percepat progres
          belajar.
        </Text>
      </View>

      {(Object.keys(grouped) as LearningTrack[]).map((track) => (
        <View key={track} style={styles.groupCard}>
          <Text style={styles.groupTitle}>{TRACK_LABEL[track]}</Text>
          {grouped[track].map((resource) => (
            <Pressable
              key={resource.id}
              style={styles.resourceCard}
              onPress={() => Linking.openURL(resource.url)}
            >
              <Text style={styles.resourceTitle}>{resource.title}</Text>
              <Text style={styles.resourceMeta}>
                {resource.type} • {resource.level}
              </Text>
              <Text style={styles.resourceDesc}>{resource.description}</Text>
              <Text style={styles.resourceUrl}>{resource.url}</Text>
            </Pressable>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // flex: layar memenuhi tinggi penuh.
  // backgroundColor: warna dasar halaman library.
  screen: { flex: 1, backgroundColor: "#020617" },

  // padding: jarak konten dari tepi layar.
  // gap: jarak antar card section.
  // paddingBottom: ruang bawah agar item terakhir tidak mepet.
  container: { padding: 14, gap: 12, paddingBottom: 26 },

  // backgroundColor: latar card header.
  // borderRadius: sudut card.
  // borderWidth + borderColor: outline card header.
  // padding: ruang isi card.
  // gap: jarak antar teks pengantar.
  headerCard: {
    backgroundColor: "#0f172a",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 14,
    gap: 5,
  },

  // color + fontSize + fontWeight: gaya judul halaman.
  title: { color: "#e2e8f0", fontSize: 18, fontWeight: "800" },

  // color + fontSize: gaya subtitle.
  // lineHeight: jarak antarbaris untuk keterbacaan.
  subtitle: { color: "#94a3b8", fontSize: 13, lineHeight: 18 },

  // backgroundColor: latar grup track.
  // borderRadius: sudut card grup.
  // borderWidth + borderColor: outline card grup.
  // padding: ruang isi grup.
  // gap: jarak judul grup dan item resource.
  groupCard: {
    backgroundColor: "#0b1223",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 12,
    gap: 8,
  },

  // color + fontWeight: gaya judul grup/track.
  groupTitle: { color: "#67e8f9", fontWeight: "800" },

  // backgroundColor: latar item resource.
  // borderRadius: sudut card resource.
  // borderWidth + borderColor: outline resource.
  // padding: ruang isi resource.
  // gap: jarak antar elemen metadata resource.
  resourceCard: {
    backgroundColor: "#0f172a",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    padding: 10,
    gap: 4,
  },

  // color + fontWeight: gaya judul resource.
  resourceTitle: { color: "#e2e8f0", fontWeight: "700" },

  // color + fontSize + fontWeight: gaya metadata tipe/level.
  resourceMeta: { color: "#93c5fd", fontSize: 12, fontWeight: "600" },

  // color + fontSize: gaya deskripsi resource.
  // lineHeight: jarak baris deskripsi.
  resourceDesc: { color: "#94a3b8", fontSize: 12, lineHeight: 17 },

  // color + fontSize: gaya URL resource.
  resourceUrl: { color: "#67e8f9", fontSize: 12 },
});
