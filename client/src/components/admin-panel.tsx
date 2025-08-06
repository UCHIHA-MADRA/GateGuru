import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Download, Play, Database, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function AdminPanel() {
  const [questionsPerSubject, setQuestionsPerSubject] = useState(1000);
  const [selectedSubject, setSelectedSubject] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const subjects = [
    { slug: "prob-stats", name: "Probability and Statistics" },
    { slug: "linear-algebra", name: "Linear Algebra" },
    { slug: "calculus", name: "Calculus and Optimization" },
    { slug: "dsa", name: "Programming, Data Structures and Algorithms" },
    { slug: "dbms", name: "Database Management and Warehousing" },
    { slug: "ml", name: "Machine Learning" },
    { slug: "ai", name: "AI: Search, Logic & Reasoning" }
  ];

  const importAllSubjectsMutation = useMutation({
    mutationFn: async (questionsPerSubject: number) => {
      const response = await apiRequest("POST", "/api/import/all-subjects", {
        questionsPerSubject
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      toast({
        title: "Import Started",
        description: `Started importing ${data.totalQuestions} questions across all subjects. This will run in the background.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Import Failed",
        description: "Failed to start the import process. Please try again.",
        variant: "destructive",
      });
    },
  });

  const importSingleSubjectMutation = useMutation({
    mutationFn: async ({ subjectSlug, limit }: { subjectSlug: string; limit: number }) => {
      const response = await apiRequest("POST", `/api/import/gateoverflow/${subjectSlug}`, {
        limit
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      toast({
        title: "Import Successful",
        description: `Successfully imported ${data.imported} questions.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Import Failed",
        description: "Failed to import questions. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleImportAll = () => {
    importAllSubjectsMutation.mutate(questionsPerSubject);
  };

  const handleImportSubject = (subjectSlug: string) => {
    importSingleSubjectMutation.mutate({ 
      subjectSlug, 
      limit: questionsPerSubject 
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            GATE Overflow Question Import
          </CardTitle>
          <CardDescription>
            Import questions from GATE Overflow database. This system can handle up to 10,000 questions per subject.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Configuration */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="questionsPerSubject">Questions per Subject</Label>
                <Input
                  id="questionsPerSubject"
                  type="number"
                  value={questionsPerSubject}
                  onChange={(e) => setQuestionsPerSubject(Number(e.target.value))}
                  min={1}
                  max={10000}
                  placeholder="1000"
                />
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleImportAll}
                  disabled={importAllSubjectsMutation.isPending}
                  className="w-full"
                >
                  {importAllSubjectsMutation.isPending ? (
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="mr-2 h-4 w-4" />
                  )}
                  Import All Subjects
                </Button>
              </div>
            </div>
          </div>

          {/* Individual Subject Import */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Import Individual Subjects</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subjects.map((subject) => (
                <Card key={subject.slug} className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{subject.name}</h4>
                      <p className="text-sm text-gray-500">{questionsPerSubject} questions</p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleImportSubject(subject.slug)}
                      disabled={importSingleSubjectMutation.isPending}
                    >
                      {importSingleSubjectMutation.isPending ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Information */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Important Notes:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• This system respects GATE Overflow's terms of service</li>
              <li>• Questions are imported with proper attribution and source tracking</li>
              <li>• Large imports (10,000 questions) may take several minutes</li>
              <li>• The system includes rate limiting to be respectful to servers</li>
              <li>• All questions include explanations and topic classifications</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}