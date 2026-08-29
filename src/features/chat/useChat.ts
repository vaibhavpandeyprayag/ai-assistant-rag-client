import { useChatContext } from "./chatContext";

/** Thin consumer so components never reach into ChatContext directly. */
export function useChat() {
  return useChatContext();
}