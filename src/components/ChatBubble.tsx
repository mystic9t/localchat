import React from 'react';
import {View, Text, StyleSheet, Pressable} from 'react-native';
import Markdown from 'react-native-markdown-display';
import {Message} from '../types/Message';
import {COLORS, SPACING} from '../constants/theme';

interface ChatBubbleProps {
  message: Message;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({message}) => {
  const isUser = message.role === 'user';

  const handleLongPress = () => {
    // Copy to clipboard functionality can be added later
  };

  return (
    <Pressable
      onLongPress={handleLongPress}
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.aiContainer,
      ]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
        {isUser ? (
          <Text style={styles.text}>{message.content}</Text>
        ) : (
          <Markdown style={markdownStyles}>{message.content}</Markdown>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  userContainer: {
    alignItems: 'flex-end',
  },
  aiContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 16,
  },
  userBubble: {
    backgroundColor: COLORS.userBubble,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: COLORS.aiBubble,
    borderBottomLeftRadius: 4,
  },
  text: {
    color: COLORS.text,
    fontSize: 16,
  },
});

const markdownStyles = StyleSheet.create({
  body: {
    color: COLORS.text,
    fontSize: 16,
  },
  strong: {
    fontWeight: 'bold',
    color: COLORS.text,
  },
  em: {
    fontStyle: 'italic',
    color: COLORS.text,
  },
  code_inline: {
    backgroundColor: '#3A3D3D',
    color: '#F5F5F5',
    fontFamily: 'monospace',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  code_block: {
    backgroundColor: '#3A3D3D',
    color: '#F5F5F5',
    fontFamily: 'monospace',
    padding: SPACING.sm,
    borderRadius: 8,
    marginVertical: SPACING.xs,
  },
  fence: {
    backgroundColor: '#3A3D3D',
    color: '#F5F5F5',
    fontFamily: 'monospace',
    padding: SPACING.sm,
    borderRadius: 8,
    marginVertical: SPACING.xs,
  },
  list_item: {
    color: COLORS.text,
  },
  bullet_list: {
    color: COLORS.text,
  },
  ordered_list: {
    color: COLORS.text,
  },
});
