import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Text,
  TouchableOpacity,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {ChatBubble} from '../components/ChatBubble';
import {ChatInput} from '../components/ChatInput';
import {StreamingIndicator} from '../components/StreamingIndicator';
import {useChat} from '../hooks/useChat';
import {COLORS, SPACING} from '../constants/theme';
import {Message} from '../types/Message';
import {MODEL_CONFIG} from '../constants/models';

export const ChatScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const {
    messages,
    isLoading,
    isModelLoading,
    modelProgress,
    error,
    sendMessage,
    loadModel,
  } = useChat();
  const flatListRef = useRef<FlatList>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    loadModel();
  }, [loadModel]);

  useEffect(() => {
    if (isLoading && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'assistant' && !lastMessage.content) {
        setIsStreaming(true);
      }
    } else if (!isLoading) {
      setIsStreaming(false);
    }
  }, [isLoading, messages]);

  const handleSend = async (content: string) => {
    setIsStreaming(true);
    await sendMessage(content);
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({animated: true});
    }, 100);
  };

  const renderMessage = ({item}: {item: Message}) => (
    <ChatBubble message={item} />
  );

  const renderLoading = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.userBubble} />
      <Text style={styles.loadingText}>
        {isModelLoading
          ? `Loading model... ${Math.round(modelProgress * 100)}%`
          : 'Starting...'}
      </Text>
      <Text style={styles.modelName}>{MODEL_CONFIG.name}</Text>
    </View>
  );

  const renderError = () => (
    <View style={styles.errorContainer}>
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={loadModel}>
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>LocalChat</Text>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => navigation.navigate('Settings')}>
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {error ? renderError() : isModelLoading ? (
        renderLoading()
      ) : (
        <>
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({animated: false})
            }
          />
          <StreamingIndicator isVisible={isStreaming && !isLoading} />
          <ChatInput onSend={handleSend} disabled={isLoading || isModelLoading} />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  settingsButton: {
    padding: SPACING.sm,
  },
  settingsIcon: {
    fontSize: 24,
  },
  listContent: {
    paddingVertical: SPACING.sm,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.text,
    fontSize: 16,
    marginTop: SPACING.md,
  },
  modelName: {
    color: '#888',
    fontSize: 14,
    marginTop: SPACING.xs,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 16,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.userBubble,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
  },
  retryText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
