import { GraduationCap, Sparkles } from "lucide-react";

const Hero = () => {
  return (
    <div className="text-center space-y-4 py-12 animate-fade-in">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
        <GraduationCap className="h-8 w-8 text-primary" />
      </div>
      
      <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground">
        Study Smarter,{" "}
        <span className="text-primary">Not Harder</span>
      </h1>
      
      <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
        Your friendly AI study companion that creates personalized, 
        stress-free study plans. Because every student deserves a clear path to success.
      </p>
      
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground pt-2">
        <Sparkles className="h-4 w-4 text-motivation" />
        <span>Balanced schedules • Built-in breaks • Daily motivation</span>
      </div>
    </div>
  );
};

export default Hero;
