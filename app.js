

// App.js
// A Duolingo-like “path” UI for a Credit Learning app.
// Tech: React Native (Expo). No native modules required.

// ░ Imports
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ░ Fake “economy” (you can sync this to your backend later)
const initialWallet = { coins: 10, flames: 0, gems: 189, energy: 25 };

// ░ Fake lesson data for Section 2, Unit 1 (customize freely)
const LESSONS = [
  { id: "L1", title: "Ask how people are", type: "core", unlocked: true, stars: 2, total: 3 },
  { id: "L2", title: "Credit Score Basics", type: "reading", unlocked: true, stars: 1, total: 3 },
  { id: "L3", title: "Hard vs Soft Inquiry", type: "listening", unlocked: true, stars: 0, total: 3 },
  { id: "L4", title: "Utilization & Limits", type: "core", unlocked: false, stars: 0, total: 3 },
  { id: "L5", title: "Payment History", type: "video", unlocked: false, stars: 0, total: 3 },
];

// ░ Little helper: get device width so bubbles zig-zag nicely
const { width } = Dimensions.get("window");

// ░ Badge (coins/gems/energy) as tiny reusable chip
const StatChip = ({ label, value }) => (
  <View style={styles.statChip}>
    <Text style={styles.statText}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

// ░ A single round “bubble” for a lesson
function LessonBubble({ item, index, onPress }) {
  // Alternate left/right positions to mimic the path
  const isLeft = index % 2 === 0;
  const horizontal = isLeft ? 24 : width - 24 - 72; // 72 = bubble size
  const bg =
    item.type === "core" ? "#ff5b5b" :
    item.type === "reading" ? "#ff6f6f" :
    item.type === "listening" ? "#ff6f6f" :
    item.type === "video" ? "#ff6f6f" : "#ff5b5b";

  return (
    <View style={[styles.bubbleRow, { paddingTop: index === 0 ? 8 : 28 }]}>
      <TouchableOpacity
        onPress={() => item.unlocked && onPress(item)}
        activeOpacity={item.unlocked ? 0.8 : 1}
        style={[
          styles.bubble,
          { left: horizontal, backgroundColor: item.unlocked ? bg : "#d9d9d9" },
        ]}
      >
        {/* Simple icon substitute by type (emoji = quick + portable) */}
        <Text style={styles.bubbleIcon}>
          {item.type === "core" ? "⭐" :
           item.type === "reading" ? "📖" :
           item.type === "listening" ? "🎧" :
           item.type === "video" ? "🎥" : "⭐"}
        </Text>

        {/* Star meter under the icon */}
        <View style={styles.starsRow}>
          {Array.from({ length: item.total }).map((_, i) => (
            <Text key={i} style={{ fontSize: 12 }}>
              {i < item.stars ? "★" : "☆"}
            </Text>
          ))}
        </View>
      </TouchableOpacity>
    </View>
  );
}

// ░ Main Path screen
function PathScreen({ openLesson }) {
  const [wallet] = useState(initialWallet);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* Top bar with economy + section header */}
      <View style={styles.topBar}>
        <View style={styles.statsRow}>
          <StatChip label="🪙" value={wallet.coins} />
          <StatChip label="🔥" value={wallet.flames} />
          <StatChip label="💎" value={wallet.gems} />
          <StatChip label="⚡" value={wallet.energy} />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>SECTION 2, UNIT 1</Text>
          <Text style={styles.sectionSubtitle}>Ask how people are</Text>
        </View>
      </View>

      {/* Scrollable Path */}
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {LESSONS.map((item, idx) => (
          <LessonBubble
            key={item.id}
            item={item}
            index={idx}
            onPress={openLesson}
          />
        ))}
      </ScrollView>

      {/* Bottom nav (simple, custom) */}
      <View style={styles.bottomNav}>
        {["🏠","🎒","🎥","🏆","🐟","💬"].map((icon, i) => (
          <TouchableOpacity key={i} style={styles.navBtn}>
            <Text style={{ fontSize: 20 }}>{icon}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

// ░ Simple lesson screen placeholder
function LessonScreen({ lesson, onBack, onCompleteStar }) {
  return (
    <SafeAreaView style={styles.lessonScreen}>
      <TouchableOpacity onPress={onBack} style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 16 }}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.lessonTitle}>{lesson.title}</Text>
      <Text style={styles.lessonHint}>
        Teach credit with micro-challenges: 60-90s cards, tap-to-reveal terms,
        quick quizzes, and “apply it to your life” prompts.
      </Text>

      <TouchableOpacity style={styles.cta} onPress={onCompleteStar}>
        <Text style={styles.ctaText}>Complete Step ★</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ░ App root: toggles between Path and Lesson
export default function App() {
  const [activeLesson, setActiveLesson] = useState(null);

  const openLesson = (lesson) => setActiveLesson(lesson);
  const closeLesson = () => setActiveLesson(null);

  // When a step completes, grant 1 star (bounded by total)
  const onCompleteStar = () => {
    const idx = LESSONS.findIndex(l => l.id === activeLesson.id);
    if (idx >= 0) {
      LESSONS[idx].stars = Math.min(LESSONS[idx].stars + 1, LESSONS[idx].total);
    }
    setActiveLesson({ ...LESSONS[idx] });
  };

  return activeLesson
    ? <LessonScreen lesson={activeLesson} onBack={closeLesson} onCompleteStar={onCompleteStar} />
    : <PathScreen openLesson={openLesson} />;
}

// ░ Styles
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#ffffff" },
  topBar: { paddingHorizontal: 16, paddingTop: 4 },
  statsRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  statChip: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#f2f2f2", borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6
  },
  statText: { fontSize: 14, marginRight: 6 },
  statValue: { fontWeight: "700", fontSize: 14 },

  sectionCard: {
    backgroundColor: "#ff4d4d",
    borderRadius: 10, padding: 12,
  },
  sectionTitle: { color: "white", fontWeight: "700", fontSize: 12, opacity: 0.95 },
  sectionSubtitle: { color: "white", fontWeight: "800", fontSize: 18, marginTop: 2 },

  bubbleRow: { height: 110, justifyContent: "flex-start" },
  bubble: {
    position: "absolute",
    width: 72, height: 72, borderRadius: 36,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 4 },
  },
  bubbleIcon: { fontSize: 26, marginBottom: 4 },
  starsRow: { flexDirection: "row", gap: 2, marginTop: 2 },

  bottomNav: {
    position: "absolute", left: 0, right: 0, bottom: 0,
    height: 64, backgroundColor: "#ffffff",
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#e6e6e6",
    flexDirection: "row", justifyContent: "space-around", alignItems: "center"
  },
  navBtn: { padding: 8 },

  lessonScreen: { flex: 1, padding: 16, backgroundColor: "#fff" },
  lessonTitle: { fontSize: 22, fontWeight: "800", marginBottom: 8 },
  lessonHint: { fontSize: 16, color: "#333", lineHeight: 22, marginBottom: 24 },
  cta: { backgroundColor: "#ffd54d", padding: 14, borderRadius: 10, alignItems: "center" },
  ctaText: { fontWeight: "800", fontSize: 16 },
});
