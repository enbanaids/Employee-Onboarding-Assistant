import OpenAI from "openai";
import Resource from "../models/Resource.js";

const stopWords = new Set([
  "the","a","an","is","are","to","of","and","or","for","in","on","at","with",
  "what","how","when","where","can","i","we","you","do","does","about"
]);

function tokens(text) {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(x => x && !stopWords.has(x));
}

function localScore(query, content) {
  const q = tokens(query);
  const c = tokens(content);
  if (!q.length || !c.length) return 0;
  const counts = {};
  c.forEach(t => counts[t] = (counts[t] || 0) + 1);
  return q.reduce((score, t) => score + (counts[t] ? 1 + Math.log(counts[t]) : 0), 0);
}

async function localRetrieve(query, limit = 4) {
  const docs = await Resource.find({}).lean();
  return docs
    .map(d => ({ ...d, score: localScore(query, `${d.title} ${d.content}`) }))
    .filter(d => d.score > 0)
    .sort((a,b) => b.score - a.score)
    .slice(0, limit);
}

async function openAIRetrieve(query, limit = 4) {
  if (!process.env.OPENAI_API_KEY) return null;

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const emb = await openai.embeddings.create({
    model: process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small",
    input: query
  });
  const vector = emb.data[0].embedding;

  const docs = await Resource.find({ embedding: { $exists: true, $ne: [] } }).lean();
  if (!docs.length) return null;

  const cosine = (a, b) => {
    let dot=0, na=0, nb=0;
    for (let i=0; i<Math.min(a.length,b.length); i++) {
      dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i];
    }
    return dot / ((Math.sqrt(na)*Math.sqrt(nb)) || 1);
  };

  return docs
    .map(d => ({ ...d, score: cosine(vector, d.embedding) }))
    .sort((a,b) => b.score-a.score)
    .slice(0, limit);
}

export async function retrieve(query) {
  const aiDocs = await openAIRetrieve(query);
  return aiDocs?.length ? aiDocs : localRetrieve(query);
}

export async function answerQuestion(query) {
  const docs = await retrieve(query);

  if (!docs.length) {
    return {
      answer: "I couldn't find relevant information in the onboarding knowledge base. Please contact HR for help.",
      sources: []
    };
  }

  const context = docs.map((d, i) =>
    `[Source ${i+1}: ${d.title}]\n${d.content}`
  ).join("\n\n");

  if (process.env.OPENAI_API_KEY) {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: "You are an employee onboarding assistant. Answer only from the supplied company knowledge context. If the answer is not in the context, say you do not know and recommend contacting HR. Keep answers concise and practical."
        },
        {
          role: "user",
          content: `Knowledge context:\n${context}\n\nEmployee question: ${query}`
        }
      ]
    });

    return {
      answer: response.choices[0]?.message?.content || "No answer generated.",
      sources: docs.map(d => ({ id: d._id, title: d.title, category: d.category }))
    };
  }

  const lead = docs[0].content.split(/[.!?]\s+/).slice(0, 3).join(". ");
  return {
    answer: `Based on the onboarding knowledge base: ${lead}${lead.endsWith(".") ? "" : "."}`,
    sources: docs.map(d => ({ id: d._id, title: d.title, category: d.category }))
  };
}

export async function generateEmbedding(text) {
  if (!process.env.OPENAI_API_KEY) return [];
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const result = await openai.embeddings.create({
    model: process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small",
    input: text
  });
  return result.data[0].embedding;
}
