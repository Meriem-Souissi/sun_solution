import VariatorCompatibility from "./components/VariatorCompatibility";
import VariatorOrderSection from "./components/VariatorOrderSection";

export default function SimulatorPage() {
  return (
    <div className="py-12 px-5 sm:px-8 max-w-290 mx-auto space-y-8">
      <VariatorCompatibility />
      <VariatorOrderSection />
    </div>
  );
}
