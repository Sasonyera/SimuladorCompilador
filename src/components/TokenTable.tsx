import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";

export interface Token {
  id: number;
  type: string;
  lexeme: string;
  line: number;
  column: number;
}

interface TokenTableProps {
  tokens: Token[];
  highlightToken?: number;
  isEmpty?: boolean;
}

const tokenTypeColors: Record<string, string> = {
  KEYWORD: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  IDENTIFIER: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  NUMBER: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  OPERATOR: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  ASSIGNMENT: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300",
  SEMICOLON: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  LPAREN: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  RPAREN: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

export function TokenTable({ tokens, highlightToken, isEmpty }: TokenTableProps) {
  if (isEmpty || tokens.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-lg">
        <div className="text-center">
          <p>No hay tokens para mostrar</p>
          <p className="text-sm mt-1">Escribe código y haz clic en "Analizar"</p>
        </div>
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">#</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Lexema</TableHead>
            <TableHead className="w-20">Línea</TableHead>
            <TableHead className="w-20">Col</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tokens.map((token) => (
            <TableRow
              key={token.id}
              className={
                highlightToken === token.id ? "bg-primary/5 border-l-2 border-l-primary" : ""
              }
            >
              <TableCell>{token.id}</TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={tokenTypeColors[token.type] || ""}
                >
                  {token.type}
                </Badge>
              </TableCell>
              <TableCell className="font-mono">{token.lexeme}</TableCell>
              <TableCell>{token.line}</TableCell>
              <TableCell>{token.column}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
