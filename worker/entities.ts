/**
 * Application entities for HavenFind and original demo entities.
 */
import { IndexedEntity } from "./core-utils";
import type { User, Chat, ChatMessage, Property } from "@shared/types";
import { MOCK_CHAT_MESSAGES, MOCK_CHATS, MOCK_USERS, MOCK_PROPERTIES } from "@shared/mock-data";
// --- HavenFind Entities ---
// PROPERTY ENTITY: one DO instance per property
export class PropertyEntity extends IndexedEntity<Property> {
  static readonly entityName = "property";
  static readonly indexName = "properties";
  static readonly initialState: Property = {
    id: "",
    title: "",
    neighborhood: "Zilker",
    rent: 0,
    type: "House",
    bedrooms: 0,
    bathrooms: 0,
    sqft: 0,
    images: [],
    lat: 0,
    lng: 0,
    parking: false,
    inUnitWasher: false,
    ac: false,
    stainless: false,
    description: "",
    commuteTime: 0,
    walkable: false,
  };
  static seedData = MOCK_PROPERTIES;
}
// USER ENTITY: updated for favorites
export class UserEntity extends IndexedEntity<User> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: User = { id: "", name: "", favorites: [] };
  static seedData = MOCK_USERS;
  async addFavorite(propertyId: string): Promise<void> {
    await this.mutate(s => ({
      ...s,
      favorites: [...new Set([...(s.favorites || []), propertyId])]
    }));
  }
  async removeFavorite(propertyId: string): Promise<void> {
    await this.mutate(s => ({
      ...s,
      favorites: (s.favorites || []).filter(id => id !== propertyId)
    }));
  }
}
// --- Original Demo Entities ---
// CHAT BOARD ENTITY: one DO instance per chat board, stores its own messages
export type ChatBoardState = Chat & { messages: ChatMessage[] };
const SEED_CHAT_BOARDS: ChatBoardState[] = MOCK_CHATS.map(c => ({
  ...c,
  messages: MOCK_CHAT_MESSAGES.filter(m => m.chatId === c.id),
}));
export class ChatBoardEntity extends IndexedEntity<ChatBoardState> {
  static readonly entityName = "chat";
  static readonly indexName = "chats";
  static readonly initialState: ChatBoardState = { id: "", title: "", messages: [] };
  static seedData = SEED_CHAT_BOARDS;
  async listMessages(): Promise<ChatMessage[]> {
    const { messages } = await this.getState();
    return messages;
  }
  async sendMessage(userId: string, text: string): Promise<ChatMessage> {
    const msg: ChatMessage = { id: crypto.randomUUID(), chatId: this.id, userId, text, ts: Date.now() };
    await this.mutate(s => ({ ...s, messages: [...s.messages, msg] }));
    return msg;
  }
}