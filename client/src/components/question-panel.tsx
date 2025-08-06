import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Bookmark, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Question, UserAnswer } from "@shared/schema";

interface QuestionPanelProps {
  question?: Question;
  questionIndex: number;
  totalQuestions: number;
  onNext: () => void;
  onPrevious: () => void;
}

export default function QuestionPanel({
  question,
  questionIndex,
  totalQuestions,
  onNext,
  onPrevious,
}: QuestionPanelProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: userAnswer } = useQuery<UserAnswer | null>({
    queryKey: ["/api/questions", question?.id, "answer"],
    enabled: !!question?.id,
  });

  // Set selected answer when user answer loads
  useState(() => {
    if (userAnswer) {
      setSelectedAnswer(userAnswer.selectedAnswer);
    } else {
      setSelectedAnswer("");
    }
  });

  const submitAnswerMutation = useMutation({
    mutationFn: async (answer: string) => {
      const response = await apiRequest("POST", "/api/answers", {
        questionId: question?.id,
        selectedAnswer: answer,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions", question?.id, "answer"] });
      queryClient.invalidateQueries({ queryKey: ["/api/answers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Answer Submitted",
        description: "Your answer has been recorded successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit answer. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitAnswer = () => {
    if (!selectedAnswer) {
      toast({
        title: "No Answer Selected",
        description: "Please select an answer before submitting.",
        variant: "destructive",
      });
      return;
    }
    submitAnswerMutation.mutate(selectedAnswer);
  };

  const handleMarkForReview = () => {
    // TODO: Implement mark for review functionality
    toast({
      title: "Marked for Review",
      description: "This question has been marked for review.",
    });
  };

  if (!question) {
    return (
      <div className="lg:col-span-2">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center text-gray-500">
            Select a subject to start practicing questions.
          </div>
        </div>
      </div>
    );
  }

  const difficultyColors = {
    easy: "bg-green-100 text-green-800",
    medium: "bg-amber-100 text-amber-800",
    hard: "bg-red-100 text-red-800",
  };

  return (
    <div className="lg:col-span-2">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        
        {/* Question Header */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Question {questionIndex + 1} of {totalQuestions}
            </h2>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">Difficulty:</span>
              <span className={`px-2 py-1 text-xs font-medium rounded ${difficultyColors[question.difficulty as keyof typeof difficultyColors]}`}>
                {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span><i className="fas fa-tag mr-1"></i>Topic: {question.topic}</span>
            <span><i className="fas fa-calendar mr-1"></i>{question.year}</span>
          </div>
        </div>

        {/* Question Content */}
        <div className="p-6">
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {question.title}
            </h3>
            
            {/* Multiple Choice Options */}
            <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer}>
              <div className="space-y-3">
                {question.options.map((option, index) => {
                  const optionLetter = String.fromCharCode(65 + index); // A, B, C, D
                  const isSelected = selectedAnswer === option;
                  
                  return (
                    <div
                      key={index}
                      className={`flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors ${
                        isSelected ? "border-primary bg-blue-50" : "border-gray-200"
                      }`}
                    >
                      <RadioGroupItem value={option} id={`option-${index}`} className="mt-1" />
                      <Label htmlFor={`option-${index}`} className="cursor-pointer flex-1">
                        <span className="font-medium text-gray-700">{optionLetter})</span>
                        <span className="ml-2">{option}</span>
                      </Label>
                    </div>
                  );
                })}
              </div>
            </RadioGroup>
          </div>

          {/* Question Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="flex space-x-3">
              <Button
                onClick={onPrevious}
                disabled={questionIndex === 0}
                variant="outline"
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>
              <Button
                onClick={onNext}
                disabled={questionIndex === totalQuestions - 1}
              >
                Next
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            <div className="flex space-x-3">
              <Button
                onClick={handleMarkForReview}
                variant="outline"
                className="border-amber-300 text-amber-700 hover:bg-amber-50"
              >
                <Bookmark className="mr-2 h-4 w-4" />
                Mark for Review
              </Button>
              <Button
                onClick={handleSubmitAnswer}
                disabled={!selectedAnswer || submitAnswerMutation.isPending}
                className="bg-accent text-white hover:bg-emerald-600"
              >
                <Check className="mr-2 h-4 w-4" />
                Submit Answer
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Answer History */}
      {userAnswer && (
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Answer History</h3>
          <div className="text-sm text-gray-600 mb-3">Current Question:</div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span>
                Selected Answer: <strong>{userAnswer.selectedAnswer}</strong>
                {userAnswer.isCorrect ? (
                  <span className="ml-2 text-green-600">✓ Correct</span>
                ) : (
                  <span className="ml-2 text-red-600">✗ Incorrect</span>
                )}
              </span>
              <span className="text-xs text-gray-500">
                Answered {new Date(userAnswer.answeredAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
