import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StickyNote, MessageSquare, History, Save, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Subject, Question, Note } from "@shared/schema";

interface NotesPanelProps {
  subjectId: string;
  questionId?: string;
  selectedSubject?: Subject;
  currentQuestion?: Question;
}

export default function NotesPanel({
  subjectId,
  questionId,
  selectedSubject,
  currentQuestion,
}: NotesPanelProps) {
  const [subjectNoteContent, setSubjectNoteContent] = useState("");
  const [questionNoteContent, setQuestionNoteContent] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: subjectNotes = [] } = useQuery<Note[]>({
    queryKey: ["/api/subjects", subjectId, "notes"],
    enabled: !!subjectId,
  });

  const { data: questionNotes = [] } = useQuery<Note[]>({
    queryKey: ["/api/questions", questionId, "notes"],
    enabled: !!questionId,
  });

  const { data: recentNotes = [] } = useQuery<Note[]>({
    queryKey: ["/api/notes"],
  });

  // Load existing notes when they change
  useEffect(() => {
    const subjectNote = subjectNotes[0];
    if (subjectNote) {
      setSubjectNoteContent(subjectNote.content);
    } else {
      setSubjectNoteContent("");
    }
  }, [subjectNotes]);

  useEffect(() => {
    const questionNote = questionNotes[0];
    if (questionNote) {
      setQuestionNoteContent(questionNote.content);
    } else {
      setQuestionNoteContent("");
    }
  }, [questionNotes]);

  const saveNoteMutation = useMutation({
    mutationFn: async (data: { type: "subject" | "question"; content: string }) => {
      const noteData = {
        content: data.content,
        type: data.type,
        subjectId: data.type === "subject" ? subjectId : undefined,
        questionId: data.type === "question" ? questionId : undefined,
      };

      // Check if note exists to update or create
      const existingNotes = data.type === "subject" ? subjectNotes : questionNotes;
      const existingNote = existingNotes[0];

      if (existingNote) {
        const response = await apiRequest("PUT", `/api/notes/${existingNote.id}`, {
          content: data.content,
        });
        return response.json();
      } else {
        const response = await apiRequest("POST", "/api/notes", noteData);
        return response.json();
      }
    },
    onSuccess: (_, variables) => {
      if (variables.type === "subject") {
        queryClient.invalidateQueries({ queryKey: ["/api/subjects", subjectId, "notes"] });
      } else {
        queryClient.invalidateQueries({ queryKey: ["/api/questions", questionId, "notes"] });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      
      toast({
        title: "Note Saved",
        description: `Your ${variables.type} note has been saved successfully.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save note. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSaveSubjectNote = () => {
    saveNoteMutation.mutate({ type: "subject", content: subjectNoteContent });
  };

  const handleSaveQuestionNote = () => {
    if (!questionId) {
      toast({
        title: "No Question Selected",
        description: "Please select a question to save notes.",
        variant: "destructive",
      });
      return;
    }
    saveNoteMutation.mutate({ type: "question", content: questionNoteContent });
  };

  const getRecentNotes = () => {
    return recentNotes.slice(0, 3).map(note => {
      if (note.type === "question" && note.questionId) {
        return {
          ...note,
          label: `Q${Math.floor(Math.random() * 20) + 1} - ${note.content.substring(0, 20)}...`,
        };
      } else {
        return {
          ...note,
          label: `${selectedSubject?.name || "Subject"} - ${note.content.substring(0, 20)}...`,
        };
      }
    });
  };

  return (
    <div className="lg:col-span-1">
      <div className="space-y-6">
        
        {/* Subject Notes */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            <StickyNote className="mr-2 h-5 w-5 text-primary inline" />
            Subject Notes
          </h3>
          <div className="mb-4">
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              {selectedSubject?.name || "Subject"} - General Notes
            </Label>
            <Textarea
              placeholder={`Add your general notes about ${selectedSubject?.name || "this subject"} topics...`}
              value={subjectNoteContent}
              onChange={(e) => setSubjectNoteContent(e.target.value)}
              className="h-32 resize-none"
            />
          </div>
          <Button
            onClick={handleSaveSubjectNote}
            disabled={saveNoteMutation.isPending}
            variant="outline"
            className="w-full"
          >
            <Save className="mr-2 h-4 w-4" />
            Save Subject Notes
          </Button>
        </div>

        {/* Question-Specific Notes */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            <MessageSquare className="mr-2 h-5 w-5 text-accent inline" />
            Question Notes
          </h3>
          <div className="mb-4">
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              Notes for Question {currentQuestion ? (currentQuestion.questionNumber || "?") : "?"}
            </Label>
            <Textarea
              placeholder="Add specific notes about this question..."
              value={questionNoteContent}
              onChange={(e) => setQuestionNoteContent(e.target.value)}
              className="h-24 resize-none"
              disabled={!questionId}
            />
          </div>
          <Button
            onClick={handleSaveQuestionNote}
            disabled={saveNoteMutation.isPending || !questionId}
            className="w-full bg-accent text-white hover:bg-emerald-600"
          >
            <Save className="mr-2 h-4 w-4" />
            Save Question Notes
          </Button>
        </div>

        {/* Recent Notes */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            <History className="mr-2 h-5 w-5 text-secondary inline" />
            Recent Notes
          </h3>
          <div className="space-y-3">
            {getRecentNotes().map((note, index) => (
              <div key={note.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-500 mb-1">{note.label}</div>
                <div className="text-sm text-gray-800">
                  {note.content.length > 40 
                    ? `${note.content.substring(0, 40)}...` 
                    : note.content
                  }
                </div>
              </div>
            ))}
            {getRecentNotes().length === 0 && (
              <div className="text-sm text-gray-500 text-center py-4">
                No notes yet. Start taking notes to see them here.
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            className="w-full mt-3 text-primary hover:bg-blue-50"
          >
            View All Notes
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
