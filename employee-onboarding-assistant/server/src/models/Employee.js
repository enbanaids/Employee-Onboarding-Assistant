import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, default: "General" },
  dueDate: Date,
  completed: { type: Boolean, default: false }
}, { _id: true });

const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  department: { type: String, default: "General" },
  role: { type: String, default: "Employee" },
  startDate: { type: Date, default: Date.now },
  tasks: [taskSchema]
}, { timestamps: true });

export default mongoose.model("Employee", employeeSchema);
