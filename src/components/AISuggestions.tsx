import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Target, Coffee, Brain, Heart } from "lucide-react";
import { AISuggestion, TaskProgress, Subject } from "@/types/studyPlan";
import { useMemo } from "react";

interface AISuggestionsProps {
  subjects: Subject[];
  progress: TaskProgress;
  daysRemaining: number;
  completedPercentage: number;
}

const suggestionIcons = {
  focus: Target,
  break: Coffee,
  revision: Brain,
  encouragement: Heart,
};

const priorityColors = {
  high: "bg-red-100 text-red-700",
  medium: "bg-yellow-100 text-yellow-700",
  low: "bg-green-100 text-green-700",
};

const AISuggestions = ({ subjects, progress, daysRemaining, completedPercentage }: AISuggestionsProps) => {
  const suggestions = useMemo(() => {
    const result: AISuggestion[] = [];

    // Find hard subjects that might need more attention
    const hardSubjects = subjects.filter(s => s.difficulty === 'hard' && s.name.trim());
    if (hardSubjects.length > 0) {
      result.push({
        id: 'focus-hard',
        type: 'focus',
        title: 'Focus on challenging topics',
        message: `Consider spending extra time on ${hardSubjects.map(s => s.name).join(', ')} - they're marked as difficult.`,
        priority: 'high',
      });
    }

    // Progress-based suggestions
    if (completedPercentage < 30 && daysRemaining < 7) {
      result.push({
        id: 'catch-up',
        type: 'focus',
        title: 'Time to pick up the pace',
        message: "You have less than a week left. Try to complete a few more tasks today!",
        priority: 'high',
      });
    } else if (completedPercentage > 70) {
      result.push({
        id: 'great-progress',
        type: 'encouragement',
        title: 'Amazing progress!',
        message: "You're doing incredibly well! Keep this momentum going.",
        priority: 'low',
      });
    }

    // Break reminder
    if (completedPercentage > 40 && completedPercentage < 80) {
      result.push({
        id: 'break-reminder',
        type: 'break',
        title: 'Remember to take breaks',
        message: "You've been working hard. A 15-minute break can boost your focus!",
        priority: 'medium',
      });
    }

    // Revision suggestion
    const easySubjects = subjects.filter(s => s.difficulty === 'easy' && s.name.trim());
    if (easySubjects.length > 0 && daysRemaining > 3) {
      result.push({
        id: 'revision-easy',
        type: 'revision',
        title: 'Quick revision opportunity',
        message: `Since ${easySubjects[0].name} is easier for you, use spare time to revise it briefly.`,
        priority: 'low',
      });
    }

    // Default encouragement if no suggestions
    if (result.length === 0) {
      result.push({
        id: 'default-encouragement',
        type: 'encouragement',
        title: 'You\'re on track!',
        message: "Keep following your study plan. Consistency is key to success!",
        priority: 'low',
      });
    }

    return result.slice(0, 3); // Max 3 suggestions
  }, [subjects, progress, daysRemaining, completedPercentage]);

  return (
    <Card className="border-0 shadow-soft bg-gradient-to-br from-primary/5 to-accent/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-display flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Smart Suggestions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {suggestions.map((suggestion) => {
          const Icon = suggestionIcons[suggestion.type];
          return (
            <div
              key={suggestion.id}
              className="p-3 rounded-lg bg-card border border-border/50 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Icon className="h-4 w-4 text-primary" />
                  {suggestion.title}
                </span>
                <Badge className={`text-xs ${priorityColors[suggestion.priority]}`}>
                  {suggestion.priority}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{suggestion.message}</p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default AISuggestions;
