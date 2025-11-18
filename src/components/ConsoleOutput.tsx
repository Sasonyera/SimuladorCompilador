import { Terminal } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";

interface LogEntry {
  type: "info" | "success" | "error" | "output";
  message: string;
  timestamp?: string;
}

interface ConsoleOutputProps {
  logs: LogEntry[];
  isEmpty?: boolean;
}

const logTypeStyles: Record<string, string> = {
  info: "text-blue-600 dark:text-blue-400",
  success: "text-green-600 dark:text-green-400",
  error: "text-red-600 dark:text-red-400",
  output: "text-foreground",
};

export function ConsoleOutput({ logs, isEmpty }: ConsoleOutputProps) {
  if (isEmpty || logs.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-lg">
        <div className="text-center">
          <Terminal className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>Consola vacía</p>
          <p className="text-sm mt-1">La salida del programa aparecerá aquí</p>
        </div>
      </div>
    );
  }

  return (
    <div className="border rounded-lg bg-card">
      <div className="border-b px-4 py-2 bg-muted/50 flex items-center gap-2">
        <Terminal className="w-4 h-4" />
        <span>Salida de ejecución</span>
      </div>
      <ScrollArea className="h-[400px]">
        <div className="p-4 font-mono text-sm space-y-1">
          {logs.map((log, index) => (
            <div key={index} className={logTypeStyles[log.type]}>
              <span className="text-muted-foreground mr-2">
                {log.timestamp || `[${index}]`}
              </span>
              {log.message}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
