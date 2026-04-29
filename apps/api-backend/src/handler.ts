import { prisma } from "db";
import { Gemini } from "./llms/Gemini";
import { OpenAi } from "./llms/OpenAi";
import { Claude } from "./llms/Claude";
import { LlmResponse } from "./llms/Base";

export async function handleChatCompletion({ status, apiKey, body }: { 
    status: any, 
    apiKey: string | undefined, 
    body: { model: string; messages: any[] } 
}) {
    const model = body.model;
    const [_companyName, providerModelName] = model.split("/");
    const apiKeyDb = await prisma.apiKey.findFirst({
        where: {
            apiKey,
            disabled: false,
            deleted: false,
        },
        select: {
            id: true,
            userId: true,
            user: {
                select: {
                    credits: true,
                },
            },
        },
    });

    if (!apiKeyDb) {
        return status(403, {
            message: "Invalid api key",
        });
    }

    if (apiKeyDb?.user.credits <= 0) {
        return status(403, {
            message: "Insufficient credits",
        });
    }

    const modelDb = await prisma.model.findFirst({
        where: {
            slug: model,
        },
    });

    if (!modelDb) {
        return status(403, {
            message: "This is an invalid model we dont support",
        });
    }

    const providers = await prisma.modelProviderMapping.findMany({
        where: {
            modelId: modelDb.id,
            provider: {
                isActive: true
            }
        },
        include: {
            provider: true,
        },
        orderBy: [
            { inputTokenCost: "asc" },
            { outputTokenCost: "asc" },
            { provider: { availabilityScore: "desc" } },
        ],
    });

    if (!providers.length) {
        return status(503, {
            message: "No active provider found for this model",
        });
    }

    let response: LlmResponse | null = null;
    let provider: (typeof providers)[number] | null = null;

    for (const mapping of providers) {
        try {
            if (mapping.provider.name === "Google API" || mapping.provider.name === "Google Vertex") {
                response = await Gemini.chat(providerModelName, body.messages);
            }

            if (mapping.provider.name === "OpenAI") {
                response = await OpenAi.chat(providerModelName, body.messages);
            }

            if (mapping.provider.name === "Claude API") {
                response = await Claude.chat(providerModelName, body.messages);
            }

            if (response) {
                provider = mapping;
                break;
            }
        } catch {
            continue;
        }
    }

    if (!response || !provider) {
        return status(503, {
            message: "No provider found for this model",
        });
    }

    const creditsUsed = Math.max(
        1,
        Math.ceil(
            (response.inputTokensConsumed * provider.inputTokenCost +
                response.outputTokensConsumed * provider.outputTokenCost) / 10,
        ),
    );

    const inputText = body.messages.map((message: any) => `${message.role}: ${message.content}`).join("\n");
    const outputText = response.completions.choices
        .map((choice) => choice.message.content)
        .join("\n");

    const updateResult = await prisma.$transaction(async (tx) => {
        const updatedUser = await tx.user.updateMany({
            where: {
                id: apiKeyDb.userId,
                credits: {
                    gte: creditsUsed,
                },
            },
            data: {
                credits: {
                    decrement: creditsUsed,
                },
            },
        });

        if (updatedUser.count !== 1) {
            throw new Error("INSUFFICIENT_CREDITS");
        }

        await tx.apiKey.update({
            where: {
                id: apiKeyDb.id,
            },
            data: {
                creditsConsumed: {
                    increment: creditsUsed,
                },
                lastUsed: new Date(),
            },
        });

        await tx.conversation.create({
            data: {
                userId: apiKeyDb.userId,
                apiKeyId: apiKeyDb.id,
                modelProviderMappingId: provider.id,
                input: inputText,
                output: outputText,
                inputTokenCount: response.inputTokensConsumed,
                outputTokenCount: response.outputTokensConsumed,
                creditsCharged: creditsUsed,
            },
        });

        await tx.creditTransaction.create({
            data: {
                userId: apiKeyDb.userId,
                apiKeyId: apiKeyDb.id,
                amount: -creditsUsed,
                type: "DEBIT",
                status: "completed",
                reference: `conversation:${provider.id}:${Date.now()}`,
            },
        });
    }).catch((error) => {
        if ((error as Error).message === "INSUFFICIENT_CREDITS") {
            return "INSUFFICIENT_CREDITS";
        }
        throw error;
    });

    if (updateResult === "INSUFFICIENT_CREDITS") {
        return status(403, {
            message: "Insufficient credits",
        });
    }

    return response;
}
