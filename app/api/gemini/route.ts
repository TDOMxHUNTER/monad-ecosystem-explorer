import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { prompt, query } = body;

        if (!prompt && !query) {
            return NextResponse.json({ error: 'Prompt or Query is required' }, { status: 400 });
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error("API Key missing");
            return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
        }

        let finalPrompt = prompt;

        if (query) {
            try {
                const filePath = path.join(process.cwd(), 'public', 'data.json');

                if (!fs.existsSync(filePath)) {
                    console.error("data.json not found at:", filePath);
                    return NextResponse.json({ error: 'Database file not found' }, { status: 500 });
                }

                const fileContent = fs.readFileSync(filePath, 'utf8');
                const dataPoints = JSON.parse(fileContent);

                const projectContext = dataPoints.map((p: any) =>
                    `ID: ${p.name} | Type: ${p.type} | Tags: ${p.tags.join(', ')} | Desc: ${(p.description || '').substring(0, 120)}`
                ).join('\n');

                finalPrompt = `ROLE: You are Hunter, an elite AI analyst for the Monad crypto ecosystem.
OBJECTIVE: Scan the provided database and identify ALL projects that match the user's search intent, employing deep semantic analysis.

USER QUERY: "${query}"

DATABASE:
${projectContext}

INSTRUCTIONS:
1. Analyze the User Query for keywords, concepts, and intent (e.g., "betting" implies "gambling", "prediction markets", "casino", "sports").
2. Scan the Database for matches. Look for direct keyword matches AND conceptual matches in Tags and Descriptions.
3. Be thorough. If the user asks for "games", find everything related to "gaming", "gamefi", "play-to-earn", etc.
4. Return a strictly valid JSON array of strings containing ONLY the exact "ID" (Name) of the matching projects.
5. If no matches are found, return [].

OUTPUT FORMAT:
["Project Name 1", "Project Name 2"]`;

            } catch (fileError) {
                console.error("Error reading data.json:", fileError);
                return NextResponse.json({ error: 'Failed to load data for search' }, { status: 500 });
            }
        }

        const callModel = async (model: string) => {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: finalPrompt }] }]
                    }),
                }
            );
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(`${model} error: ${response.status} - ${JSON.stringify(errorData)}`);
            }
            return response.json();
        };

        try {
            const data = await callModel('gemini-2.0-flash');
            return NextResponse.json(data);
        } catch (err) {
            console.warn("Gemini 2.0 failed, trying Flash Latest:", err);
            try {
                const data = await callModel('gemini-flash-latest');
                return NextResponse.json(data);
            } catch (fallbackErr) {
                console.error("Both models failed:", fallbackErr);
                throw fallbackErr;
            }
        }

    } catch (error) {
        console.error('Gemini API Final Error:', error);
        return NextResponse.json(
            { error: 'Failed to process request', details: String(error) },
            { status: 500 }
        );
    }
}
