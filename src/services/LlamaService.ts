import {initLlama, LlamaContext} from 'llama.rn';
import {MODEL_CONFIG} from '../constants/models';
import {Platform} from 'react-native';
import RNFS from 'react-native-fs';

let llamaContext: LlamaContext | null = null;
let isLoading = false;

const getModelPath = (): string => {
  if (Platform.OS === 'android') {
    const baseDir = RNFS?.DocumentDirectoryPath || '/data/user/0/com.localchat/files';
    return `${baseDir}/models/${MODEL_CONFIG.name}`;
  }
  return MODEL_CONFIG.name;
};

export const LlamaService = {
  isReady(): boolean {
    return llamaContext !== null;
  },

  async loadModel(
    onProgress?: (progress: number) => void,
  ): Promise<boolean> {
    if (llamaContext !== null) {
      return true;
    }

    if (isLoading) {
      return false;
    }

    try {
      isLoading = true;
      
      const modelPath = getModelPath();
      
      llamaContext = await initLlama(
        {
          model: modelPath,
          n_ctx: MODEL_CONFIG.contextLength,
          n_threads: 4,
          n_gpu_layers: 0,
        },
        (progress: number) => {
          onProgress?.(progress);
        },
      );

      isLoading = false;
      return true;
    } catch (error) {
      console.error('Error loading model:', error);
      isLoading = false;
      return false;
    }
  },

  async generate(
    systemPrompt: string,
    userMessage: string,
    onToken: (token: string) => void,
    messages: Array<{role: string; content: string}>,
  ): Promise<void> {
    if (!llamaContext) {
      throw new Error('Model not loaded');
    }

    const allMessages = [
      {role: 'system', content: systemPrompt},
      ...messages.map(m => ({role: m.role, content: m.content})),
      {role: 'user', content: userMessage},
    ];

    try {
      await llamaContext.completion(
        {
          messages: allMessages,
          temperature: MODEL_CONFIG.temperature,
          top_p: MODEL_CONFIG.topP,
          n_predict: MODEL_CONFIG.maxTokens,
        },
        (data) => {
          if (data.content) {
            onToken(data.content);
          }
        },
      );
    } catch (error) {
      console.error('Error during generation:', error);
      throw error;
    }
  },

  async unload(): Promise<void> {
    if (llamaContext) {
      await llamaContext.release();
      llamaContext = null;
    }
  },
};
