import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  highlightLine?: number;
}

export function CodeEditor({ value, onChange, highlightLine }: CodeEditorProps) {
  const lines = value.split('\n');
  
  return (
    <div className="space-y-2">
      <Label htmlFor="code-input">Código de entrada</Label>
      <div className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-12 bg-muted border-r border-border flex flex-col py-3 px-2 select-none">
          {lines.map((_, index) => (
            <div
              key={index}
              className={`text-sm text-muted-foreground text-right leading-6 ${
                highlightLine === index + 1 ? 'bg-primary/10 text-primary' : ''
              }`}
            >
              {index + 1}
            </div>
          ))}
        </div>
        <Textarea
          id="code-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pl-14 font-mono min-h-[300px] resize-none"
          placeholder="// Escribe tu código aquí&#10;let x = 5;&#10;let y = x + 10;&#10;print(y);"
        />
      </div>
    </div>
  );
}
