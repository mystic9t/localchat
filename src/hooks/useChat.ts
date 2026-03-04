import {useState, useEffect, useCallback} from 'react';
import {Message} from '../types/Message';
import {LlamaService} from '../services/LlamaService';
import {StorageService} from '../services/StorageService';

interface UseChatReturn {
  messages: Message[];
  isLoading: boolean;
  isModelLoading: boolean;
  modelProgress: number;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  clearChat: () => Promise<void>;
  loadModel: () => Promise<boolean>;
}

export const useChat = (): UseChatReturn => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [systemPrompt, setSystemPrompt] = useState<string>('');

  useEffect(() => {
    const init = async () => {
      const storedMessages = await StorageService.getMessages();
      setMessages(storedMessages);
      const prompt = await StorageService.getSystemPrompt();
      setSystemPrompt(prompt);
    };
    init();
  }, []);

  const loadModel = useCallback(async (): Promise<boolean> => {
    setIsModelLoading(true);
    setModelProgress(0);
    try {
      const success = await LlamaService.loadModel((progress) => {
        setModelProgress(progress);
      });
      setIsModelLoading(false);
      return success;
    } catch (err) {
      setError('Failed to load model');
      setIsModelLoading(false);
      return false;
    }
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) return;

      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: content.trim(),
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, userMessage]);
      await StorageService.saveMessage(userMessage);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(true);
      setError(null);

      try {
        const prevMessages = messages
          .filter(m => m.role !== 'assistant' || m.content)
          .map(m => ({role: m.role, content: m.content}));

        await LlamaService.generate(
          systemPrompt,
          content,
          (token: string) => {
            setMessages(prev =>
              prev.map(m =>
                m.id === assistantMessage.id
                  ? {...m, content: m.content + token}
                  : m,
              ),
            );
          },
          prevMessages,
        );

        const finalMessage = {
          ...assistantMessage,
          content: messages.find(m => m.id === assistantMessage.id)?.content || '',
        };
        await StorageService.saveMessage(finalMessage);
      } catch (err) {
        setError('Failed to generate response');
        const errorMsg: Message = {
          id: assistantMessage.id,
          role: 'assistant',
          content: 'Sorry, an error occurred while generating the response.',
          timestamp: Date.now(),
        };
        setMessages(prev =>
          prev.map(m => (m.id === assistantMessage.id ? errorMsg : m)),
        );
      } finally {
        setIsLoading(false);
      }
    },
    [messages, systemPrompt],
  );

  const clearChat = useCallback(async () => {
    setMessages([]);
    await StorageService.clearMessages();
  }, []);

  return {
    messages,
    isLoading,
    isModelLoading,
    modelProgress,
    error,
    sendMessage,
    clearChat,
    loadModel,
  };
};
