import express from "express";
import { answerQuestion } from "../services/rag.js";
import { getRedis } from "../config/redis.js";

const router = express.Router();

router.post("/ask", async (req,res) => {
  try {
    const query = String(req.body.question || "").trim();
    if (!query) return res.status(400).json({error:"Question is required"});

    const redis = getRedis();
    const cacheKey = `rag:${query.toLowerCase().replace(/\s+/g," ").slice(0,300)}`;
    if (redis) {
      const cached = await redis.get(cacheKey);
      if (cached) return res.json({...JSON.parse(cached), cached:true});
    }

    const result = await answerQuestion(query);
    if (redis) await redis.setEx(cacheKey, 300, JSON.stringify(result));
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({error:"AI assistant failed", detail:e.message});
  }
});

router.get("/suggestions", (req,res) => {
  res.json([
    "What documents do I need on my first day?",
    "How do I set up my company email?",
    "What is the remote work policy?",
    "Where can I find the security training?",
    "Who should I contact if I have an onboarding issue?"
  ]);
});

export default router;
