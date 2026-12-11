export default function ProgressBar({value}) {
  return (
    <div className="progress-track">
      <div className="progress-fill" style={{width:`${value}%`}} />
    </div>
  );
}
