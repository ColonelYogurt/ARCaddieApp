import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme/theme';

export default function VideoPlayerScreen({ route, navigation }) {
  const { fileUri, title } = route.params || {};
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);

  const togglePlay = async () => {
    if (!videoRef.current) return;
    const status = await videoRef.current.getStatusAsync();
    if (status.isLoaded) {
      if (status.isPlaying) {
        await videoRef.current.pauseAsync();
        setIsPlaying(false);
      } else {
        await videoRef.current.playAsync();
        setIsPlaying(true);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={theme.gradients.hero} style={styles.inner}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.title} numberOfLines={1}>{title || 'Video'}</Text>
        </View>

        <View style={styles.playerWrap}>
          <Video
            ref={videoRef}
            source={{ uri: fileUri }}
            style={styles.video}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay
            useNativeControls
            onError={(e) => console.warn('Video error', e)}
          />
        </View>

        <View style={styles.controls}>
          <TouchableOpacity style={styles.ctrlBtn} onPress={togglePlay}>
            <LinearGradient colors={theme.gradients.card} style={styles.ctrlBtnInner}>
              <MaterialCommunityIcons name={isPlaying ? 'pause' : 'play'} size={22} color={theme.colors.text} />
              <Text style={styles.ctrlText}>{isPlaying ? 'Pause' : 'Play'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  inner: { flex: 1, padding: 12 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  backBtn: { marginRight: 8 },
  title: { flex: 1, fontSize: 18, fontWeight: '700', color: theme.colors.text },
  playerWrap: { flex: 1, borderRadius: 12, overflow: 'hidden', backgroundColor: '#000' },
  video: { width: '100%', height: '100%' },
  controls: { paddingVertical: 12 },
  ctrlBtn: { borderRadius: 12, overflow: 'hidden' },
  ctrlBtnInner: { paddingVertical: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  ctrlText: { marginLeft: 8, color: theme.colors.text, fontWeight: '700' },
});


