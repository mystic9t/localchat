import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StorageService} from '../services/StorageService';
import {useChat} from '../hooks/useChat';
import {COLORS, SPACING} from '../constants/theme';
import {MODEL_CONFIG} from '../constants/models';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation();
  const [systemPrompt, setSystemPrompt] = useState(MODEL_CONFIG.defaultSystemPrompt);
  const {clearChat} = useChat();

  useEffect(() => {
    const loadPrompt = async () => {
      const prompt = await StorageService.getSystemPrompt();
      setSystemPrompt(prompt);
    };
    loadPrompt();
  }, []);

  const handleSavePrompt = async () => {
    await StorageService.setSystemPrompt(systemPrompt);
    Alert.alert('Saved', 'System prompt updated successfully');
  };

  const handleClearChat = () => {
    Alert.alert(
      'Clear Chat History',
      'Are you sure you want to clear all chat history? This action cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await clearChat();
            Alert.alert('Cleared', 'Chat history has been cleared');
          },
        },
      ],
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.label}>System Prompt</Text>
        <TextInput
          style={styles.textInput}
          value={systemPrompt}
          onChangeText={setSystemPrompt}
          multiline
          numberOfLines={4}
          placeholder="Enter system prompt..."
          placeholderTextColor="#888"
        />
        <TouchableOpacity style={styles.saveButton} onPress={handleSavePrompt}>
          <Text style={styles.saveButtonText}>Save Prompt</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dangerButton}
          onPress={handleClearChat}>
          <Text style={styles.dangerButtonText}>Clear Chat History</Text>
        </TouchableOpacity>

        <View style={styles.infoSection}>
          <Text style={styles.infoLabel}>Model</Text>
          <Text style={styles.infoValue}>{MODEL_CONFIG.name}</Text>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoLabel}>Version</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  backButton: {
    color: COLORS.userBubble,
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  placeholder: {
    width: 50,
  },
  content: {
    flex: 1,
    padding: SPACING.md,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  textInput: {
    backgroundColor: COLORS.aiBubble,
    borderRadius: 8,
    padding: SPACING.md,
    color: COLORS.text,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
  },
  saveButton: {
    backgroundColor: COLORS.userBubble,
    padding: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  saveButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  dangerButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.error,
    padding: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  dangerButtonText: {
    color: COLORS.error,
    fontSize: 16,
  },
  infoSection: {
    marginTop: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  infoLabel: {
    fontSize: 14,
    color: '#888',
  },
  infoValue: {
    fontSize: 16,
    color: COLORS.text,
    marginTop: SPACING.xs,
  },
});
