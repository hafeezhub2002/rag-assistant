import dotenv from "dotenv";
import fs from "fs-extra";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { chunkText } from "./chunker.js";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const embeddingModel = genAI.getGenerativeModel({
  model: "models/embedding-001"
});

async function ingest() {
  const docs = await fs.readJson("./docs.json");
  const vectorStore = [];

  for (const doc of docs) {
    const chunks = chunkText(doc.content);

    for (const chunk of chunks) {
      const result = await embeddingModel.embedContent(chunk);

      vectorStore.push({
        docId: doc.id,
        title: doc.title,
        content: chunk,
        vector: result.embedding.values
      });
    }
  }

  await fs.writeJson("./vector_store.json", vectorStore, { spaces: 2 });
  console.log("✅ Embeddings stored in vector_store.json");
}

ingest();