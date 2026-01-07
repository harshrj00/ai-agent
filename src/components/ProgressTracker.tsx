import { Progress } from "@/components/ui/progress";
import { TaskProgress } from "@/types/studyPlan";
import { CheckCircle2, Circle, Trophy } from "lucide-react";

interface ProgressTrackerProps {
  progress: TaskProgress;
  totalTasks: number;
  completedTasks: number;
}

const ProgressTracker = ({ progress, totalTasks, completedTasks }: ProgressTrackerProps) => {
  const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const getProgressMessage = () => {
    if (percentage === 0) return "Let's get started! 💪";
    if (percentage < 25) return "Great start! Keep going! 🌱";
    if (percentage < 50) return "You're making progress! 📚";
    if (percentage < 75) return "More than halfway there! 🔥";
    if (percentage < 100) return "Almost done! You've got this! ⭐";
    return "Incredible! You completed everything! 🏆";
  };

  return (
    <div className="bg-card rounded-xl p-4 shadow-soft border border-border/50 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {percentage === 100 ? (
            <Trophy className="h-5 w-5 text-motivation" />
          ) : (
            <CheckCircle2 className="h-5 w-5 text-primary" />
          )}
          <span className="font-medium text-foreground">Your Progress</span>
        </div>
        <span className="text-2xl font-display text-primary">{percentage}%</span>
      </div>

      <Progress value={percentage} className="h-3" />

      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {completedTasks} of {totalTasks} tasks completed
        </span>
        <span className="text-foreground font-medium">{getProgressMessage()}</span>
      </div>
    </div>
  );
};

export default ProgressTracker;
