import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";

export interface Symbol {
  name: string;
  type: string;
  scope: string;
  line: number;
  column: number;
  initialized: boolean;
  value?: any;
}

interface SymbolTableProps {
  symbols: Symbol[];
  isEmpty?: boolean;
}

export function SymbolTable({ symbols, isEmpty }: SymbolTableProps) {
  if (isEmpty || symbols.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-lg">
        <div className="text-center">
          <p>No hay símbolos para mostrar</p>
          <p className="text-sm mt-1">Los símbolos aparecerán después del análisis</p>
        </div>
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Scope</TableHead>
            <TableHead>Inicializada</TableHead>
            <TableHead>Línea</TableHead>
            <TableHead>Columna</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {symbols.map((symbol, index) => (
            <TableRow key={index}>
              <TableCell className="font-mono font-semibold">{symbol.name}</TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                >
                  {symbol.type}
                </Badge>
              </TableCell>
              <TableCell>{symbol.scope}</TableCell>
              <TableCell>
                {symbol.initialized ? (
                  <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium bg-green-600 text-white">
                    Sí
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium bg-gray-500 text-white">
                    No
                  </span>
                )}
              </TableCell>
              <TableCell>{symbol.line}</TableCell>
              <TableCell>{symbol.column}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
