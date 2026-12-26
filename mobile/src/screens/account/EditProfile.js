import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader, PrimaryButton, Chip, SectionLabel, PlaceholderBox, KeyboardSpace, useBottomPad } from '../../components/UI';
import { colors, spacing, font, radii } from '../../theme/theme';
import { me, intentOptions } from '../../data/mock';
import { checkContactInfo, contactGuardMessage } from '../../utils/contactGuard';

// The one screen every profile in the app was missing: somewhere to actually
// change your name, area, intent, and bio. Also the second line of defence
// for the phone/email/social-handle guard — a bio is public the moment it's
// saved, so it gets the same check chat messages get.
export default function EditProfile({ navigation }) {
  const bottomPad = useBottomPad(36);
  const [name, setName] = useState(me.name);
  const [area, setArea] = useState(me.area);
  const [intent, setIntent] = useState(me.intent);
  const [bio, setBio] = useState(me.bio);
  const [warning, setWarning] = useState(null);

  const handleBioChange = (val) => {
    setBio(val);
    if (warning) setWarning(null);
  };

  const handleSave = () => {
    const guard = checkContactInfo(`${name} ${area} ${bio}`);
    if (guard.blocked) {
      setWarning(contactGuardMessage(guard.reason));
      return;
    }
    // In the full app this writes back to the user's profile on the server.
    // Here we just confirm the save so the journey doesn't dead-end.
    Alert.alert('Profile updated', 'Your changes are live on your profile.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader onBack={() => navigation.goBack()} title="Edit profile" />
      <KeyboardSpace>
      <ScrollView style={{ flex: 1 }} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.avatarWrap}>
          <PlaceholderBox style={styles.avatar} stripeB="#F2CFCB" band={8} label="Your photo" />
          <TouchableOpacity style={styles.editAvatarBtn}>
            <Ionicons name="camera" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        <SectionLabel>NAME</SectionLabel>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" />

        <SectionLabel>AREA, JODHPUR</SectionLabel>
        <TextInput style={styles.input} value={area} onChangeText={setArea} placeholder="e.g. Sardarpura" />

        <SectionLabel>LOOKING FOR</SectionLabel>
        <View style={styles.wrap}>
          {intentOptions.map((o) => (
            <Chip key={o} label={o} selected={intent === o} onPress={() => setIntent(o)} />
          ))}
        </View>

        <SectionLabel>ABOUT YOU</SectionLabel>
        <TextInput
          style={[styles.input, styles.bioInput]}
          value={bio}
          onChangeText={handleBioChange}
          placeholder="Tell people a little about you…"
          multiline
        />
        <Text style={styles.helper}>
          Phone numbers, emails, and social handles are automatically blocked from your bio to keep everyone safe.
        </Text>

        {warning && (
          <View style={styles.warningBanner}>
            <Ionicons name="shield-checkmark" size={16} color={colors.primaryDark} />
            <Text style={styles.warningText}>{warning}</Text>
          </View>
        )}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: bottomPad }]}>
        <PrimaryButton title="Save changes" onPress={handleSave} />
      </View>
      </KeyboardSpace>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  avatarWrap: { alignItems: 'center', marginBottom: spacing.lg, position: 'relative' },
  avatar: { width: 96, height: 96, borderRadius: 48 },
  editAvatarBtn: {
    position: 'absolute', bottom: 0, right: '38%', width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.bg,
  },
  input: {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radii.lg, backgroundColor: colors.card,
    paddingHorizontal: spacing.lg, paddingVertical: 13, fontFamily: font.bodyMedium, fontSize: 15, color: colors.ink,
  },
  bioInput: { minHeight: 90, textAlignVertical: 'top', paddingTop: 13 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  helper: { fontFamily: font.body, fontSize: 12, color: colors.mutedLight, marginTop: spacing.sm, lineHeight: 16 },
  warningBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.primarySoft,
    borderRadius: radii.md, padding: spacing.sm, marginTop: spacing.md,
  },
  warningText: { flex: 1, fontFamily: font.bodyMedium, fontSize: 12.5, color: colors.primaryDark, lineHeight: 17 },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, paddingTop: spacing.sm },
});
