import React, { useState, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme/theme';

export default function ImportFromDeviceScreen({ navigation }) {
  const [fileUrl, setFileUrl] = useState('');
  const [wsUrl, setWsUrl] = useState('');
  const [statusText, setStatusText] = useState('');
  const [progress, setProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const wsRef = useRef(null);

  const targetPath = useMemo(() => {
    try {
      if (!fileUrl) return null;
      const url = new URL(fileUrl);
      const name = url.pathname.split('/').filter(Boolean).pop() || 'video.mp4';
      return FileSystem.documentDirectory + name;
    } catch {
      return null;
    }
  }, [fileUrl]);

  const handleDownload = async () => {
    if (!fileUrl || !targetPath) {
      setStatusText('Enter a valid file URL');
      return;
    }
    setIsDownloading(true);
    setStatusText('Starting download...');
    setProgress(0);
    try {
      const resumable = FileSystem.createDownloadResumable(
        fileUrl,
        targetPath,
        {},
        (p) => {
          if (p.totalBytesExpectedToWrite > 0) {
            setProgress(p.totalBytesWritten / p.totalBytesExpectedToWrite);
          }
        }
      );
      const result = await resumable.downloadAsync();
      if (result && result.status === 200) {
        setStatusText(`Saved to: ${targetPath}`);
        navigation.navigate('VideoPlayer', { fileUri: targetPath, title: targetPath.split('/').pop() });
      } else {
        setStatusText(`Download finished with status ${result?.status ?? 'unknown'}`);
      }
    } catch (e) {
      setStatusText(`Error: ${e?.message || 'Download failed'}`);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleListen = () => {
    try {
      if (!wsUrl) {
        setStatusText('Enter ws:// host:port to listen');
        return;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setStatusText('Connecting to device...');
      const sock = new WebSocket(wsUrl);
      wsRef.current = sock;
      sock.onopen = () => setStatusText('Connected. Waiting for file notice...');
      sock.onerror = () => setStatusText('WebSocket error. Check URL/network');
      sock.onclose = () => setStatusText('Disconnected');
      sock.onmessage = async (evt) => {
        try {
          const data = JSON.parse(String(evt.data || '{}'));
          if (data && data.url) {
            setFileUrl(data.url);
            await handleDownload();
          } else {
            setStatusText('Received message without url');
          }
        } catch (err) {
          setStatusText('Invalid message');
        }
      };
    } catch {
      setStatusText('Failed to start listener');
    }
  };

  const pct = Math.round(progress * 100);

  return (
    <LinearGradient colors={theme.gradients.hero} style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.inner}>
        <Text style={styles.title}>Import from Device</Text>
        <Text style={styles.subtitle}>Enter the direct video URL (e.g., http://192.168.137.1:8000/sample.mp4)</Text>

        <View style={styles.card}>
          <Text style={styles.label}>File URL</Text>
          <TextInput
            style={styles.input}
            placeholder="http://<IP>:<port>/<file>.mp4"
            placeholderTextColor={theme.colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
            value={fileUrl}
            onChangeText={setFileUrl}
          />

          <TouchableOpacity style={styles.button} onPress={handleDownload} disabled={isDownloading}>
            <LinearGradient colors={theme.gradients.card} style={styles.buttonInner}>
              <Text style={styles.buttonText}>{isDownloading ? `Downloading ${pct}%` : 'Download'}</Text>
            </LinearGradient>
          </TouchableOpacity>

          {!!statusText && <Text style={styles.status}>{statusText}</Text>}
        </View>

        <View style={[styles.card, { marginTop: 12 }] }>
          <Text style={styles.label}>Auto receive (WebSocket)</Text>
          <TextInput
            style={styles.input}
            placeholder="ws://<PC_IP>:<port>"
            placeholderTextColor={theme.colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
            value={wsUrl}
            onChangeText={setWsUrl}
          />
          <TouchableOpacity style={styles.button} onPress={handleListen} disabled={isDownloading}>
            <LinearGradient colors={theme.gradients.card} style={styles.buttonInner}>
              <Text style={styles.buttonText}>Listen for file notice</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.brand,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.muted,
    textAlign: 'center',
    marginBottom: 16,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  label: {
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderRadius: 10,
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    color: theme.colors.text,
    marginBottom: 12,
  },
  button: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  buttonInner: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: theme.colors.text,
    fontWeight: '700',
    fontSize: 16,
  },
  status: {
    marginTop: 12,
    color: theme.colors.text,
  },
});


