import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, PrimaryButton, Chip, LikToggle, useBottomPad } from '../../components/UI';
import { colors, font } from '../../theme/theme';

// Same nine groups, options and defaults as the prototype's LIFE_Q.
const sections = [
  { key: 'profession', label: 'Profession', hint: 'pick one', options: ['Own business', 'Government job', 'Private job', 'Doctor', 'Engineer / IT', 'Teacher', 'Student', 'Homemaker', 'Between jobs'] },
  { key: 'education', label: 'Highest education', hint: 'pick one', options: ['School', 'Graduate', 'Post-graduate', 'Professional degree', 'PhD'] },
  { key: 'smoking', label: 'Smoking', hint: 'be honest', options: ['Never', 'Socially', 'Regularly', 'Trying to quit'] },
  { key: 'drinking', label: 'Drinking', hint: 'be honest', options: ['Never', 'Occasionally', 'Socially', 'Regularly'] },
  { key: 'diet', label: 'Diet', hint: 'pick one', options: ['Pure vegetarian', 'Jain', 'Eggetarian', 'Non-vegetarian'] },
  { key: 'marital', label: 'Marital status', hint: 'pick one', options: ['Never married', 'Divorced', 'Widowed', 'Separated'] },
  { key: 'family', label: 'Family setup', hint: 'pick one', options: ['Joint family', 'Nuclear family', 'Living alone', 'With parents'] },
  { key: 'kids', label: 'Children', hint: 'pick one', options: ['Want kids', "Don't want kids", 'Open to it', 'Have kids'] },
  { key: 'langs', label: 'Languages', hint: 'pick any', multi: true, options: ['Marwari', 'Hindi', 'English', 'Gujarati', 'Punjabi', 'Sindhi'] },
];

const initial = {
  profession: 'Private job',
  education: 'Post-graduate',
  smoking: 'Never',
  drinking: 'Occasionally',
  diet: 'Pure vegetarian',
  marital: 'Never married',
  family: 'Joint family',
  kids: '',
  langs: ['Marwari', 'Hindi', 'English'],
};

export default function LifestyleWork({ navigation }) {
  const bottomPad = useBottomPad(30);
  const [values, setValues] = useState(initial);
  const [showLife, setShowLife] = useState(true);

  const pick = (s, o) =>
    setValues((v) => {
      if (s.multi) {
        const cur = v[s.key] || [];
        return { ...v, [s.key]: cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o] };
      }
      return { ...v, [s.key]: v[s.key] === o ? '' : o };
    });

  const isOn = (s, o) => (s.multi ? (values[s.key] || []).includes(o) : values[s.key] === o);
  // Same count as the prototype: answered groups minus the languages group.
  const answered = sections.filter((s) => (s.multi ? (values[s.key] || []).length : values[s.key])).length - 1;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} step={12} total={13} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}>
        <Text style={styles.title}>About your life</Text>
        <Text style={styles.sub}>
          The things people in Jodhpur actually ask before meeting. Answer what you're
          comfortable with — each one can be hidden later.
        </Text>
        <View style={styles.groups}>
          {sections.map((s) => (
            <View key={s.key}>
              <View style={styles.groupHead}>
                <Text style={styles.groupLabel}>{s.label}</Text>
                <Text style={styles.groupHint}>{s.hint}</Text>
              </View>
              <View style={styles.wrap}>
                {s.options.map((o) => (
                  <Chip key={o} label={o} selected={isOn(s, o)} onPress={() => pick(s, o)} />
                ))}
              </View>
            </View>
          ))}
        </View>
        <View style={styles.showRow}>
          <Text style={styles.showText}>Show these on my profile</Text>
          <LikToggle value={showLife} onValueChange={setShowLife} />
        </View>
        <PrimaryButton title="Continue" style={{ marginTop: 20 }} onPress={() => navigation.navigate('Preferences')} />
        <Text style={styles.foot}>{answered} of 8 answered · fuller profiles get 3× more likes</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 26, paddingTop: 0, paddingBottom: 30 },
  title: { fontFamily: font.heading, fontSize: 27, letterSpacing: -0.81, lineHeight: 31, color: colors.ink },
  sub: { fontFamily: font.body, fontSize: 14, lineHeight: 21.7, color: colors.muted, marginTop: 10 },
  groups: { marginTop: 22, gap: 20 },
  groupHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 },
  groupLabel: { fontFamily: font.heading, fontSize: 11.5, letterSpacing: 0.92, color: colors.mutedLabel, textTransform: 'uppercase' },
  groupHint: { fontFamily: font.bodyBold, fontSize: 11, color: '#C4A9AD' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  showRow: {
    marginTop: 22,
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#FDF0ED',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  showText: { flex: 1, fontFamily: font.bodyBold, fontSize: 13.5, lineHeight: 19, color: colors.ink },
  foot: { marginTop: 12, textAlign: 'center', fontFamily: font.body, fontSize: 11.5, color: colors.mutedLabel },
});
