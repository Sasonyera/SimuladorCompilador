import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { Button } from "./ui/button";

interface ASTNode {
  type: string;
  value?: string;
  children?: ASTNode[];
}

interface ASTViewerProps {
  ast: ASTNode | null;
  isEmpty?: boolean;
}

interface NodePosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

const nodeTypeColors: Record<string, { bg: string; border: string; text: string }> = {
  Variable: { 
    bg: "bg-purple-50 dark:bg-purple-900/20", 
    border: "border-purple-400 dark:border-purple-500", 
    text: "text-purple-900 dark:text-purple-200" 
  },
  Identifier: {  // Alias para Variable
    bg: "bg-purple-50 dark:bg-purple-900/20", 
    border: "border-purple-400 dark:border-purple-500", 
    text: "text-purple-900 dark:text-purple-200" 
  },
  Number: { 
    bg: "bg-green-50 dark:bg-green-900/20", 
    border: "border-green-400 dark:border-green-500", 
    text: "text-green-900 dark:text-green-200" 
  },
  Literal: {  // Alias para Number
    bg: "bg-green-50 dark:bg-green-900/20", 
    border: "border-green-400 dark:border-green-500", 
    text: "text-green-900 dark:text-green-200" 
  },
  ArithmeticOperator: { 
    bg: "bg-blue-50 dark:bg-blue-900/20", 
    border: "border-blue-400 dark:border-blue-500", 
    text: "text-blue-900 dark:text-blue-200" 
  },
  LogicalOperator: { 
    bg: "bg-red-50 dark:bg-red-900/20", 
    border: "border-red-400 dark:border-red-500", 
    text: "text-red-900 dark:text-red-200" 
  },
  ComparisonOperator: { 
    bg: "bg-orange-50 dark:bg-orange-900/20", 
    border: "border-orange-400 dark:border-orange-500", 
    text: "text-orange-900 dark:text-orange-200" 
  },
  Assignment: { 
    bg: "bg-gray-50 dark:bg-gray-800/50", 
    border: "border-gray-400 dark:border-gray-500", 
    text: "text-gray-900 dark:text-gray-200" 
  },
  FunctionCall: { 
    bg: "bg-indigo-50 dark:bg-indigo-900/20", 
    border: "border-indigo-400 dark:border-indigo-500", 
    text: "text-indigo-900 dark:text-indigo-200" 
  },
  Program: {
    bg: "bg-slate-50 dark:bg-slate-900/20", 
    border: "border-slate-400 dark:border-slate-500", 
    text: "text-slate-900 dark:text-slate-200" 
  },
  VariableDeclaration: {
    bg: "bg-teal-50 dark:bg-teal-900/20", 
    border: "border-teal-400 dark:border-teal-500", 
    text: "text-teal-900 dark:text-teal-200" 
  },
};

interface TreeNodeProps {
  node: ASTNode;
  nodeId: string;
  onNodePosition: (id: string, position: NodePosition) => void;
}

function TreeNode({ node, nodeId, onNodePosition }: TreeNodeProps) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const [hasReported, setHasReported] = useState(false);
  const colors = nodeTypeColors[node.type] || { 
    bg: "bg-gray-50 dark:bg-gray-800/50", 
    border: "border-gray-400", 
    text: "text-gray-900 dark:text-gray-200" 
  };

  useEffect(() => {
    if (nodeRef.current && !hasReported) {
      // Use requestAnimationFrame to ensure layout is complete
      requestAnimationFrame(() => {
        if (nodeRef.current) {
          const rect = nodeRef.current.getBoundingClientRect();
          const parent = nodeRef.current.offsetParent as HTMLElement;
          const parentRect = parent?.getBoundingClientRect();
          
          onNodePosition(nodeId, {
            x: rect.left - (parentRect?.left || 0) + rect.width / 2,
            y: rect.top - (parentRect?.top || 0) + rect.height / 2,
            width: rect.width,
            height: rect.height,
          });
          setHasReported(true);
        }
      });
    }
  }, [nodeId, onNodePosition, hasReported]);

  return (
    <div className="flex flex-col items-center">
      <div
        ref={nodeRef}
        className={`
          px-4 py-3 rounded-lg border-2 ${colors.bg} ${colors.border} ${colors.text}
          min-w-[140px] text-center shadow-sm
        `}
      >
        <div className="text-xs font-semibold uppercase tracking-wide opacity-70">{node.type}</div>
        {node.value && (
          <div className="mt-1 text-lg font-bold">{node.value}</div>
        )}
      </div>

      {node.children && node.children.length > 0 && (
        <div className="mt-12 flex gap-8">
          {node.children.map((child, index) => (
            <TreeNode
              key={index}
              node={child}
              nodeId={`${nodeId}-${index}`}
              onNodePosition={onNodePosition}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function ASTViewer({ ast, isEmpty }: ASTViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodePositions, setNodePositions] = useState<Record<string, NodePosition>>({});
  const [svgSize, setSvgSize] = useState({ width: 0, height: 0 });
  const [showFullView, setShowFullView] = useState(false);

  const handleNodePosition = useCallback((id: string, position: NodePosition) => {
    setNodePositions((prev) => {
      // Only update if position has changed
      const existingPos = prev[id];
      if (existingPos && 
          existingPos.x === position.x && 
          existingPos.y === position.y && 
          existingPos.width === position.width && 
          existingPos.height === position.height) {
        return prev;
      }
      return { ...prev, [id]: position };
    });
  }, []);

  useEffect(() => {
    // Reset positions when AST changes
    setNodePositions({});
  }, [ast]);

  useEffect(() => {
    if (containerRef.current) {
      const updateSize = () => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          setSvgSize({ width: rect.width, height: rect.height });
        }
      };
      
      // Initial size update with delay to ensure DOM is ready
      const timer = setTimeout(updateSize, 100);
      
      const resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(containerRef.current);
      
      return () => {
        clearTimeout(timer);
        resizeObserver.disconnect();
      };
    }
  }, [ast]);

  if (isEmpty || !ast) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-lg">
        <div className="text-center">
          <p>No hay AST para mostrar</p>
          <p className="text-sm mt-1">El árbol aparecerá después del análisis sintáctico</p>
        </div>
      </div>
    );
  }

  const renderConnections = () => {
    const connections: JSX.Element[] = [];
    
    const addConnections = (parentId: string, node: ASTNode) => {
      if (node.children && node.children.length > 0) {
        node.children.forEach((child, index) => {
          const childId = `${parentId}-${index}`;
          const parentPos = nodePositions[parentId];
          const childPos = nodePositions[childId];

          if (parentPos && childPos) {
            // Calculate connection points
            const x1 = parentPos.x;
            const y1 = parentPos.y + parentPos.height / 2;
            const x2 = childPos.x;
            const y2 = childPos.y - childPos.height / 2;

            // Create a smooth curved path
            const midY = (y1 + y2) / 2;

            connections.push(
              <path
                key={`${parentId}-${childId}`}
                d={`M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`}
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                className="text-border"
                markerEnd="url(#arrowhead)"
              />
            );
          }

          addConnections(childId, child);
        });
      }
    };

    if (ast) {
      addConnections("root", ast);
    }

    return connections;
  };

  return (
    <div className="space-y-6">
      {/* Header con botón Ver Completo */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span className="font-semibold">Árbol de Sintaxis Abstracta (AST)</span>
        </div>
        
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => setShowFullView(!showFullView)}
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-4 w-4 mr-2" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" 
            />
          </svg>
          {showFullView ? 'Ver Árbol Visual' : 'Ver Completo'}
        </Button>
      </div>

      {/* Vista Completa (Modal) */}
      {showFullView && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setShowFullView(false)}
        >
          <div 
            className="bg-card border rounded-lg shadow-2xl max-w-6xl w-full max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del modal */}
            <div className="flex items-center justify-between p-4 border-b">
              <div>
                <h2 className="text-lg font-semibold">AST Completo</h2>
                <p className="text-sm text-muted-foreground">
                  Vista completa del árbol de sintaxis abstracta
                </p>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowFullView(false)}
              >
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  className="h-5 w-5" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M6 18L18 6M6 6l12 12" 
                  />
                </svg>
              </Button>
            </div>
            
            {/* Contenido del modal - Árbol escalado */}
            <div className="flex-1 overflow-auto p-6 bg-muted/30">
              <div className="transform-gpu" style={{ transform: 'scale(0.8)', transformOrigin: 'top center' }}>
                <div ref={containerRef} className="relative inline-block min-w-full">
                  {/* SVG for connections */}
                  <svg
                    className="absolute top-0 left-0 pointer-events-none"
                    width={svgSize.width}
                    height={svgSize.height}
                    style={{ position: 'absolute', top: 0, left: 0 }}
                  >
                    <defs>
                      <marker
                        id="arrowhead-full"
                        markerWidth="10"
                        markerHeight="10"
                        refX="5"
                        refY="3"
                        orient="auto"
                        className="text-border"
                      >
                        <polygon
                          points="0 0, 6 3, 0 6"
                          fill="currentColor"
                          className="text-border"
                        />
                      </marker>
                    </defs>
                    {renderConnections()}
                  </svg>

                  {/* Tree nodes */}
                  <div className="relative pt-4">
                    <TreeNode node={ast} nodeId="root" onNodePosition={handleNodePosition} />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Footer con JSON */}
            <div className="border-t p-4">
              <details className="cursor-pointer">
                <summary className="font-semibold mb-2">Ver como JSON</summary>
                <div className="bg-slate-950 text-green-400 p-4 rounded-lg overflow-auto max-h-60">
                  <pre className="text-xs font-mono">
                    {JSON.stringify(ast, null, 2)}
                  </pre>
                </div>
              </details>
            </div>
          </div>
        </div>
      )}

      <div className="border rounded-lg p-8 bg-card min-h-[400px] overflow-auto relative">
        <div ref={containerRef} className="relative inline-block min-w-full">
          {/* SVG for connections */}
          <svg
            className="absolute top-0 left-0 pointer-events-none"
            width={svgSize.width}
            height={svgSize.height}
            style={{ position: 'absolute', top: 0, left: 0 }}
          >
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="10"
                refX="5"
                refY="3"
                orient="auto"
                className="text-border"
              >
                <polygon
                  points="0 0, 6 3, 0 6"
                  fill="currentColor"
                  className="text-border"
                />
              </marker>
            </defs>
            {renderConnections()}
          </svg>

          {/* Tree nodes */}
          <div className="relative pt-4">
            <TreeNode node={ast} nodeId="root" onNodePosition={handleNodePosition} />
          </div>
        </div>
      </div>
      
      <div className="border rounded-lg p-4 bg-muted/50">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span>Leyenda de tipos de nodo</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.entries(nodeTypeColors).map(([type, colors]) => (
            <div key={type} className="flex items-center gap-2">
              <div className={`w-4 h-4 rounded border-2 ${colors.bg} ${colors.border}`} />
              <span className="text-sm">{type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
