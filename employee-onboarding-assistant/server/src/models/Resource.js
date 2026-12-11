import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, default: "Handbook" },
  content: { type: String, required: true },
  source: { type: String, default: "Internal" },
  embedding: { type: [Number], default: undefined }
}, { timestamps: true });

export default mongoose.model("Resource", resourceSchema);
