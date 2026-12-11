import "dotenv/config";
import { connectMongo } from "./src/config/db.js";
import Employee from "./src/models/Employee.js";
import Resource from "./src/models/Resource.js";
import { generateEmbedding } from "./src/services/rag.js";

await connectMongo();

await Employee.deleteMany({});
await Resource.deleteMany({});

await Employee.create([
  {
    name: "Arun Kumar",
    email: "arun@example.com",
    department: "Engineering",
    role: "Software Engineer",
    startDate: new Date(),
    tasks: [
      {title:"Complete HR documents",category:"HR",completed:true},
      {title:"Read employee handbook",category:"Resources",completed:true},
      {title:"Set up email account",category:"IT",completed:false},
      {title:"Complete security training",category:"Training",completed:false},
      {title:"Meet your manager",category:"People",completed:false}
    ]
  },
  {
    name: "Priya Sharma",
    email: "priya@example.com",
    department: "Data Science",
    role: "Data Analyst",
    startDate: new Date(),
    tasks: [
      {title:"Complete HR documents",category:"HR",completed:true},
      {title:"Read employee handbook",category:"Resources",completed:false},
      {title:"Set up email account",category:"IT",completed:true},
      {title:"Complete security training",category:"Training",completed:false},
      {title:"Meet your manager",category:"People",completed:false}
    ]
  }
]);

const docs = [
  {
    title:"Employee Handbook",
    category:"Handbook",
    content:"Employees must complete HR documents, read the employee handbook, configure company email, complete security training, and meet their manager during onboarding. Employees should contact HR for questions about benefits, leave, payroll, or employee policies.",
    source:"HR"
  },
  {
    title:"IT Onboarding Guide",
    category:"IT",
    content:"On the first day, employees receive a company email account. Contact the IT help desk if your account is not active. Multi-factor authentication is required for company systems. Never share passwords or authentication codes.",
    source:"IT"
  },
  {
    title:"Security Training Guide",
    category:"Security",
    content:"All new employees must complete security awareness training during their first week. The training covers phishing, password safety, device security, data handling, and reporting suspicious activity.",
    source:"Security Team"
  },
  {
    title:"Remote Work Policy",
    category:"Policy",
    content:"Remote employees should use approved company devices and secure networks. Sensitive company information must not be stored on personal devices. Employees should keep their calendar and communication status up to date.",
    source:"HR"
  },
  {
    title:"Benefits and Leave",
    category:"Benefits",
    content:"Employees can contact HR for health benefits, leave policies, payroll questions, and benefit enrollment. New employees should submit required benefit selections within the period communicated by HR.",
    source:"HR"
  }
];

for (const d of docs) {
  d.embedding = await generateEmbedding(`${d.title}\n${d.content}`);
}
await Resource.insertMany(docs);

console.log("Demo data seeded.");
process.exit(0);
