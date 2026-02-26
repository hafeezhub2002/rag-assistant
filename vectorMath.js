import cosineSimilarity from "compute-cosine-similarity";

export function findTopK(queryVector, documents, threshold = 0.7, topK = 3) {
  return documents
    .map(doc => ({
      ...doc,
      score: cosineSimilarity(queryVector, doc.vector)
    }))
    .filter(doc => doc.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}