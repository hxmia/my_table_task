import { Header } from './components/Header';
import { VariableTable } from './components/VariableTable';
import { StatusBar } from './components/StatusBar';

export default function App() {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header />
      <main className="flex-1 overflow-hidden">
        <VariableTable />
      </main>
      <StatusBar blockName="Variable Table" />
    </div>
  );
}
