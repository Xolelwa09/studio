"use client";

import { Smile, Frown, Meh, ChevronRight } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import type { AnalysisTask, Sentiment } from "@/lib/types";

type ResultsTableProps = {
  tasks: AnalysisTask[];
};

const sentimentConfig: Record<
  Sentiment,
  { icon: React.ElementType; color: string; label: string }
> = {
  positive: { icon: Smile, color: "text-green-500", label: "Positive" },
  negative: { icon: Frown, color: "text-red-500", label: "Negative" },
  neutral: { icon: Meh, color: "text-gray-500", label: "Neutral" },
};

export default function ResultsTable({ tasks }: ResultsTableProps) {
  return (
    <Accordion type="single" collapsible className="w-full">
      {tasks.map((task) => {
        if (!task.result) return null;
        const config = sentimentConfig[task.result.sentiment];
        const Icon = config.icon;

        return (
          <AccordionItem value={task.id} key={task.id}>
            <AccordionTrigger className="hover:bg-accent/50 rounded-md px-4 text-left">
              <div className="flex items-center gap-4 flex-1">
                <Icon className={`h-6 w-6 flex-shrink-0 ${config.color}`} />
                <div className="flex-1">
                  <p className="truncate font-medium">{task.text}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{config.label}</span>
                    <span className="font-mono">({(task.result.confidence * 100).toFixed(1)}%)</span>
                  </div>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pt-2 pb-4 space-y-4 bg-secondary/30 rounded-b-md">
                <div>
                  <h4 className="font-semibold text-sm mb-2">Summary</h4>
                  <p className="text-sm text-muted-foreground">{task.result.summary}</p>
                </div>
                 <div>
                  <h4 className="font-semibold text-sm mb-2">Sentiment Drivers</h4>
                  <div className="flex flex-wrap gap-2">
                    {task.result.keywords.map((keyword, i) => (
                      <Badge key={i} variant="secondary" className="font-normal">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
