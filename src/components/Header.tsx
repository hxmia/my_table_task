const ToolbarBtn = ({ children, active }: { children: React.ReactNode; active?: boolean }) => (
  <button className={`tia-toolbar-btn ${active ? 'active' : ''}`}>{children}</button>
);

const ToolbarDivider = () => <span style={{ width: 1, height: 20, background: '#C0C0C0', margin: '0 2px' }} />;

export const Header = () => {
  return (
    <header>
      {/* Menu bar */}
      <div className="flex items-center bg-[#00467F] text-white text-xs px-1 py-0.5 gap-0.5 select-none">
        {['File', 'Edit', 'View', 'Project', 'PLC', 'Edit(Block)', 'Online', 'Tools', 'Window', 'Help'].map((m) => (
          <button key={m} className="px-2 py-0.5 rounded hover:bg-[#0050AA] transition-colors">{m}</button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center bg-[#E8E8E8] border-b border-[#C0C0C0] px-1 py-1 gap-0.5">
        <ToolbarBtn>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
          Save All
        </ToolbarBtn>
        <ToolbarBtn>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Compile
        </ToolbarBtn>
        <ToolbarBtn active>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
          Download
        </ToolbarBtn>
        <ToolbarDivider />
        <ToolbarBtn>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
          Go To
        </ToolbarBtn>
        <ToolbarDivider />
        <ToolbarBtn>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Add Block
        </ToolbarBtn>
        <ToolbarBtn>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Add Watch Table
        </ToolbarBtn>
        <ToolbarDivider />
        <ToolbarBtn>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          Go To Communication
        </ToolbarBtn>

        {/* Right side: project info */}
        <div className="ml-auto flex items-center gap-2 text-xs text-[#555] mr-2">
          <span className="font-semibold">my_project</span>
          <span className="text-[#999]">|</span>
          <span>my_plc_1</span>
        </div>
      </div>
    </header>
  );
};
