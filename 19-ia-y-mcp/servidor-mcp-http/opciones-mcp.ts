import type { McpModuleOptions, McpModuleStructure } from '@nestjs/mcp';

// Opciones del servidor MCP del vivero:
//  - se presenta como 'vivero', versión '1.0.0'
//  - atiende en la ruta /herramientas (no en /mcp)
export function opcionesMcp(): McpModuleOptions & McpModuleStructure {
  return {
    name: 'tienda',
    version: '0.0.1',
  };
}
