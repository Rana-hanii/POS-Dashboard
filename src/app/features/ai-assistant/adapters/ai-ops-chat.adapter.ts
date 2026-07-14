import type {
  OpsChatResponseDto,
  OpsConversationDto,
  OpsSuggestedPromptDto,
} from '../dto/ai-ops-chat.dto';
import type {
  OpsChatResponse,
  OpsConversation,
  OpsSuggestedPrompt,
} from '../models/ai-ops-chat.model';

export function adaptChatResponse(dto: OpsChatResponseDto): OpsChatResponse {
  return {
    conversationId: dto.conversationId,
    messageId: dto.messageId,
    intent: dto.intent,
    thinkingSteps: dto.thinkingSteps ?? [],
    markdown: dto.markdown,
    blocks: dto.blocks ?? [],
    followUps: dto.followUps ?? [],
    titleSuggestion: dto.titleSuggestion,
  };
}

export function adaptConversation(dto: OpsConversationDto): OpsConversation {
  return {
    id: dto.id,
    title: dto.title,
    messages: dto.messages.map(m => ({
      id: m.id,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt,
      blocks: m.blocks ?? [],
      followUps: m.followUps,
    })),
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    pinned: dto.pinned,
  };
}

export function adaptPrompt(dto: OpsSuggestedPromptDto): OpsSuggestedPrompt {
  return {
    id: dto.id,
    label: dto.label,
    prompt: dto.prompt,
    intent: dto.intent,
    category: dto.category,
  };
}
