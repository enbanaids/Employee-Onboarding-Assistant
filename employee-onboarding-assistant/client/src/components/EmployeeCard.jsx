import { CheckCircle2, Circle } from "lucide-react";
import ProgressBar from "./ProgressBar.jsx";

export default function EmployeeCard({employee, onToggle}) {
  const done = employee.tasks.filter(t=>t.completed).length;
  const progress = employee.tasks.length ? Math.round(done/employee.tasks.length*100) : 0;

  return (
    <div className="card employee-card">
      <div className="employee-top">
        <div className="avatar">{employee.name.split(" ").map(x=>x[0]).join("").slice(0,2)}</div>
        <div>
          <h3>{employee.name}</h3>
          <p className="muted">{employee.role} · {employee.department}</p>
        </div>
        <span className="percentage">{progress}%</span>
      </div>
      <div className="task-summary">{done} of {employee.tasks.length} tasks complete</div>
      <ProgressBar value={progress}/>
      <div className="task-list">
        {employee.tasks.map(task=>(
          <button className="task-row" key={task._id} aria-pressed={task.completed} onClick={()=>onToggle(employee._id, task._id, !task.completed)}>
            {task.completed ? <CheckCircle2 className="done"/> : <Circle/>}
            <span className={task.completed ? "task-done" : ""}>{task.title}</span>
            <small>{task.category}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
