import { query, type Options, type SDKMessage } from "@anthropic-ai/claude-agent-sdk";

export interface ClaudeParams {
  prompt: string;
  options?: Options;
}

export interface ClaudeResult {
  result: string;
  sessionId: string;
  costUsd: number;
  usage?: { input_tokens: number; output_tokens: number };
  messages: SDKMessage[];
}

/**
 * Thin wrapper around the SDK's query() function.
 *
 * query() returns an async stream of messages. This helper drains the
 * stream, keeps every message, and returns the final "result" message
 * in a convenient shape: text, session ID, cost, and token usage.
 */
export async function claude({ prompt, options }: ClaudeParams): Promise<ClaudeResult> {
  const messages: SDKMessage[] = [];

  for await (const message of query({ prompt, options })) {
    messages.push(message);

    if (message.type === "result") {
      if (message.subtype !== "success") {
        throw new Error(`Agent run failed: ${message.subtype}`);
      }

      return {
        result: message.result,
        sessionId: message.session_id,
        costUsd: message.total_cost_usd,
        usage: message.usage,
        messages,
      };
    }
  }

  throw new Error("Agent finished without a result message");
}
