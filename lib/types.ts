export interface Message {
    role: 'user' | 'agent' | 'system';
    content: string;
    timestamp?: string;
    id?: string;
}

export interface Conversation {
    phone: string;
    lastMessage?: string;
    lastActive?: string;
}
