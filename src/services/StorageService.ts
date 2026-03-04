import AsyncStorage from '@react-native-async-storage/async-storage';
import {Message} from '../types/Message';
import {MODEL_CONFIG} from '../constants/models';

const MESSAGES_KEY = 'chat_messages';
const SYSTEM_PROMPT_KEY = 'systemPrompt';
const MAX_MESSAGES = 50;

export const StorageService = {
  async getMessages(): Promise<Message[]> {
    try {
      const data = await AsyncStorage.getItem(MESSAGES_KEY);
      if (data) {
        const messages: Message[] = JSON.parse(data);
        return messages.slice(-MAX_MESSAGES);
      }
      return [];
    } catch (error) {
      console.error('Error loading messages:', error);
      return [];
    }
  },

  async saveMessage(message: Message): Promise<void> {
    try {
      const messages = await this.getMessages();
      messages.push(message);
      const trimmed = messages.slice(-MAX_MESSAGES);
      await AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify(trimmed));
    } catch (error) {
      console.error('Error saving message:', error);
    }
  },

  async clearMessages(): Promise<void> {
    try {
      await AsyncStorage.removeItem(MESSAGES_KEY);
    } catch (error) {
      console.error('Error clearing messages:', error);
    }
  },

  async getSystemPrompt(): Promise<string> {
    try {
      const prompt = await AsyncStorage.getItem(SYSTEM_PROMPT_KEY);
      return prompt || MODEL_CONFIG.defaultSystemPrompt;
    } catch (error) {
      console.error('Error loading system prompt:', error);
      return MODEL_CONFIG.defaultSystemPrompt;
    }
  },

  async setSystemPrompt(prompt: string): Promise<void> {
    try {
      await AsyncStorage.setItem(SYSTEM_PROMPT_KEY, prompt);
    } catch (error) {
      console.error('Error saving system prompt:', error);
    }
  },
};
