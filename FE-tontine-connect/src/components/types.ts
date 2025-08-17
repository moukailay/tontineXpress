export interface GroupDTO {
    id: number
    name: string
    description: string
    created_at: string
}

export interface GroupJoinRequestDTO {
    requestId: number;
    applicantUsername: string;
    requestDate: string;
    groupName: string;
    status: string;
    currentMembers: number;
    maxMembers: number;
    contributionAmount: number;
    contributionFrequency: string;
}

export interface GroupSearchResult {
    groupId: number;
    name: string
    memberCount: number
    createdAt: string;
    isPrivate?: boolean;
    amountToContribute: number;
    cycleDuration: number;
    maxMembers: number;
    members: {
        userId: string;
        username: string;
    }[];
}

export interface ProcessResultDTO {
    success: boolean
    message: string
    data?: {
        requestId: string
        groupId: string
        processedAt: string
    }
    error?: {
        code: string
        details: string[]
    }
}

export interface User {
    id: number
    username: string
    role: 'user' | 'admin'
}

export interface GroupSearchResult {
    id: number;
    name: string;
    members: Array<{
        userId: string;
        username: string;
    }>;
    createdAt: string;
}

export interface User {
    id: number;
    username: string;
    role: 'user' | 'admin';
}

export interface OrderPassageDTO {
    userId: number;
    username: string;
    rank: number;
    scheduledPaymentDate: string; // format ISO
    paymentStatus: string;
}

export interface ReactionDTO {
    id: number;
    emoji: string;
    userId: number;
    username: string;
}

/**
 * Interface pour les notifications utilisateur
 */
export interface Notification {
    id?: number;
    title: string;
    content: string;
    timestamp: string;
    actionUrl?: string;
    read?: boolean;
}