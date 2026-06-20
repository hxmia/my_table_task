interface LadderEditorProps {
  blockName: string;
}

const PlaceholderContact = ({ label }: { label: string }) => (
  <div className="flex flex-col items-center justify-center w-10 h-10 border-2 border-dashed border-[#AAA] rounded-sm bg-[#FAFAFA] text-[#AAA] text-[10px] cursor-pointer hover:border-[#0050AA] hover:text-[#0050AA] transition-colors">
    <span className="text-[14px] leading-none">—</span>
    <span className="text-[9px]">{label}</span>
  </div>
);

const Contact = ({ type, label, negated }: { type: 'nc' | 'no'; label: string; negated?: boolean }) => (
  <div className="relative flex flex-col items-center w-10 select-none">
    <div className={`w-10 h-10 border-2 ${type === 'no' ? 'border-[#000] bg-[#92D050]' : 'border-[#000] bg-[#92D050]'} rounded-sm flex items-center justify-center`}>
      <div className="text-[10px] font-semibold leading-tight text-center">{label}</div>
    </div>
    {negated && <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-3 h-[2px] bg-[#000]" />}
  </div>
);

const Coil = ({ label, negate }: { label: string; negate?: boolean }) => (
  <div className="relative flex items-center justify-center w-14 h-10">
    <div className={`w-10 h-8 border-2 border-[#000] ${negate ? 'bg-[#92D050]' : 'bg-[#92D050]'} rounded-sm flex items-center justify-center`}>
      <div className="text-[11px] font-semibold leading-tight text-center">{label}</div>
    </div>
    {negate && <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-3 h-[2px] bg-[#000]" />}
  </div>
);

const Rung = ({ network }: { network: { comment: string; elements: React.ReactNode[] } }) => (
  <div className="flex flex-col">
    <div className="network-header">
      <span className="network-label">Network {network.comment.split(' ')[1] ?? '?'}</span>
      <span className="text-[#555] text-xs">{network.comment}</span>
    </div>
    <div className="network-comment">
      {/* empty comment area */}
    </div>
    <div className="ladder-area flex flex-col">
      <div className="flex items-center gap-2 p-2 min-h-[56px] bg-white">
        {/* Left power rail */}
        <div className="w-4 flex-shrink-0">
          <div className="w-4 h-full border-l-[3px] border-r-[3px] border-[#000]" />
        </div>

        {/* Horizontal connectors */}
        <div className="flex flex-col gap-1 flex-1">
          <div className="h-[2px] bg-[#000] w-full" />
          <div className="h-[2px] bg-[#000] w-full" />
        </div>

        {/* Branch elements */}
        <div className="flex flex-col gap-1">
          {network.elements}
        </div>

        {/* Right power rail */}
        <div className="w-4 flex-shrink-0">
          <div className="w-4 h-full border-l-[3px] border-r-[3px] border-[#000]" />
        </div>
      </div>
    </div>
  </div>
);

const NETWORKS = [
  {
    comment: 'Network 1: Start/Stop Motor',
    elements: [
      <>
        <div key="r1" className="flex items-center gap-2">
          <Contact type="no" label="Start" />
          <div className="w-6 h-[2px] bg-[#000]" />
          <Contact type="no" label="Stop" negated />
          <div className="w-6 h-[2px] bg-[#000]" />
          <Coil label="Motor" />
        </div>
        <div className="h-[2px] bg-[#000] w-8 ml-4" />
      </>,
    ],
  },
  {
    comment: 'Network 2: Counter',
    elements: [
      <>
        <div key="r2" className="flex items-center gap-2">
          <Contact type="nc" label="Done" />
          <div className="w-6 h-[2px] bg-[#000]" />
          <PlaceholderContact label="CNT" />
          <div className="w-6 h-[2px] bg-[#000]" />
          <Coil label="Done" />
        </div>
        <div className="h-[2px] bg-[#000] w-8 ml-4" />
      </>,
    ],
  },
];

export const LadderEditor = ({ blockName }: LadderEditorProps) => {
  return (
    <div className="flex flex-col h-full">
      {/* Block title bar */}
      <div className="block-title-bar">
        <span className="text-xs font-semibold text-[#555]">Block:</span>
        <span className="block-title text-xs">{blockName}</span>
        <span className="text-[#888] text-xs ml-2">Path: Program blocks/{blockName}</span>
        <div className="ml-auto flex gap-1">
          <button className="tia-toolbar-btn text-xs">+ Network</button>
          <button className="tia-toolbar-btn text-xs">Compile</button>
        </div>
      </div>

      {/* Ladder networks */}
      <div className="flex-1 overflow-auto bg-[#F8F8F8]">
        {NETWORKS.map((nw, i) => (
          <Rung key={i} network={nw} />
        ))}
      </div>

      {/* Instruction palette (bottom) */}
      <div className="flex items-center gap-1 px-2 py-1.5 bg-[#E8E8E8] border-t border-[#C0C0C0] overflow-x-auto">
        <span className="text-[11px] text-[#555] mr-2 flex-shrink-0">Instructions:</span>
        {['Normally Open', 'Normally Closed', 'Output Coil', 'Counter', 'Timer', 'Compare'].map((ins) => (
          <button key={ins} className="tia-toolbar-btn text-[11px] whitespace-nowrap">
            {ins}
          </button>
        ))}
      </div>
    </div>
  );
};
