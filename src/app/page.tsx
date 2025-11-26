"use client";

import { useState, useMemo, useRef, useCallback } from "react";
import {
  FileText,
  Upload,
  Trash2,
  LoaderCircle,
  Download,
  FileJson,
  FileSpreadsheet,
  AlertCircle,
  ChevronDown,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { analyzeTextSentiment } from "@/ai/flows/analyze-text-sentiment";
import { extractKeySentimentDrivers } from "@/ai/flows/extract-key-sentiment-drivers";
import { cn } from "@/lib/utils";
import type { AnalysisTask, AnalysisResult, Sentiment } from "@/lib/types";
import { exportToCsv, exportToJson, exportToPdf } from "@/lib/export";
import ResultsTable from "@/components/sentiflow/results-table";
import SentimentChart from "@/components/sentiflow/sentiment-chart";

export default function Home() {
  const [tasks, setTasks] = useState<AnalysisTask[]>([]);
  const [inputText, setInputText] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const completedTasks = useMemo(
    () => tasks.filter((task) => task.status === "done"),
    [tasks]
  );

  const addTask = useCallback((text: string) => {
    if (!text.trim()) {
      toast({
        variant: "destructive",
        title: "Empty Text",
        description: "Cannot add empty text for analysis.",
      });
      return;
    }
    const newTask: AnalysisTask = {
      id: `task-${Date.now()}-${Math.random()}`,
      text,
      status: "pending",
    };
    setTasks((prev) => [...prev, newTask]);
  }, [toast]);

  const handleInputText = () => {
    addTask(inputText);
    setInputText("");
  };

  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };
  
  const clearQueue = () => {
    setTasks([]);
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (file.type === "text/plain") {
        addTask(content);
      } else if (file.name.endsWith(".json")) {
        try {
          const json = JSON.parse(content);
          const texts = Array.isArray(json) ? json.map(item => typeof item === 'string' ? item : item.text).filter(Boolean) : [json.text].filter(Boolean);
          texts.forEach(addTask);
        } catch (error) {
          toast({ variant: "destructive", title: "Invalid JSON file" });
        }
      } else if (file.name.endsWith(".csv")) {
         const lines = content.split(/\r\n|\n/).slice(1); // Skip header
         lines.forEach(line => {
             if(line.trim()) addTask(line.split(',')[0].replace(/"/g, ''));
         });
      }
    };
    reader.onerror = () => toast({ variant: "destructive", title: "Failed to read file" });
    reader.readAsText(file);
    event.target.value = ""; // Reset file input
  };
  
  const runSingleAnalysis = async (task: AnalysisTask): Promise<AnalysisResult> => {
    const { text } = task;
    const sentimentResult = await analyzeTextSentiment({ text });
    const driverResult = await extractKeySentimentDrivers({ text, sentiment: sentimentResult.sentiment });
    return { ...sentimentResult, ...driverResult, sentiment: sentimentResult.sentiment as Sentiment };
  };

  const runAnalysis = async () => {
    const pendingTasks = tasks.filter((task) => task.status === "pending" || task.status === "error");
    if (pendingTasks.length === 0) {
      toast({ title: "No pending tasks", description: "Add some text to analyze." });
      return;
    }
    
    setIsAnalyzing(true);
    
    const analysisPromises = pendingTasks.map(async (task) => {
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'loading' } : t));
      try {
        const result = await runSingleAnalysis(task);
        setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'done', result } : t));
      } catch (error) {
        console.error("Analysis failed for task:", task.id, error);
        setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'error', error: 'Analysis failed' } : t));
      }
    });

    await Promise.allSettled(analysisPromises);
    
    const errorCount = tasks.filter(t => t.status === 'error').length - (tasks.length - pendingTasks.length);
    if (errorCount > 0) {
      toast({ variant: "destructive", title: "Analysis Complete with Errors", description: `Some tasks failed to analyze. Please try them again.` });
    } else {
      toast({ title: "Analysis Complete", description: "All tasks have been processed successfully." });
    }

    setIsAnalyzing(false);
  };

  const getStatusIcon = (status: AnalysisTask["status"]) => {
    switch(status) {
      case 'loading': return <LoaderCircle className="h-4 w-4 animate-spin text-primary" />;
      case 'done': return <div className="h-2.5 w-2.5 rounded-full bg-green-500" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-destructive" />;
      case 'pending':
      default:
        return <div className="h-2.5 w-2.5 rounded-full bg-muted-foreground/50" />;
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-6 w-6" />
                Input
              </CardTitle>
              <CardDescription>
                Enter text directly or upload files for analysis.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Paste your text here..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="min-h-[150px] text-base"
                disabled={isAnalyzing}
              />
              <div className="flex flex-col sm:flex-row gap-2">
                 <Button onClick={handleInputText} className="flex-1" disabled={isAnalyzing || !inputText.trim()}>
                    Add to Queue
                 </Button>
                 <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="flex-1" disabled={isAnalyzing}>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload File
                 </Button>
                 <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".txt,.csv,.json"
                    multiple={false}
                 />
              </div>
            </CardContent>
          </Card>

          {tasks.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Analysis Queue ({tasks.length})</CardTitle>
                <CardDescription>
                  Review your texts below. Click "Analyze All" to process.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="max-h-[300px] overflow-y-auto pr-2 space-y-2">
                  {tasks.map((task) => (
                    <div key={task.id} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50">
                      <div className="flex-shrink-0">{getStatusIcon(task.status)}</div>
                      <p className="flex-1 text-sm truncate text-foreground/80" title={task.text}>
                        {task.text}
                      </p>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeTask(task.id)} disabled={isAnalyzing}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                 <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t">
                    <Button onClick={runAnalysis} disabled={isAnalyzing || tasks.filter(t=>t.status==='pending').length === 0} className="flex-1">
                        {isAnalyzing ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Analyze All ({tasks.filter(t=>t.status==='pending' || t.status==='error').length})
                    </Button>
                    <Button variant="destructive" onClick={clearQueue} disabled={isAnalyzing || tasks.length === 0} className="flex-1">
                        <Trash2 className="mr-2 h-4 w-4" /> Clear Queue
                    </Button>
                 </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className={cn("transition-opacity duration-500", completedTasks.length > 0 ? "opacity-100" : "opacity-0 md:opacity-100")}>
          <Card className={cn("sticky top-24", completedTasks.length === 0 && "md:block hidden")}>
            <CardHeader>
              <CardTitle>Analysis Results</CardTitle>
              <CardDescription>
                {completedTasks.length > 0
                  ? "Explore the sentiment analysis results below."
                  : "Results will appear here after analysis."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {completedTasks.length > 0 ? (
                <div className="space-y-6">
                  <SentimentChart tasks={completedTasks} />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button variant="outline" className="flex-1" onClick={() => exportToCsv(completedTasks)}>
                      <FileSpreadsheet className="mr-2 h-4 w-4" /> Export CSV
                    </Button>
                    <Button variant="outline" className="flex-1" onClick={() => exportToJson(completedTasks)}>
                      <FileJson className="mr-2 h-4 w-4" /> Export JSON
                    </Button>
                    <Button variant="outline" className="flex-1" onClick={() => exportToPdf(completedTasks)}>
                      <Download className="mr-2 h-4 w-4" /> Export PDF
                    </Button>
                  </div>
                  <ResultsTable tasks={completedTasks} />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
                  <div className="h-16 w-16 text-muted-foreground/50" />
                   <h3 className="text-lg font-semibold text-muted-foreground mt-4">No results yet</h3>
                   <p className="text-sm text-muted-foreground">Add some text and run the analysis to see the results.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
