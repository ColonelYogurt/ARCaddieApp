import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme/theme';

const mockPosts = [
  {
    id: '1',
    user: 'GolfPro123',
    content: 'Just finished an amazing round at Pebble Beach! Shot my personal best today.',
    likes: 24,
    time: '2h ago',
  },
  {
    id: '2',
    user: 'SwingMaster',
    content: 'Tips for improving your putting: Keep your head still and follow through smoothly.',
    likes: 18,
    time: '4h ago',
  },
  {
    id: '3',
    user: 'CourseExplorer',
    content: 'Found this hidden gem of a course today. The views were incredible!',
    likes: 31,
    time: '6h ago',
  },
];

export default function CommunityScreen() {
  const renderPost = ({ item }) => (
    <View style={styles.postCard}>
      <LinearGradient colors={theme.gradients.card} style={styles.postGradient}>
        <View style={styles.postHeader}>
          <Text style={styles.username}>{item.user}</Text>
          <Text style={styles.time}>{item.time}</Text>
        </View>
        <Text style={styles.postContent}>{item.content}</Text>
        <View style={styles.postFooter}>
          <TouchableOpacity style={styles.likeButton}>
            <Text style={styles.likeText}>❤️ {item.likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.commentButton}>
            <Text style={styles.commentText}>💬 Comment</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );

  return (
    <LinearGradient colors={theme.gradients.hero} style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Community</Text>
          <Text style={styles.subtitle}>Connect with fellow golfers</Text>
        </View>

        <TouchableOpacity style={styles.createPostButton}>
          <LinearGradient colors={theme.gradients.primary} style={styles.buttonGradient}>
            <Text style={styles.buttonText}>Create Post</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.postsSection}>
          <Text style={styles.sectionTitle}>Recent Posts</Text>
          <FlatList
            data={mockPosts}
            renderItem={renderPost}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.brand,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.muted,
    textAlign: 'center',
  },
  createPostButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 24,
  },
  buttonGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  postsSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 16,
  },
  postCard: {
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  postGradient: {
    padding: 16,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  username: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.brand,
  },
  time: {
    fontSize: 12,
    color: theme.colors.muted,
  },
  postContent: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
    marginBottom: 12,
  },
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  commentButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentText: {
    fontSize: 14,
    color: theme.colors.text,
  },
});



