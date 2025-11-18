import { ExecutionResult } from "../compiler/virtualMachine";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Terminal, Play, AlertCircle, Database } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Alert, AlertDescription } from "./ui/alert";

interface ExecutionViewerProps {
  result: ExecutionResult | null;
  isEmpty?: boolean;
}

export function ExecutionViewer({ result, isEmpty }: ExecutionViewerProps) {
  if (isEmpty || !result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Terminal className="h-5 w-5" />
            Ejecución del Programa
          </CardTitle>
          <CardDescription>
            Resultado de la ejecución en la máquina virtual
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-lg">
            <div className="text-center">
              <Terminal className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No hay resultado de ejecución</p>
              <p className="text-sm mt-1">La salida aparecerá después del análisis</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Terminal className="h-5 w-5" />
          Ejecución del Programa
        </CardTitle>
        <CardDescription>
          Cuádruplos ejecutados: <span className="font-semibold">{result.executedQuads}</span> de{" "}
          <span className="font-semibold">{result.executedQuads}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Salida del Programa */}
        {result.output.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Play className="h-4 w-4 text-green-600" />
              Salida del Programa (PRINT)
            </h3>
            <div className="bg-slate-950 text-green-400 p-4 rounded-lg font-mono text-sm space-y-1">
              {result.output.map((line, index) => (
                <div key={index} className="flex items-start gap-2">
                  <span className="text-green-600 select-none">{'>'}</span>
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sin Salida */}
        {result.output.length === 0 && result.errors.length === 0 && (
          <div className="bg-muted/30 p-4 rounded-lg text-center text-muted-foreground">
            <Terminal className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">
              El programa se ejecutó correctamente pero no generó salida.
            </p>
            <p className="text-xs mt-1">
              Usa <code className="bg-muted px-1 py-0.5 rounded">print()</code> para mostrar valores.
            </p>
          </div>
        )}

        {/* Errores de Ejecución */}
        {result.errors.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-red-600">
              <AlertCircle className="h-4 w-4" />
              Errores de Ejecución
            </h3>
            <div className="space-y-2">
              {result.errors.map((error, index) => (
                <Alert key={index} variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="font-mono text-sm">
                    {error}
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </div>
        )}

        {/* Estado de Memoria */}
        {result.memory.size > 0 && (
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Database className="h-4 w-4 text-blue-600" />
              Estado Final de Memoria
            </h3>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold">Variable/Temporal</TableHead>
                    <TableHead className="font-semibold">Valor</TableHead>
                    <TableHead className="font-semibold">Tipo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.from(result.memory.entries())
                    .sort((a, b) => {
                      // Ordenar: variables primero, luego temporales
                      const aIsTemp = a[0].startsWith("t");
                      const bIsTemp = b[0].startsWith("t");
                      if (aIsTemp && !bIsTemp) return 1;
                      if (!aIsTemp && bIsTemp) return -1;
                      return a[0].localeCompare(b[0]);
                    })
                    .map(([name, value]) => (
                      <TableRow key={name}>
                        <TableCell className="font-mono">
                          {name.startsWith("t") ? (
                            <span className="text-cyan-600 dark:text-cyan-400">
                              {name} <span className="text-xs text-muted-foreground">(temporal)</span>
                            </span>
                          ) : (
                            <span className="text-purple-600 dark:text-purple-400 font-semibold">
                              {name}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="font-mono font-semibold text-green-600 dark:text-green-400">
                          {String(value)}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {typeof value === "number" ? "number" : typeof value}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Resumen de Ejecución */}
        <div className="bg-muted/30 p-4 rounded-lg">
          <h4 className="text-sm font-semibold mb-2">Resumen de Ejecución</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">Instrucciones</div>
              <div className="text-lg font-semibold">{result.executedQuads}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Variables</div>
              <div className="text-lg font-semibold">
                {Array.from(result.memory.keys()).filter((k) => !k.startsWith("t")).length}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Temporales</div>
              <div className="text-lg font-semibold">
                {Array.from(result.memory.keys()).filter((k) => k.startsWith("t")).length}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Salidas</div>
              <div className="text-lg font-semibold">{result.output.length}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
