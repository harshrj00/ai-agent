import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Clock, Calendar, Plus } from "lucide-react";
import SubjectInput from "./SubjectInput";
import { Subject, StudyPlanFormData } from "@/types/studyPlan";

interface StudyPlanFormProps {
  onGenerate: (data: StudyPlanFormData) => void;
  isLoading: boolean;
}

const createEmptySubject = (): Subject => ({
  name: "",
  difficulty: "medium",
  notes: "",
  resources: [],
  chapters: [],
});

const StudyPlanForm = ({ onGenerate, isLoading }: StudyPlanFormProps) => {
  const [subjects, setSubjects] = useState<Subject[]>([createEmptySubject()]);
  const [hoursPerDay, setHoursPerDay] = useState<number>(4);
  const [examDate, setExamDate] = useState<string>("");

  const addSubject = () => {
    if (subjects.length < 8) {
      setSubjects([...subjects, createEmptySubject()]);
    }
  };

  const removeSubject = (index: number) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter((_, i) => i !== index));
    }
  };

  const updateSubject = (index: number, subject: Subject) => {
    const updated = [...subjects];
    updated[index] = subject;
    setSubjects(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validSubjects = subjects.filter((s) => s.name.trim() !== "");
    if (validSubjects.length > 0 && examDate) {
      onGenerate({
        subjects: validSubjects,
        hoursPerDay,
        examDate,
      });
    }
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <Card className="w-full max-w-xl mx-auto border-0 shadow-soft bg-card">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl font-display text-foreground">
          Tell me about your studies
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          I'll create a personalized, stress-free study plan just for you
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-foreground font-medium">
              <BookOpen className="h-4 w-4 text-primary" />
              What subjects are you studying?
            </Label>
            <p className="text-xs text-muted-foreground">
              Set difficulty level and add notes/resources for each subject
            </p>
            <div className="space-y-3">
              {subjects.map((subject, index) => (
                <SubjectInput
                  key={index}
                  subject={subject}
                  index={index}
                  onUpdate={updateSubject}
                  onRemove={removeSubject}
                  canRemove={subjects.length > 1}
                />
              ))}
              {subjects.length < 8 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={addSubject}
                  className="text-primary hover:text-primary/80"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add another subject
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-foreground font-medium">
              <Clock className="h-4 w-4 text-primary" />
              Hours you can study per day
            </Label>
            <div className="flex items-center gap-4">
              <Input
                type="number"
                min={1}
                max={12}
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(Number(e.target.value))}
                className="w-24 bg-background border-input focus:border-primary"
              />
              <span className="text-muted-foreground text-sm">
                hours (be realistic!)
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-foreground font-medium">
              <Calendar className="h-4 w-4 text-primary" />
              When is your exam?
            </Label>
            <Input
              type="date"
              min={today}
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-48 bg-background border-input focus:border-primary"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full mt-4"
            disabled={isLoading || !examDate || subjects.every((s) => !s.name.trim())}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin">⏳</span>
                Creating your plan...
              </span>
            ) : (
              "Generate My Study Plan"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default StudyPlanForm;
