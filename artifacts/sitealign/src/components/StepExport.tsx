import { TestPit } from "@/lib/storage";
import { Download, Copy, RotateCcw } from "lucide-react";

export function StepExport({
  testPits,
  onClear
}: {
  testPits: TestPit[];
  onClear: () => void;
}) {
  
  const generateCSV = () => {
    let csv = "Label,Latitude,Longitude\n";
    testPits.forEach(pit => {
      csv += `"${pit.label}",${pit.latLng.lat.toFixed(6)},${pit.latLng.lng.toFixed(6)}\n`;
    });
    return csv;
  };

  const handleDownload = () => {
    const csv = generateCSV();
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sitealign_export.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    const csv = generateCSV();
    navigator.clipboard.writeText(csv)
      .then(() => alert("Copied to clipboard!"))
      .catch(err => console.error("Copy failed", err));
  };

  const handleClear = () => {
    if (confirm("Are you sure you want to clear all data and start over?")) {
      onClear();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center mb-2">
        <h2 className="text-xl font-bold">Export Data</h2>
        <p className="text-muted-foreground text-sm">Save your extracted coordinates.</p>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden flex flex-col">
        <div className="bg-muted p-3 border-b border-border flex justify-between items-center">
          <h3 className="font-semibold text-sm">Saved Locations ({testPits.length})</h3>
        </div>
        
        {testPits.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">
            No test pits extracted yet. Go back to step 5 to add some.
          </div>
        ) : (
          <div className="max-h-[40vh] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 sticky top-0">
                <tr>
                  <th className="px-4 py-2 font-medium">Label</th>
                  <th className="px-4 py-2 font-medium">Lat</th>
                  <th className="px-4 py-2 font-medium">Lng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {testPits.map(pit => (
                  <tr key={pit.id} className="hover:bg-muted/30">
                    <td className="px-4 py-2 font-medium">{pit.label}</td>
                    <td className="px-4 py-2 font-mono">{pit.latLng.lat.toFixed(5)}</td>
                    <td className="px-4 py-2 font-mono">{pit.latLng.lng.toFixed(5)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleCopy}
          disabled={testPits.length === 0}
          className="flex-1 bg-secondary text-secondary-foreground py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-secondary/90 disabled:opacity-50"
        >
          <Copy className="w-5 h-5" />
          Copy CSV
        </button>
        <button
          onClick={handleDownload}
          disabled={testPits.length === 0}
          className="flex-1 bg-primary text-primary-foreground py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-50"
        >
          <Download className="w-5 h-5" />
          Download
        </button>
      </div>
      
      <div className="mt-8 pt-6 border-t border-border flex justify-center">
        <button
          onClick={handleClear}
          className="text-destructive flex items-center gap-2 font-medium hover:text-destructive/80 p-2"
        >
          <RotateCcw className="w-4 h-4" />
          Start Over (Clear All)
        </button>
      </div>
    </div>
  );
}