import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Maximize2, Network } from 'lucide-react';

interface ASTNode {
  type: string;
  value?: string;
  children?: ASTNode[];
}

interface ASTViewerProps {
  ast: ASTNode | null;
  isEmpty?: boolean;
}

interface TreeNode {
  id: string;
  label: string;
  type: string;
  x: number;
  y: number;
  children: TreeNode[];
}

// Colores pasteles para cada tipo
const NODE_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  Number: { bg: '#dcfce7', border: '#16a34a', text: '#166534' },
  Literal: { bg: '#dcfce7', border: '#16a34a', text: '#166534' },
  Variable: { bg: '#dbeafe', border: '#2563eb', text: '#1e40af' },
  Identifier: { bg: '#dbeafe', border: '#2563eb', text: '#1e40af' },
  ArithmeticOperator: { bg: '#fef3c7', border: '#f59e0b', text: '#92400e' },
  ComparisonOperator: { bg: '#fee2e2', border: '#dc2626', text: '#991b1b' },
  LogicalOperator: { bg: '#fed7aa', border: '#ea580c', text: '#9a3412' },
  Assignment: { bg: '#e0e7ff', border: '#6366f1', text: '#4338ca' },
  FunctionCall: { bg: '#ccfbf1', border: '#14b8a6', text: '#115e59' },
  VariableDeclaration: { bg: '#e9d5ff', border: '#9333ea', text: '#6b21a8' },
  ExpressionStatement: { bg: '#e2e8f0', border: '#64748b', text: '#334155' },
  Program: { bg: '#f1f5f9', border: '#475569', text: '#1e293b' },
  PrintStatement: { bg: '#d1fae5', border: '#10b981', text: '#065f46' },
};

const NODE_WIDTH = 100;
const NODE_HEIGHT = 50;
const LEVEL_HEIGHT = 120;
const MIN_SIBLING_DISTANCE = 30;

function getNodeLabel(node: ASTNode): string {
  if (node.value) {
    return node.value;
  }
  
  const abbreviations: Record<string, string> = {
    'VariableDeclaration': 'VarDecl',
    'ExpressionStatement': 'Expr',
    'PrintStatement': 'print',
    'FunctionCall': 'call',
    'ArithmeticOperator': 'Op',
    'ComparisonOperator': 'Comp',
    'LogicalOperator': 'Logic',
  };
  
  return abbreviations[node.type] || node.type;
}

function calculateSubtreeWidth(node: ASTNode): number {
  if (!node.children || node.children.length === 0) {
    return NODE_WIDTH;
  }
  
  const childrenWidths = node.children.map(child => calculateSubtreeWidth(child));
  const totalChildWidth = childrenWidths.reduce((sum, w) => sum + w, 0);
  const gapsWidth = (node.children.length - 1) * MIN_SIBLING_DISTANCE;
  
  return Math.max(NODE_WIDTH, totalChildWidth + gapsWidth);
}

function positionTree(
  astNode: ASTNode,
  x: number,
  y: number,
  nodeId: string = '0'
): TreeNode {
  const label = getNodeLabel(astNode);
  const children = astNode.children || [];
  
  if (children.length === 0) {
    return {
      id: nodeId,
      label,
      type: astNode.type,
      x,
      y,
      children: [],
    };
  }
  
  // Calcular anchos de cada subárbol hijo
  const childWidths = children.map(child => calculateSubtreeWidth(child));
  const totalWidth = childWidths.reduce((sum, w) => sum + w, 0) + 
                     (children.length - 1) * MIN_SIBLING_DISTANCE;
  
  // Posicionar hijos
  let currentX = x - totalWidth / 2;
  const positionedChildren: TreeNode[] = [];
  
  children.forEach((child, index) => {
    const childWidth = childWidths[index];
    const childCenterX = currentX + childWidth / 2;
    
    positionedChildren.push(
      positionTree(child, childCenterX, y + LEVEL_HEIGHT, `${nodeId}-${index}`)
    );
    
    currentX += childWidth + MIN_SIBLING_DISTANCE;
  });
  
  return {
    id: nodeId,
    label,
    type: astNode.type,
    x,
    y,
    children: positionedChildren,
  };
}

function renderTree(node: TreeNode, isFullscreen: boolean = false): JSX.Element {
  const colors = NODE_COLORS[node.type] || { bg: '#f8fafc', border: '#94a3b8', text: '#475569' };
  const scale = isFullscreen ? 1 : 0.8;
  
  return (
    <g key={node.id}>
      {/* Líneas a los hijos */}
      {node.children.map((child) => (
        <line
          key={`line-${node.id}-${child.id}`}
          x1={node.x}
          y1={node.y + NODE_HEIGHT / 2}
          x2={child.x}
          y2={child.y - NODE_HEIGHT / 2}
          stroke="#64748b"
          strokeWidth={2}
          markerEnd="url(#arrowhead)"
        />
      ))}
      
      {/* Nodo actual */}
      <g transform={`translate(${node.x - (NODE_WIDTH * scale) / 2}, ${node.y - (NODE_HEIGHT * scale) / 2})`}>
        <rect
          width={NODE_WIDTH * scale}
          height={NODE_HEIGHT * scale}
          rx={6}
          fill={colors.bg}
          stroke={colors.border}
          strokeWidth={2}
        />
        <text
          x={(NODE_WIDTH * scale) / 2}
          y={(NODE_HEIGHT * scale) / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={colors.text}
          fontSize={13 * scale}
          fontWeight="600"
        >
          {node.label}
        </text>
      </g>
      
      {/* Renderizar hijos recursivamente */}
      {node.children.map((child) => renderTree(child, isFullscreen))}
    </g>
  );
}

export function ASTViewer({ ast, isEmpty }: ASTViewerProps) {
  const [showFullScreen, setShowFullScreen] = useState(false);

  const treeData = useMemo(() => {
    if (!ast) return null;
    
    const totalWidth = calculateSubtreeWidth(ast);
    const rootX = totalWidth / 2 + 50;
    const rootY = 50;
    
    return positionTree(ast, rootX, rootY);
  }, [ast]);

  const svgDimensions = useMemo(() => {
    if (!treeData) return { width: 800, height: 600 };
    
    const findMaxDimensions = (node: TreeNode): { maxX: number; maxY: number } => {
      let maxX = node.x + NODE_WIDTH / 2 + 50;
      let maxY = node.y + NODE_HEIGHT / 2 + 50;
      
      node.children.forEach(child => {
        const childDims = findMaxDimensions(child);
        maxX = Math.max(maxX, childDims.maxX);
        maxY = Math.max(maxY, childDims.maxY);
      });
      
      return { maxX, maxY };
    };
    
    const { maxX, maxY } = findMaxDimensions(treeData);
    return { width: Math.max(800, maxX), height: Math.max(600, maxY) };
  }, [treeData]);

  if (isEmpty || !ast || !treeData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="h-5 w-5" />
            Árbol de Sintaxis Abstracta (AST)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-lg">
            <div className="text-center">
              <Network className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No hay AST para visualizar</p>
              <p className="text-sm mt-1">El árbol aparecerá después del análisis</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="relative">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Network className="h-5 w-5" />
            Árbol de Sintaxis Abstracta (AST)
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFullScreen(true)}
            className="flex items-center gap-2"
          >
            <Maximize2 className="h-4 w-4" />
            Ver Completo
          </Button>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg bg-white dark:bg-slate-900 overflow-auto">
            <svg
              width={svgDimensions.width}
              height={Math.min(600, svgDimensions.height)}
              className="mx-auto"
            >
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="10"
                  refX="9"
                  refY="3"
                  orient="auto"
                >
                  <polygon points="0 0, 10 3, 0 6" fill="#64748b" />
                </marker>
              </defs>
              {renderTree(treeData)}
            </svg>
          </div>
          
          {/* Leyenda */}
          <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <h3 className="text-sm font-semibold mb-3">Leyenda de tipos de nodo</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#dcfce7', border: '2px solid #16a34a' }} />
                <span>Números/Literales</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#dbeafe', border: '2px solid #2563eb' }} />
                <span>Variables</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#fef3c7', border: '2px solid #f59e0b' }} />
                <span>Operadores Arit.</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#e9d5ff', border: '2px solid #9333ea' }} />
                <span>Declaraciones</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#d1fae5', border: '2px solid #10b981' }} />
                <span>Print</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#fee2e2', border: '2px solid #dc2626' }} />
                <span>Comparaciones</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#e0e7ff', border: '2px solid #6366f1' }} />
                <span>Asignaciones</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f1f5f9', border: '2px solid #475569' }} />
                <span>Program</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modal Fullscreen */}
      {showFullScreen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-8">
          <div className="bg-white dark:bg-slate-900 rounded-lg w-full h-full flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Network className="h-6 w-6" />
                Árbol de Sintaxis Abstracta (AST) - Vista Completa
              </h2>
              <Button variant="outline" onClick={() => setShowFullScreen(false)}>
                Cerrar
              </Button>
            </div>
            <div className="flex-1 overflow-auto p-8">
              <svg
                width={svgDimensions.width}
                height={svgDimensions.height}
                className="mx-auto"
              >
                <defs>
                  <marker
                    id="arrowhead-full"
                    markerWidth="10"
                    markerHeight="10"
                    refX="9"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 10 3, 0 6" fill="#64748b" />
                  </marker>
                </defs>
                {renderTree(treeData, true)}
              </svg>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
