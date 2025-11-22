// Gemini AI helper functions
// Based on javascript_gemini blueprint

import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable is required");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function explainNotes(text: string) {
  const prompt = `You are a helpful tutor. Explain the following study notes in clear, simple terms. Break down complex concepts and provide context where helpful.

Notes:
${text}

Provide your explanation in a clear, structured format.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash-exp",
    contents: prompt,
  });

  const explanation = response.text || "Unable to generate explanation.";
  console.log("✅ Explain response:", { explanation: explanation.substring(0, 100) });
  
  // Extract key points (simple heuristic)
  const keyPoints = explanation
    .split("\n")
    .filter((line) => line.trim().match(/^[-*•]/) || line.trim().match(/^\d+\./))
    .map((line) => line.replace(/^[-*•]\s*|\d+\.\s*/,"").trim())
    .filter((line) => line.length > 10)
    .slice(0, 5);

  const result = {
    explanation,
    keyPoints,
  };
  console.log("✅ Explain result to send:", result);
  return result;
}

export async function summarizeNotes(text: string) {
  const prompt = `Summarize the following study notes concisely. Extract the main ideas and key takeaways.

Notes:
${text}

Provide a clear summary and list the main ideas.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash-exp",
    contents: prompt,
  });

  const fullText = response.text || "Unable to generate summary.";
  console.log("✅ Summarize response:", { fullText: fullText.substring(0, 100) });
  
  // Split into summary and main ideas
  const lines = fullText.split("\n").filter((l) => l.trim());
  const summary = lines.slice(0, 2).join(" ");
  
  const mainIdeas = lines
    .filter((line) => line.trim().match(/^[-*•]/) || line.trim().match(/^\d+\./))
    .map((line) => line.replace(/^[-*•]\s*|\d+\.\s*/, "").trim())
    .filter((line) => line.length > 10)
    .slice(0, 5);

  const result = {
    summary,
    mainIdeas: mainIdeas.length > 0 ? mainIdeas : [fullText],
  };
  console.log("✅ Summarize result to send:", result);
  return result;
}

export async function generateQuiz(text: string) {
  const systemPrompt = `You are a quiz generator. Based on the study notes provided, create 3-5 multiple choice questions to test understanding. 

Return your response as valid JSON with this structure:
{
  "topic": "brief topic name",
  "questions": [
    {
      "question": "the question text",
      "options": ["option1", "option2", "option3", "option4"],
      "correctAnswer": 0,
      "explanation": "why this answer is correct"
    }
  ]
}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash-exp",
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          topic: { type: "string" },
          questions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                question: { type: "string" },
                options: {
                  type: "array",
                  items: { type: "string" },
                },
                correctAnswer: { type: "number" },
                explanation: { type: "string" },
              },
              required: ["question", "options", "correctAnswer"],
            },
          },
        },
        required: ["topic", "questions"],
      },
    },
    contents: `Generate a quiz for these notes:\n\n${text}`,
  });

  const rawJson = response.text;
  console.log("✅ Quiz response raw:", rawJson ? rawJson.substring(0, 100) : "empty");
  if (rawJson) {
    const parsed = JSON.parse(rawJson);
    console.log("✅ Quiz result to send:", parsed);
    return parsed;
  }

  throw new Error("Failed to generate quiz");
}

export async function generateTutorQuestions(text: string) {
  const prompt = `You are a Socratic tutor. Based on these study notes, ask the student 2-3 thought-provoking questions that will help them think deeper about the material. Don't give answers - guide them to discover insights themselves.

Notes:
${text}

Provide questions that encourage critical thinking and deeper understanding.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash-exp",
    contents: prompt,
  });

  const fullText = response.text || "Unable to generate questions.";
  
  const followUpQuestions = fullText
    .split("\n")
    .filter((line) => line.includes("?"))
    .map((line) => line.replace(/^[-*•]\s*|\d+\.\s*/, "").trim())
    .filter((q) => q.length > 10)
    .slice(0, 3);

  return {
    message: "Let's explore these questions to deepen your understanding:",
    followUpQuestions,
  };
}

export async function extractTextFromImage(imageUrl: string) {
  try {
    // Fetch image from URL
    const imageResponse = await fetch(imageUrl);
    const imageBuffer = await imageResponse.arrayBuffer();
    const imageBase64 = Buffer.from(imageBuffer).toString("base64");

    const contents = [
      {
        inlineData: {
          data: imageBase64,
          mimeType: "image/jpeg",
        },
      },
      "Extract all text from this image. Provide the text exactly as it appears, maintaining structure and formatting where possible.",
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      contents: contents,
    });

    return {
      text: response.text || "No text found in image",
    };
  } catch (error) {
    console.error("OCR error:", error);
    throw new Error("Failed to extract text from image");
  }
}

export async function processCustomRequest(text: string, request: string) {
  const prompt = `You are a helpful AI assistant that can edit and improve study notes. The user has requested the following:

User Request: ${request}

Here are the current notes:
${text}

Please provide:
1. A brief response explaining what you did or found
2. The edited/improved version of the notes (if applicable)

Format your response as JSON with this structure:
{
  "message": "Brief explanation of what was done",
  "editedContent": "The improved/edited notes (or original if no edits needed)",
  "suggestion": "Any additional suggestion or observation"
}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash-exp",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          message: { type: "string" },
          editedContent: { type: "string" },
          suggestion: { type: "string" },
        },
        required: ["message", "editedContent"],
      },
    },
    contents: prompt,
  });

  const rawJson = response.text;
  console.log("✅ Custom request response:", rawJson ? rawJson.substring(0, 100) : "empty");
  
  if (rawJson) {
    const parsed = JSON.parse(rawJson);
    console.log("✅ Custom request result to send:", parsed);
    return parsed;
  }

  throw new Error("Failed to process custom request");
}

export async function chat(message: string) {
  const prompt = `You are a helpful AI tutor. Answer the student's question clearly and concisely. If they ask about study topics, explain them well. Be encouraging and supportive.

Student's question: ${message}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash-exp",
    contents: prompt,
  });

  return {
    response: response.text || "Unable to generate response. Please try again.",
  };
}

export async function homeworkHelp(message: string) {
  const prompt = `You are an expert homework helper. Help the student solve or understand their homework problems. 
Break down the solution step by step, explain the concepts involved, and guide them toward the answer without simply giving them the answer.
Be patient, encouraging, and educational.

Student's homework question: ${message}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash-exp",
    contents: prompt,
  });

  return {
    response: response.text || "Unable to generate response. Please try again.",
  };
}

export async function tutorHelp(message: string) {
  const prompt = `You are an experienced tutor. The student is asking for help learning or understanding something new.
Explain concepts clearly, provide examples, and ask follow-up questions to gauge understanding.
Adapt your explanation to their level and be encouraging throughout.

Student's learning question: ${message}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash-exp",
    contents: prompt,
  });

  return {
    response: response.text || "Unable to generate response. Please try again.",
  };
}

export async function essayHelp(message: string) {
  const prompt = `You are an experienced writing coach and essay evaluator. 
Help the student improve their writing by providing constructive feedback, suggestions for clarity, structure, and grammar.
Be supportive while helping them understand how to write better essays.
If they share an essay, provide specific feedback on thesis, organization, arguments, and writing quality.
If they ask for help writing, guide them through the process.

Student's writing request: ${message}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash-exp",
    contents: prompt,
  });

  return {
    response: response.text || "Unable to generate response. Please try again.",
  };
}

export async function gradeQuizAttempt(
  questions: any[],
  userAnswers: number[],
  topic: string
) {
  const correctCount = questions.reduce((count, q, idx) => {
    return count + (userAnswers[idx] === q.correctAnswer ? 1 : 0);
  }, 0);

  const score = Math.round((correctCount / questions.length) * 100);

  // Build feedback about which questions were wrong
  const wrongQuestions = questions
    .map((q, idx) => ({
      question: q.question,
      userAnswer: q.options[userAnswers[idx]],
      correctAnswer: q.options[q.correctAnswer],
      explanation: q.explanation,
      isWrong: userAnswers[idx] !== q.correctAnswer,
    }))
    .filter((q) => q.isWrong);

  let feedback = `You scored ${correctCount}/${questions.length} (${score}%). `;

  if (wrongQuestions.length > 0) {
    const prompt = `A student is studying "${topic}" and got some quiz questions wrong. Provide helpful feedback explaining what they got wrong and why, using the correct answers provided.

Here are the questions they got wrong:
${wrongQuestions
  .map(
    (q) => `
Question: ${q.question}
They answered: ${q.userAnswer}
Correct answer: ${q.correctAnswer}
Explanation: ${q.explanation}
`
  )
  .join("\n")}

Provide encouraging, clear feedback that helps them learn. Be specific about what they misunderstood and why the correct answers are right.`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash-exp",
        contents: prompt,
      });

      feedback += "\n\n" + (response.text || "");
    } catch (error) {
      console.error("Error generating feedback:", error);
    }
  } else {
    feedback = `Perfect score! You got all ${questions.length} questions correct. Great job mastering this material!`;
  }

  return {
    score: correctCount,
    totalQuestions: questions.length,
    percentage: score,
    feedback,
  };
}
