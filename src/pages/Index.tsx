import { useState } from "react";
import Hero from "@/components/Hero";
import StudyPlanForm from "@/components/StudyPlanForm";
import StudyPlanDisplay from "@/components/StudyPlanDisplay";
import { generateStudyPlan } from "@/lib/generateStudyPlan";
import { StudyPlan, TaskProgress, Subject, StudyPlanFormData } from "@/types/studyPlan";

const Index = () => {
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [examDate, setExamDate] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState<TaskProgress>({});

  const handleGenerate = async (data: StudyPlanFormData) => {
    setIsLoading(true);
    
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    const plan = generateStudyPlan(data);
    setStudyPlan(plan);
    setSubjects(data.subjects);
    setExamDate(data.examDate);
    setProgress({});
    setIsLoading(false);
  };

  const handleReset = () => {
    setStudyPlan(null);
    setSubjects([]);
    setExamDate("");
    setProgress({});
  };

  const handleToggleTask = (dayKey: string, taskKey: string) => {
    setProgress(prev => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey],
        [taskKey]: !prev[dayKey]?.[taskKey],
      }
    }));
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8 px-4 md:px-8">
        {!studyPlan ? (
          <>
            <Hero />
            <StudyPlanForm onGenerate={handleGenerate} isLoading={isLoading} />
          </>
        ) : (
          <div className="pt-8">
            <StudyPlanDisplay 
              plan={studyPlan} 
              subjects={subjects}
              onReset={handleReset}
              progress={progress}
              onToggleTask={handleToggleTask}
              examDate={examDate}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
