import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { findTopK } from "./vectorMath.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
const embeddingModel = genAI.getGenerativeModel({
  model: "models/embedding-001"
});

const vectorStore = JSON.parse(
  fs.readFileSync("./vector_store.json")
);

const sessions = {};

app.post("/api/chat", async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message required" });
    }

    // Embed query
    const queryEmbedding = await embeddingModel.embedContent(message);
    const queryVector = queryEmbedding.embedding.values;

    // Retrieve top chunks
    const topDocs = findTopK(queryVector, vectorStore);

    if (topDocs.length === 0) {
      return res.json({
        reply: "I don't have enough information to answer that.",
        retrievedChunks: 0
      });
    }

    const context = topDocs
      .map((doc, i) => `${i + 1}. ${doc.content}`)
      .join("\n");

    const history = sessions[sessionId] || [];

    const prompt = `
You are a helpful support assistant.
Use ONLY the context below.
If not found, say you don't know.

CONTEXT:
${context}

Conversation History:
${history.join("\n")}

USER QUESTION:
${message}

ANSWER:
`;

    const result = await model.generateContent(prompt);
    const reply = result.response.text();

    sessions[sessionId] = [
      ...history.slice(-6),
      `User: ${message}`,
      `Assistant: ${reply}`
    ];

    res.json({
      reply,
      retrievedChunks: topDocs.length
    });

  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});