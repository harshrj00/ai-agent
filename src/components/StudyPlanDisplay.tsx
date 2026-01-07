import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, Coffee, BookOpen, RotateCcw, Sun, Download, BookMarked } from "lucide-react";
import { StudyPlan, TaskProgress, Subject } from "@/types/studyPlan";
import ProgressTracker from "./ProgressTracker";
import AISuggestions from "./AISuggestions";
import { downloadStudyPlanPdf } from "@/lib/downloadPdf";

interface StudyPlanDisplayProps {
  plan: StudyPlan;
  subjects: Subject[];
  onReset: () => void;
  progress: TaskProgress;
  onToggleTask: (dayKey: string, taskKey: string) => void;
  examDate: string;
}

const getIcon = (activity: string) => {
  const lower = activity.toLowerCase();
  if (lower.includes("break")) return <Coffee className="h-4 w-4" />;
  if (lower.includes("revision")) return <RotateCcw className="h-4 w-4" />;
  if (lower.includes("motivation")) return <Sparkles className="h-4 w-4" />;
  if (lower.includes("light") || lower.includes("rest")) return <Sun className="h-4 w-4" />;
  return <BookOpen className="h-4 w-4" />;
};

const getActivityColor = (activity: string, isCompleted: boolean): string => {
  if (isCompleted) return "bg-primary/20 text-primary line-through opacity-70";
  
  const lower = activity.toLowerCase();
  if (lower.includes("break")) return "bg-accent text-accent-foreground";
  if (lower.includes("revision")) return "bg-secondary text-secondary-foreground";
  if (lower.includes("motivation")) return "bg-motivation text-motivation-foreground";
  if (lower.includes("light") || lower.includes("rest")) return "bg-muted text-muted-foreground";
  return "bg-primary/10 text-primary";
};

const StudyPlanDisplay = ({ plan, subjects, onReset, progress, onToggleTask, examDate }: StudyPlanDisplayProps) => {
  const days = Object.keys(plan);

  // Calculate progress stats
  let totalTasks = 0;
  let completedTasks = 0;
  
  days.forEach(day => {
    const dayPlan = plan[day];
    Object.keys(dayPlan).forEach(task => {
      if (task !== "Motivation") {
        totalTasks++;
        if (progress[day]?.[task]) {
          completedTasks++;
        }
      }
    });
  });

  const completedPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  // Calculate days remaining
  const today = new Date();
  const exam = new Date(examDate);
  const daysRemaining = Math.max(0, Math.ceil((exam.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

  // Calculate chapter stats
  const totalChapters = subjects.reduce((acc, s) => acc + s.chapters.length, 0);
  const pendingChapters = subjects.reduce((acc, s) => acc + s.chapters.filter(c => !c.completed).length, 0);

  const handleDownloadPdf = () => {
    downloadStudyPlanPdf(plan, subjects, examDate);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-display text-foreground">
            Your Personalized Study Plan
          </h2>
          <p className="text-muted-foreground mt-1">
            {days.length} days • {daysRemaining} days until exam
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleDownloadPdf}
            variant="outline"
            size="sm"
            className="gap-1"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <button
            onClick={onReset}
            className="text-primary hover:text-primary/80 transition-colors text-sm font-medium flex items-center gap-1"
          >
            <RotateCcw className="h-4 w-4" />
            Start Over
          </button>
        </div>
      </div>

      {/* Chapter Summary */}
      {totalChapters > 0 && (
        <Card className="border-0 shadow-soft bg-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 flex-wrap">
              <BookMarked className="h-5 w-5 text-primary" />
              <span className="font-medium">Chapters Overview:</span>
              <Badge variant={pendingChapters > 0 ? "destructive" : "default"}>
                {pendingChapters} pending / {totalChapters} total
              </Badge>
              <div className="flex-1" />
              <div className="flex gap-4 text-sm text-muted-foreground">
                {subjects.filter(s => s.chapters.length > 0).map((subject) => {
                  const pending = subject.chapters.filter(c => !c.completed).length;
                  return (
                    <span key={subject.name} className="flex items-center gap-1">
                      <span className="font-medium">{subject.name}:</span>
                      <span className={pending > 0 ? 'text-destructive' : 'text-green-600'}>
                        {pending}/{subject.chapters.length}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Progress and AI Suggestions Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <ProgressTracker 
          progress={progress} 
          totalTasks={totalTasks} 
          completedTasks={completedTasks} 
        />
        <AISuggestions
          subjects={subjects}
          progress={progress}
          daysRemaining={daysRemaining}
          completedPercentage={completedPercentage}
        />
      </div>

      {/* Study Plan Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {days.map((day, index) => {
          const dayPlan = plan[day];
          const motivation = dayPlan.Motivation;
          const activities = Object.entries(dayPlan).filter(
            ([key]) => key !== "Motivation"
          );

          const dayCompletedTasks = activities.filter(
            ([task]) => progress[day]?.[task]
          ).length;

          return (
            <Card
              key={day}
              className="border-0 shadow-soft bg-card hover:shadow-hover transition-shadow duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-display flex items-center justify-between">
                  <span>{day}</span>
                  <Badge 
                    variant={dayCompletedTasks === activities.length ? "default" : "outline"} 
                    className="font-normal text-xs"
                  >
                    {dayCompletedTasks}/{activities.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {activities.map(([activity, duration]) => {
                  const isCompleted = progress[day]?.[activity] || false;
                  return (
                    <div
                      key={activity}
                      className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${getActivityColor(activity, isCompleted)}`}
                      onClick={() => onToggleTask(day, activity)}
                    >
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <Checkbox 
                          checked={isCompleted}
                          className="pointer-events-none"
                        />
                        {getIcon(activity)}
                        {activity}
                      </span>
                      <span className="text-sm opacity-80">{duration}</span>
                    </div>
                  );
                })}

                {motivation && (
                  <div className="mt-4 p-3 bg-motivation/10 rounded-lg border border-motivation/20">
                    <p className="text-sm text-motivation-foreground flex items-start gap-2">
                      <Sparkles className="h-4 w-4 shrink-0 mt-0.5 text-motivation" />
                      <span className="italic">{motivation}</span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-0 shadow-soft bg-gradient-to-r from-primary/5 to-accent/5 mt-8">
        <CardContent className="p-6 text-center">
          <Sparkles className="h-8 w-8 text-primary mx-auto mb-3" />
          <h3 className="font-display text-lg text-foreground mb-2">
            You've got this!
          </h3>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Remember: consistency beats intensity. Stick to your plan, take your
            breaks, and trust the process. Good luck with your exams! 🌟
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default StudyPlanDisplay;
