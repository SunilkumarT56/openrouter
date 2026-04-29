import { prisma } from "db"

const API_KEY_LENGTH = 20;
const ALPHABET_SET = "zxcvbnmasdfghjklqwertyuiopZXCVBNMASDFGHJKLQWERTYUIOP1234567890";

export abstract class ApiKeyService {

    static createRandomApiKey() {
        let suffixKey = "";
        for (let i = 0; i < API_KEY_LENGTH; i++) {
            suffixKey += ALPHABET_SET[Math.floor(Math.random() * ALPHABET_SET.length)]
        }
        return `sk-or-v1-${suffixKey}`
    }

    static async createApiKey(name: string, userId: number, monthlyLimit?: number | null, expiresAt?: string | null): Promise<{
        id: string,
        apiKey: string
    }> {

        const apiKey = ApiKeyService.createRandomApiKey();
        const keyPreview = `${apiKey.slice(0, 12)}...${apiKey.slice(-4)}`;
        const apiKeyDb = await prisma.apiKey.create({
            data: {
                name, 
                apiKey,
                userId,
                keyPreview,
                monthlyLimit,
                expiresAt: expiresAt ? new Date(expiresAt) : null
            }
        })

        return {
            id: apiKeyDb.id.toString(),
            apiKey
        }
    }

    static async getApiKeys(userId: number) {
        const apiKeys = await prisma.apiKey.findMany({
            where: {
                userId: userId,
                deleted: false
            }
        })

        return apiKeys.map(apiKey => ({
            id: apiKey.id.toString(),
            apiKey: apiKey.apiKey,
            name: apiKey.name,
            creditsConsumed: apiKey.creditsConsumed,
            usageAmount: apiKey.usageAmount,
            keyPreview: apiKey.keyPreview,
            lastUsed: apiKey.lastUsed,
            disabled: apiKey.disabled,
            createdAt: apiKey.createdAt.toISOString()
        }))
    }

    static async updateApiKeyDisabled(apiKeyId: number, userId: number, disabled: boolean) {
        await prisma.apiKey.update({
            where: {
                id: apiKeyId,
                userId
            },
            data: {
                disabled
            }
        })
    }

    static async delete(id: number, userId: number) {
        await prisma.apiKey.update({
            where: {
                id,
                userId
            },
            data: {
                deleted: true
            }
        })
    }
}