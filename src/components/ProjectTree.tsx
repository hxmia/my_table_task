import { useState } from 'react';

interface TreeNodeData {
  id: string;
  label: string;
  icon?: string;
  children?: TreeNodeData[];
}

interface ProjectTreeProps {
  selectedBlockId: string;
  onSelectBlock: (id: string) => void;
}

const PROJECT_TREE: TreeNodeData = {
  id: 'root',
  label: 'my_project',
  children: [
    {
      id: 'my_plc_1',
      label: 'my_plc_1',
      icon: 'cpu',
      children: [
        {
          id: 'program_blocks',
          label: 'Program blocks',
          icon: 'folder',
          children: [
            { id: 'main', label: 'Main [OB1]', icon: 'block' },
          ],
        },
        { id: 'external_sources', label: 'External sources', icon: 'folder' },
        { id: 'watch_tables', label: 'Watch tables', icon: 'folder' },
        { id: 'system_blocks', label: 'System blocks', icon: 'folder' },
      ],
    },
  ],
};

const Icon = ({ type }: { type?: string }) => {
  const cls = 'w-4 h-4 flex-shrink-0';
  if (type === 'cpu') return <svg className={`${cls} text-[#00467F]`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M3 9h2m14 0h2M3 15h2m14 0h2M7 7h10a2 2 0 012 2v1a4 4 0 01-4 4H9a4 4 0 01-4-4V9a2 2 0 012-2zm0 0V5m0 2H5m4 0h6m0 0v2m0-2H9m4 0h6" /></svg>;
  if (type === 'folder') return <svg className={`${cls} text-[#0050AA]`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>;
  if (type === 'block') return <svg className={`${cls} text-[#1E6EC8]`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>;
  return <span className="w-4" />;
};

const TreeNode = ({
  node,
  depth,
  selectedId,
  onSelect,
}: {
  node: TreeNodeData;
  depth: number;
  selectedId: string;
  onSelect: (id: string) => void;
}) => {
  const [expanded, setExpanded] = useState(true);
  const isSelected = selectedId === node.id;
  const hasChildren = !!(node.children && node.children.length > 0);

  return (
    <div>
      <div
        className={node.id === 'root' || node.id === 'my_plc_1' ? 'tree-group-header' : 'tree-item'}
        style={{ paddingLeft: depth * 16 + (depth === 0 ? 8 : 0) }}
        onClick={() => {
          if (hasChildren) setExpanded((prev) => !prev);
          if (node.id !== 'root') onSelect(node.id);
        }}
      >
        {hasChildren ? (
          <span className="text-[10px] text-[#555] w-4 flex-shrink-0 text-center">
            {expanded ? '▼' : '▶'}
          </span>
        ) : (
          <span className="w-4" />
        )}
        <Icon type={node.icon} />
        <span className={`truncate ${isSelected && node.id !== 'root' ? 'font-semibold' : ''}`}>
          {node.label}
        </span>
      </div>
      {hasChildren && expanded && (
        <div>
          {node.children!.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const ProjectTree = ({ selectedBlockId, onSelectBlock }: ProjectTreeProps) => {
  return (
    <div className="w-52 flex-shrink-0 flex flex-col bg-[#F0F0F0] border-r border-[#C0C0C0] overflow-auto">
      <div className="flex items-center justify-between px-2 py-1.5 bg-[#E8E8E8] border-b border-[#C0C0C0] text-xs font-semibold text-[#00467F]">
        <span>Project</span>
        <button className="text-[#555] hover:text-[#00467F]">⋮</button>
      </div>
      <div className="py-1">
        <TreeNode node={PROJECT_TREE} depth={0} selectedId={selectedBlockId} onSelect={onSelectBlock} />
      </div>
    </div>
  );
};
