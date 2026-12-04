import type { McpModuleOptions, McpModuleStructure } from '@nestjs/mcp';

// Options of the nursery's MCP server:
//  - it introduces itself as 'vivero', version '1.0.0'
//  - it serves at the /herramientas route (not /mcp)
export function opcionesMcp(): McpModuleOptions & McpModuleStructure {
  return {
    name: 'vivero',
    version: '1.0.0',
    path: 'herramientas',
  };
}
