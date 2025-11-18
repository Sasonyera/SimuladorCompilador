import { Quadruple } from "../compiler/intermediateCodeGenerator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Code2 } from "lucide-react";

interface IntermediateCodeViewerProps {
  quadruples: Quadruple[];
  isEmpty?: boolean;
}

export function IntermediateCodeViewer({ quadruples, isEmpty }: IntermediateCodeViewerProps) {
  if (isEmpty || quadruples.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code2 className="h-5 w-5" />
            Código Intermedio (Cuádruplos)
          </CardTitle>
          <CardDescription>
            Representación en código de tres direcciones (Three-Address Code)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-lg">
            <div className="text-center">
              <p>No hay código intermedio para mostrar</p>
              <p className="text-sm mt-1">
                El código intermedio aparecerá después del análisis
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Función para colorear operadores
  const getOperatorColor = (operator: string) => {
    if (operator === "=") return "text-gray-600 dark:text-gray-400";
    if (["+", "-", "*", "/"].includes(operator)) return "text-blue-600 dark:text-blue-400 font-bold";
    if ([">", "<", "==", "!=", ">=", "<="].includes(operator)) return "text-purple-600 dark:text-purple-400 font-bold";
    if (operator === "PRINT") return "text-green-600 dark:text-green-400 font-bold";
    if (["IF_FALSE", "GOTO", "LABEL"].includes(operator)) return "text-orange-600 dark:text-orange-400 font-bold";
    return "text-gray-900 dark:text-gray-100";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code2 className="h-5 w-5" />
          Código Intermedio (Cuádruplos)
        </CardTitle>
        <CardDescription>
          Representación en código de tres direcciones (Three-Address Code).
          Total de instrucciones: <span className="font-semibold">{quadruples.length}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-16 text-center font-semibold">#</TableHead>
                <TableHead className="w-32 text-center font-semibold">Operador</TableHead>
                <TableHead className="w-28 text-center font-semibold">Arg1</TableHead>
                <TableHead className="w-28 text-center font-semibold">Arg2</TableHead>
                <TableHead className="w-32 text-center font-semibold">Resultado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quadruples.map((quad) => (
                <TableRow 
                  key={quad.id}
                  className="hover:bg-muted/30 transition-colors"
                >
                  <TableCell className="text-center font-mono text-sm text-muted-foreground">
                    {quad.id}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`font-mono text-sm font-semibold ${getOperatorColor(quad.operator)}`}>
                      {quad.operator}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="font-mono text-sm">
                      {quad.arg1.startsWith("t") ? (
                        <span className="text-cyan-600 dark:text-cyan-400">{quad.arg1}</span>
                      ) : quad.arg1.startsWith("L") ? (
                        <span className="text-orange-600 dark:text-orange-400">{quad.arg1}</span>
                      ) : !isNaN(Number(quad.arg1)) ? (
                        <span className="text-green-600 dark:text-green-400 font-semibold">{quad.arg1}</span>
                      ) : (
                        <span className="text-purple-600 dark:text-purple-400">{quad.arg1}</span>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="font-mono text-sm">
                      {quad.arg2 === "-" ? (
                        <span className="text-gray-400 dark:text-gray-600">-</span>
                      ) : quad.arg2.startsWith("t") ? (
                        <span className="text-cyan-600 dark:text-cyan-400">{quad.arg2}</span>
                      ) : quad.arg2.startsWith("L") ? (
                        <span className="text-orange-600 dark:text-orange-400">{quad.arg2}</span>
                      ) : !isNaN(Number(quad.arg2)) ? (
                        <span className="text-green-600 dark:text-green-400 font-semibold">{quad.arg2}</span>
                      ) : (
                        <span className="text-purple-600 dark:text-purple-400">{quad.arg2}</span>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="font-mono text-sm">
                      {quad.result === "-" ? (
                        <span className="text-gray-400 dark:text-gray-600">-</span>
                      ) : quad.result.startsWith("t") ? (
                        <span className="text-cyan-600 dark:text-cyan-400 font-semibold">{quad.result}</span>
                      ) : quad.result.startsWith("L") ? (
                        <span className="text-orange-600 dark:text-orange-400">{quad.result}</span>
                      ) : (
                        <span className="text-purple-600 dark:text-purple-400 font-semibold">{quad.result}</span>
                      )}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Leyenda */}
        <div className="mt-6 p-4 bg-muted/30 rounded-lg">
          <h4 className="text-sm font-semibold mb-3">Leyenda de Colores:</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-cyan-600 dark:text-cyan-400 font-mono font-semibold">t0, t1</span>
              <span className="text-muted-foreground">Temporales</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-purple-600 dark:text-purple-400 font-mono font-semibold">x, y</span>
              <span className="text-muted-foreground">Variables</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600 dark:text-green-400 font-mono font-semibold">5, 10</span>
              <span className="text-muted-foreground">Literales</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-orange-600 dark:text-orange-400 font-mono font-semibold">L0, L1</span>
              <span className="text-muted-foreground">Labels</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-600 dark:text-blue-400 font-mono font-semibold">+, -, *</span>
              <span className="text-muted-foreground">Aritméticos</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600 dark:text-green-400 font-mono font-semibold">PRINT</span>
              <span className="text-muted-foreground">I/O</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
