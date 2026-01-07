import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { X, ChevronDown, FileText, Link, Plus, BookMarked, Upload, File } from "lucide-react";
import { Subject, Resource, Chapter } from "@/types/studyPlan";
import { Textarea } from "@/components/ui/textarea";
import FileUpload from "./FileUpload";
interface SubjectInputProps {
  subject: Subject;
  index: number;
  onUpdate: (index: number, subject: Subject) => void;
  onRemove: (index: number) => void;
  canRemove: boolean;
}

const difficultyColors = {
  easy: "bg-green-100 text-green-700 hover:bg-green-200",
  medium: "bg-yellow-100 text-yellow-700 hover:bg-yellow-200",
  hard: "bg-red-100 text-red-700 hover:bg-red-200",
};

const SubjectInput = ({ subject, index, onUpdate, onRemove, canRemove }: SubjectInputProps) => {
  const [showNotes, setShowNotes] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [newResourceUrl, setNewResourceUrl] = useState("");
  const [newResourceTitle, setNewResourceTitle] = useState("");
  const [newChapterName, setNewChapterName] = useState("");

  const handleNameChange = (value: string) => {
    onUpdate(index, { ...subject, name: value });
  };

  const handleDifficultyChange = (difficulty: Subject['difficulty']) => {
    onUpdate(index, { ...subject, difficulty });
  };

  const handleNotesChange = (notes: string) => {
    onUpdate(index, { ...subject, notes });
  };

  const addResource = () => {
    if (newResourceUrl.trim() && newResourceTitle.trim()) {
      const newResource: Resource = {
        id: Date.now().toString(),
        title: newResourceTitle,
        url: newResourceUrl,
        type: 'link',
      };
      onUpdate(index, {
        ...subject,
        resources: [...subject.resources, newResource],
      });
      setNewResourceUrl("");
      setNewResourceTitle("");
    }
  };

  const removeResource = (resourceId: string) => {
    onUpdate(index, {
      ...subject,
      resources: subject.resources.filter(r => r.id !== resourceId),
    });
  };

  const handleFileUploaded = (resource: Resource) => {
    onUpdate(index, {
      ...subject,
      resources: [...subject.resources, resource],
    });
  };

  const addChapter = () => {
    if (newChapterName.trim()) {
      const newChapter: Chapter = {
        id: Date.now().toString(),
        name: newChapterName,
        completed: false,
      };
      onUpdate(index, {
        ...subject,
        chapters: [...subject.chapters, newChapter],
      });
      setNewChapterName("");
    }
  };

  const removeChapter = (chapterId: string) => {
    onUpdate(index, {
      ...subject,
      chapters: subject.chapters.filter(c => c.id !== chapterId),
    });
  };

  const toggleChapterComplete = (chapterId: string) => {
    onUpdate(index, {
      ...subject,
      chapters: subject.chapters.map(c =>
        c.id === chapterId ? { ...c, completed: !c.completed } : c
      ),
    });
  };

  const pendingChapters = subject.chapters.filter(c => !c.completed).length;
  const totalChapters = subject.chapters.length;

  return (
    <div className="space-y-2 p-3 rounded-lg bg-muted/30 border border-border/50">
      <div className="flex gap-2 items-start">
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <Input
              placeholder={`Subject ${index + 1} (e.g., Mathematics)`}
              value={subject.name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="bg-background border-input focus:border-primary"
            />
            
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={`shrink-0 gap-1 ${difficultyColors[subject.difficulty]}`}
                >
                  {subject.difficulty}
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-36 p-1" align="end">
                <div className="space-y-1">
                  {(['easy', 'medium', 'hard'] as const).map((level) => (
                    <Button
                      key={level}
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={`w-full justify-start capitalize ${difficultyColors[level]}`}
                      onClick={() => handleDifficultyChange(level)}
                    >
                      {level}
                    </Button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            {canRemove && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onRemove(index)}
                className="shrink-0 text-muted-foreground hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="flex gap-2 flex-wrap">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowChapters(!showChapters)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              <BookMarked className="h-3 w-3 mr-1" />
              Chapters {totalChapters > 0 && (
                <Badge variant={pendingChapters > 0 ? "destructive" : "default"} className="ml-1 text-xs h-5">
                  {pendingChapters}/{totalChapters} pending
                </Badge>
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowNotes(!showNotes)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              <FileText className="h-3 w-3 mr-1" />
              Notes & Files {(subject.notes || subject.resources.length > 0) && "•"}
            </Button>
            {subject.resources.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                <Link className="h-3 w-3 mr-1" />
                {subject.resources.length} resource{subject.resources.length > 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {showChapters && (
        <div className="space-y-3 pt-2 border-t border-border/50">
          <p className="text-xs font-medium text-muted-foreground">Chapters / Topics</p>
          {subject.chapters.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No chapters added yet</p>
          ) : (
            <div className="space-y-1">
              {subject.chapters.map((chapter) => (
                <div key={chapter.id} className="flex items-center gap-2 text-sm p-1.5 rounded hover:bg-muted/50">
                  <Checkbox
                    checked={chapter.completed}
                    onCheckedChange={() => toggleChapterComplete(chapter.id)}
                  />
                  <span className={`flex-1 ${chapter.completed ? 'line-through text-muted-foreground' : ''}`}>
                    {chapter.name}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => removeChapter(chapter.id)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <Input
              placeholder="Add chapter/topic name"
              value={newChapterName}
              onChange={(e) => setNewChapterName(e.target.value)}
              className="text-sm h-8"
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addChapter())}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addChapter}
              className="shrink-0"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}

      {showNotes && (
        <div className="space-y-3 pt-2 border-t border-border/50">
          <Textarea
            placeholder="Add notes about this subject (topics to focus on, tips, etc.)"
            value={subject.notes}
            onChange={(e) => handleNotesChange(e.target.value)}
            className="min-h-[80px] text-sm bg-background"
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">Resources & Files</p>
              <FileUpload 
                subjectId={`subject-${index}-${Date.now()}`} 
                onFileUploaded={handleFileUploaded} 
              />
            </div>
            {subject.resources.map((resource) => (
              <div key={resource.id} className="flex items-center gap-2 text-sm">
                {resource.type === 'document' ? (
                  <File className="h-3 w-3 text-primary shrink-0" />
                ) : (
                  <Link className="h-3 w-3 text-primary shrink-0" />
                )}
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline truncate flex-1"
                >
                  {resource.title}
                </a>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => removeResource(resource.id)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
            <div className="flex gap-2">
              <Input
                placeholder="Resource title"
                value={newResourceTitle}
                onChange={(e) => setNewResourceTitle(e.target.value)}
                className="text-sm h-8"
              />
              <Input
                placeholder="URL"
                value={newResourceUrl}
                onChange={(e) => setNewResourceUrl(e.target.value)}
                className="text-sm h-8"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addResource}
                className="shrink-0"
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectInput;
