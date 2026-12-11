import express from "express";
import Employee from "../models/Employee.js";
import { getRedis } from "../config/redis.js";

const router = express.Router();

async function clearEmployeeCache(id) {
  const redis = getRedis();
  if (redis) await redis.del(`employee:${id}`, "employees:list");
}

router.get("/", async (req,res) => {
  try {
    const redis = getRedis();
    if (redis) {
      const cached = await redis.get("employees:list");
      if (cached) return res.json(JSON.parse(cached));
    }
    const employees = await Employee.find().sort({createdAt:-1}).lean();
    if (redis) await redis.setEx("employees:list", 60, JSON.stringify(employees));
    res.json(employees);
  } catch (e) { res.status(500).json({error:e.message}); }
});

router.post("/", async (req,res) => {
  try {
    const employee = await Employee.create({
      ...req.body,
      tasks: req.body.tasks || [
        { title:"Complete HR documents", category:"HR" },
        { title:"Read employee handbook", category:"Resources" },
        { title:"Set up email account", category:"IT" },
        { title:"Complete security training", category:"Training" },
        { title:"Meet your manager", category:"People" }
      ]
    });
    await clearEmployeeCache(employee._id.toString());
    res.status(201).json(employee);
  } catch (e) { res.status(400).json({error:e.message}); }
});

router.get("/:id", async (req,res) => {
  try {
    const redis = getRedis();
    const key = `employee:${req.params.id}`;
    if (redis) {
      const cached = await redis.get(key);
      if (cached) return res.json(JSON.parse(cached));
    }
    const employee = await Employee.findById(req.params.id).lean();
    if (!employee) return res.status(404).json({error:"Employee not found"});
    if (redis) await redis.setEx(key, 60, JSON.stringify(employee));
    res.json(employee);
  } catch (e) { res.status(500).json({error:e.message}); }
});

router.patch("/:id/tasks/:taskId", async (req,res) => {
  try {
    const employee = await Employee.findOneAndUpdate(
      {_id:req.params.id, "tasks._id":req.params.taskId},
      {$set:{"tasks.$.completed": !!req.body.completed}},
      {new:true}
    );
    if (!employee) return res.status(404).json({error:"Employee/task not found"});
    await clearEmployeeCache(req.params.id);
    res.json(employee);
  } catch (e) { res.status(400).json({error:e.message}); }
});

export default router;
