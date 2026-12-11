import express from "express";
import Resource from "../models/Resource.js";
import { generateEmbedding } from "../services/rag.js";

const router = express.Router();

router.get("/", async (req,res) => {
  try {
    const resources = await Resource.find({}, {embedding:0}).sort({createdAt:-1});
    res.json(resources);
  } catch (e) { res.status(500).json({error:e.message}); }
});

router.post("/", async (req,res) => {
  try {
    const { title, category, content, source } = req.body;
    if (!title || !content) return res.status(400).json({error:"Title and content are required"});
    const embedding = await generateEmbedding(`${title}\n${content}`);
    const resource = await Resource.create({title, category, content, source, embedding});
    res.status(201).json({...resource.toObject(), embedding: undefined});
  } catch (e) { res.status(400).json({error:e.message}); }
});

export default router;
