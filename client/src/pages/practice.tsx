import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "../components/header";
import SubjectSidebar from "../components/subject-sidebar";
import QuestionPanel from "../components/question-panel";
import NotesPanel from "../components/notes-panel";
import type { Subject, Question } from "@shared/schema";

export default function Practice() {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const { data: subjects = [] } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const { data: questions = [] } = useQuery<Question[]>({
    queryKey: ["/api/subjects", selectedSubjectId, "questions"],
    enabled: !!selectedSubjectId,
  });

  const { data: stats } = useQuery<{correct: number; total: number; accuracy: number}>({
    queryKey: ["/api/stats"],
  });

  // Set default subject when subjects load
  useState(() => {
    if (subjects.length > 0 && !selectedSubjectId) {
      setSelectedSubjectId(subjects[0].id);
    }
  });

  const currentQuestion = questions[currentQuestionIndex];
  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubjectChange = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setCurrentQuestionIndex(0);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header stats={stats} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <SubjectSidebar
            subjects={subjects}
            selectedSubjectId={selectedSubjectId}
            onSubjectChange={handleSubjectChange}
            stats={stats}
          />
          
          <QuestionPanel
            question={currentQuestion}
            questionIndex={currentQuestionIndex}
            totalQuestions={questions.length}
            onNext={handleNextQuestion}
            onPrevious={handlePreviousQuestion}
          />
          
          <NotesPanel
            subjectId={selectedSubjectId}
            questionId={currentQuestion?.id}
            selectedSubject={selectedSubject}
            currentQuestion={currentQuestion}
          />
        </div>
      </div>
    </div>
  );
}
