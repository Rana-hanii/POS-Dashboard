import type {
  OpsIntent,
  OpsMessageRole,
  OpsResponseBlock,
} from '../models/ai-ops-chat.model';
import type { AiOpsContextSnapshot } from '../models/ai-ops-chat.model';

export interface OpsChatMessageDto {
  readonly id: string;
  readonly role: OpsMessageRole;
  readonly content: string;
  readonly createdAt: string;
  readonly blocks?: readonly OpsResponseBlock[];
  readonly followUps?: readonly string[];
}

export interface OpsConversationDto {
  readonly id: string;
  readonly title: string;
  readonly messages: readonly OpsChatMessageDto[];
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly pinned: boolean;
}

export interface OpsSuggestedPromptDto {
  readonly id: string;
  readonly label: string;
  readonly prompt: string;
  readonly intent: OpsIntent;
  readonly category: string;
}

export interface OpsChatRequestDto {
  readonly conversationId: string | null;
  readonly message: string;
  readonly intentHint?: OpsIntent;
  readonly memory: readonly { readonly role: OpsMessageRole; readonly content: string }[];
  readonly context: AiOpsContextSnapshot;
}

export interface OpsChatResponseDto {
  readonly conversationId: string;
  readonly messageId: string;
  readonly intent: OpsIntent;
  readonly thinkingSteps: readonly string[];
  readonly markdown: string;
  readonly blocks: readonly OpsResponseBlock[];
  readonly followUps: readonly string[];
  readonly titleSuggestion?: string;
}

export interface OpsHistoryResponseDto {
  readonly conversations: readonly OpsConversationDto[];
}

export interface OpsPromptsResponseDto {
  readonly prompts: readonly OpsSuggestedPromptDto[];
}
