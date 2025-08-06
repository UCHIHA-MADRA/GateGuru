import { GraduationCap, Download, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface HeaderProps {
  stats?: {
    correct: number;
    total: number;
    accuracy: number;
  };
}

export default function Header({ stats }: HeaderProps) {
  const handleExportNotes = () => {
    // TODO: Implement notes export functionality
    console.log("Export notes clicked");
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <GraduationCap className="text-primary text-2xl" />
              <h1 className="text-xl font-bold text-gray-900">GATE Practice Hub</h1>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              {stats && (
                <span>Progress: {stats.total}/70,000 Questions Attempted</span>
              )}
            </div>
            <Link href="/admin">
              <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50">
                <Settings className="mr-2 h-4 w-4" />
                Import Questions
              </Button>
            </Link>
            <Button onClick={handleExportNotes} className="bg-primary text-white hover:bg-blue-700">
              <Download className="mr-2 h-4 w-4" />
              Export Notes
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
