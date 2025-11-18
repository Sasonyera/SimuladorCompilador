import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";

interface TypeRule {
  operator: string;
  signature: string;
  result: string;
  category: string;
}

interface TypeRulesProps {
  isEmpty?: boolean;
}

const sampleRules: TypeRule[] = [
  { operator: "+", signature: "(int, int)", result: "int", category: "Aritmético" },
  { operator: "+", signature: "(float, float)", result: "float", category: "Aritmético" },
  { operator: "+", signature: "(int, float)", result: "float", category: "Promoción" },
  { operator: "-", signature: "(int, int)", result: "int", category: "Aritmético" },
  { operator: "*", signature: "(int, int)", result: "int", category: "Aritmético" },
  { operator: "/", signature: "(int, int)", result: "int", category: "Aritmético" },
  { operator: "==", signature: "(int, int)", result: "bool", category: "Comparación" },
  { operator: "!=", signature: "(int, int)", result: "bool", category: "Comparación" },
  { operator: "<", signature: "(int, int)", result: "bool", category: "Comparación" },
  { operator: ">", signature: "(int, int)", result: "bool", category: "Comparación" },
  { operator: "&&", signature: "(bool, bool)", result: "bool", category: "Lógico" },
  { operator: "||", signature: "(bool, bool)", result: "bool", category: "Lógico" },
  { operator: "!", signature: "(bool)", result: "bool", category: "Lógico" },
];

const categoryColors: Record<string, string> = {
  "Aritmético": "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  "Promoción": "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  "Comparación": "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300",
  "Lógico": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
};

export function TypeRules({ isEmpty }: TypeRulesProps) {
  if (isEmpty) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-lg">
        <div className="text-center">
          <p>No hay reglas de tipos para mostrar</p>
          <p className="text-sm mt-1">Las reglas aparecerán después del análisis de tipos</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Operador</TableHead>
              <TableHead>Firma</TableHead>
              <TableHead>Resultado</TableHead>
              <TableHead>Categoría</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sampleRules.map((rule, index) => (
              <TableRow key={index}>
                <TableCell className="font-mono">{rule.operator}</TableCell>
                <TableCell className="font-mono">{rule.signature}</TableCell>
                <TableCell className="font-mono">{rule.result}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={categoryColors[rule.category] || ""}
                  >
                    {rule.category}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      <div className="border rounded-lg p-4 bg-muted/50">
        <h4 className="mb-2">Reglas de promoción</h4>
        <ul className="list-disc list-inside space-y-1 text-sm">
          <li>int → float (automática en operaciones mixtas)</li>
          <li>Los operadores lógicos requieren operandos bool</li>
          <li>Los operadores de comparación producen bool</li>
        </ul>
      </div>
    </div>
  );
}
