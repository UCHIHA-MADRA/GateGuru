import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bot, ChartScatter, Search, Database, Calculator, BarChart3, Target, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Subject } from "@shared/schema";

interface SubjectSidebarProps {
  subjects: Subject[];
  selectedSubjectId: string;
  onSubjectChange: (subjectId: string) => void;
  stats?: {
    correct: number;
    total: number;
    accuracy: number;
  };
}

export default function SubjectSidebar({ 
  subjects, 
  selectedSubjectId, 
  onSubjectChange, 
  stats 
}: SubjectSidebarProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: userAnswers = [] } = useQuery({
    queryKey: ["/api/answers"],
  });

  const getSubjectProgress = (subjectId: string) => {
    // This would be calculated based on answered questions for the subject
    // For now, returning progress data based on subject
    const subject = subjects.find(s => s.id === subjectId);
    if (!subject) return { answered: 0, total: 0 };
    
    const answered = Math.floor(Math.random() * 10) + 3; // Mock answered between 3-12
    return { answered, total: subject.totalQuestions };
  };

  return (
    <div className="lg:col-span-1">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Subjects</h2>
        
        {/* Subject Selection */}
        <div className="space-y-3 mb-6">
          {subjects.map((subject) => {
            const progress = getSubjectProgress(subject.id);
            const isSelected = selectedSubjectId === subject.id;
            const getSubjectIcon = (slug: string) => {
              switch (slug) {
                case "prob-stats": return BarChart3;
                case "linear-algebra": return Calculator;
                case "calculus": return Target;
                case "dsa": return ChartScatter;
                case "dbms": return Database;
                case "ml": return Brain;
                case "ai": return Bot;
                default: return ChartScatter;
              }
            };
            const Icon = getSubjectIcon(subject.slug);

            return (
              <Button
                key={subject.id}
                onClick={() => onSubjectChange(subject.id)}
                variant={isSelected ? "default" : "outline"}
                className={`w-full text-left p-3 h-auto flex flex-col items-start ${
                  isSelected 
                    ? "bg-primary text-white" 
                    : "border border-gray-200 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center mb-1">
                  <Icon className="mr-2 h-4 w-4" />
                  {subject.name}
                </div>
                <div className={`text-sm ${isSelected ? "opacity-90" : "text-gray-600"}`}>
                  Progress: {progress.answered}/{progress.total}
                </div>
              </Button>
            );
          })}
        </div>

        {/* Quick Stats */}
        <div className="border-t border-gray-200 pt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Stats</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Correct Answers:</span>
              <span className="font-medium text-accent">{stats?.correct || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Attempted:</span>
              <span className="font-medium">{stats?.total || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Accuracy:</span>
              <span className="font-medium text-primary">{stats?.accuracy || 0}%</span>
            </div>
          </div>
        </div>

        {/* Notes Search */}
        <div className="border-t border-gray-200 pt-4 mt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Search Notes</h3>
          <div className="relative">
            <Input
              type="text"
              placeholder="Search your notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>
    </div>
  );
}
