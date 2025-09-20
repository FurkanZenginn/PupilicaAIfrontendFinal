import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Pressable, 
  TextInput, 
  FlatList, 
  Modal,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
  Alert
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS, SHADOWS } from '@/constants/design-system';
import { aiService } from '@/services/api';
import { AiChatRequest } from '@/services/api/types/api-types';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

interface AIChatModalProps {
  visible: boolean;
  onClose: () => void;
  caseId: string;
  selectedSymptoms: string[];
  medicalReport: any; // MedicalReport type
}

export const AIChatModal: React.FC<AIChatModalProps> = ({ 
  visible, 
  onClose, 
  caseId,
  selectedSymptoms,
  medicalReport
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);

  // Initial suggestions
  useEffect(() => {
    if (visible) {
      setSuggestions([
        "Hastanın semptomları hakkında ne düşünüyorsun?",
        "Daha fazla semptom istemem gerekir mi?",
        "Tanı koyabilir miyiz?",
        "Tedavi önerilerin neler?"
      ]);
      
      // Welcome message
      setMessages([{
        id: 'welcome',
        text: `Merhaba! Ben AI Doktor. Bu vaka hakkında size yardımcı olabilirim.

Hastanın yaşı: ${medicalReport.patient.age}
Cinsiyet: ${medicalReport.patient.gender}

Semptomları inceledim, size nasıl yardımcı olabilirim?`,
        sender: 'ai',
        timestamp: new Date()
      }]);
      
      // Fade in animation
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.ease,
        useNativeDriver: true
      }).start();
    }
  }, [visible]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    // Add user message
    const userMessage: Message = {
      id: `user_${Date.now()}`,
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      // Önce Gemini API ile deneyelim
      const chatRequest: AiChatRequest = {
        prompt: `Medical case analysis request:
Case ID: ${caseId}
Patient symptoms: ${selectedSymptoms.join(', ')}
User question: ${inputText}
Please provide a helpful medical analysis.`,
        model: 'gemini-1.5-flash',
        temperature: 0.7,
        maxTokens: 1000
      };

      const aiResponse = await aiService.chatWithAI(chatRequest);

      const aiMessage: Message = {
        id: `ai_${Date.now()}`,
        text: aiResponse.response || "Anlayamadım, başka bir şekilde ifade eder misiniz?",
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('AI chat error:', error);
      
      // Fallback to mock response if AI fails
      const mockResponses = [
        "Bu semptomlar ilginç. Daha fazla bilgi almak için hastanın tıbbi geçmişini incelememiz gerekebilir.",
        "Tanı koymak için birkaç test öneriyorum: kan testi, idrar tahlili ve röntgen.",
        "Bu semptomlar birkaç farklı tanı ile örtüşüyor. Diferansiyel tanılar arasında influenza, zatürre ve bronşit olabilir.",
        "Hastanın mevcut ilaçlarını gözden geçirmemiz önemli. Olası ilaç etkileşimlerini kontrol etmeliyiz.",
        "Tedavi önerisi olarak istirahat, bol sıvı tüketimi ve semptomatik tedavi önerebilirim. Gerekirse antibiyotik değerlendirmesi yapılır."
      ];
      
      const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      
      const aiMessage: Message = {
        id: `ai_${Date.now()}`,
        text: randomResponse,
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionPress = (suggestion: string) => {
    setInputText(suggestion);
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[
      styles.messageContainer,
      item.sender === 'user' ? styles.userMessageContainer : styles.aiMessageContainer
    ]}>
      {item.sender === 'ai' && (
        <View style={styles.avatar}>
          <MaterialCommunityIcons name="robot" size={20} color={COLORS.cardBackground} />
        </View>
      )}
      
      <View style={[
        styles.messageBubble,
        item.sender === 'user' ? styles.userBubble : styles.aiBubble
      ]}>
        <Text style={[
          styles.messageText,
          item.sender === 'user' ? styles.userText : styles.aiText
        ]}>
          {item.text}
        </Text>
        <Text style={styles.timestamp}>
          {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
      
      {item.sender === 'user' && (
        <View style={styles.avatar}>
          <MaterialCommunityIcons name="account" size={20} color={COLORS.cardBackground} />
        </View>
      )}
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <MaterialCommunityIcons name="close" size={24} color={COLORS.text} />
          </Pressable>
          <View style={styles.headerContent}>
            <MaterialCommunityIcons name="robot" size={24} color={COLORS.primary} />
            <Text style={styles.headerTitle}>AI Doktor</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        {/* Messages */}
        <Animated.View style={[styles.messagesContainer, { opacity: fadeAnim }]}>
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
          />
        </Animated.View>

        {/* Suggestions */}
        {suggestions.length > 0 && messages.length <= 1 && (
          <View style={styles.suggestionsContainer}>
            <Text style={styles.suggestionsTitle}>Hızlı Sorular:</Text>
            <View style={styles.suggestionsList}>
              {suggestions.map((suggestion, index) => (
                <Pressable
                  key={index}
                  style={styles.suggestionButton}
                  onPress={() => handleSuggestionPress(suggestion)}
                >
                  <Text style={styles.suggestionText}>{suggestion}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="AI Doktor'a soru sorun..."
            multiline
            numberOfLines={1}
            maxLength={500}
            editable={!isLoading}
          />
          <Pressable 
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            {isLoading ? (
              <MaterialCommunityIcons name="loading" size={20} color={COLORS.cardBackground} />
            ) : (
              <MaterialCommunityIcons name="send" size={20} color={COLORS.cardBackground} />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...SHADOWS.small,
  },
  closeButton: {
    padding: SPACING.sm,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.text,
  },
  headerSpacer: {
    width: 40, // Same width as close button for centering
  },
  messagesContainer: {
    flex: 1,
  },
  messagesList: {
    padding: SPACING.lg,
    paddingBottom: 0,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  aiMessageContainer: {
    justifyContent: 'flex-start',
    alignSelf: 'flex-start',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.large,
  },
  userBubble: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: COLORS.cardBackground,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  messageText: {
    fontSize: TYPOGRAPHY.fontSizes.md,
    lineHeight: 20,
  },
  userText: {
    color: COLORS.cardBackground,
  },
  aiText: {
    color: COLORS.text,
  },
  timestamp: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
    textAlign: 'right',
  },
  suggestionsContainer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.cardBackground,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  suggestionsTitle: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  suggestionsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  suggestionButton: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.medium,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
  },
  suggestionText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: SPACING.lg,
    backgroundColor: COLORS.cardBackground,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.sm,
  },
  textInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.medium,
    padding: SPACING.md,
    fontSize: TYPOGRAPHY.fontSizes.md,
    color: COLORS.text,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sendButton: {
    backgroundColor: COLORS.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.textMuted,
  },
});