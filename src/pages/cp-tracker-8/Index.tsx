import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AlertTriangle, CheckCircle2, Clock, Search, Eye, Building2, FileWarning, CalendarClock } from "lucide-react";

type Status = "On Track" | "At Risk" | "Blocked" | "Complete";

interface Deliverable {
  id: string;
  name: string;
  owner: string;
  due: string;
  status: Status;
}

interface CP {
  id: string;
  name: string;
  contractor: string;
  drawdownDate: string;
  belfiusCondition: string;
  conditionMet: boolean;
  overallStatus: Status;
  progress: number;
  deliverables: Deliverable[];
}

const CPS: CP[] = [
  {
    id: "CP-01",
    name: "Foundation Works",
    contractor: "Socogetra NV",
    drawdownDate: "2025-08-15",
    belfiusCondition: "Structural engineer sign-off required",
    conditionMet: false,
    overallStatus: "Blocked",
    progress: 65,
    deliverables: [
      { id: "D1", name: "Concrete pour certificate", owner: "Legal", due: "2025-07-20", status: "Complete" },
      { id: "D2", name: "Structural engineer report", owner: "Engineering", due: "2025-07-28", status: "Blocked" },
      { id: "D3", name: "Insurance endorsement", owner: "Finance", due: "2025-08-01", status: "At Risk" }
    ]
  },
  {
    id: "CP-02",
    name: "Steel Frame Erection",
    contractor: "Mabec Construct",
    drawdownDate: "2025-09-30",
    belfiusCondition: "Progress certificate ≥70% from quantity surveyor",
    conditionMet: false,
    overallStatus: "At Risk",
    progress: 48,
    deliverables: [
      { id: "D4", name: "QS interim valuation", owner: "PM", due: "2025-09-10", status: "At Risk" },
      { id: "D5", name: "Weld inspection records", owner: "Engineering", due: "2025-09-05", status: "On Track" },
      { id: "D6", name: "Health & safety audit", owner: "Legal", due: "2025-09-15", status: "On Track" }
    ]
  },
  {
    id: "CP-03",
    name: "Façade & Cladding",
    contractor: "Geveltech BV",
    drawdownDate: "2025-11-14",
    belfiusCondition: "Architect practical completion letter",
    conditionMet: false,
    overallStatus: "On Track",
    progress: 20,
    deliverables: [
      { id: "D7", name: "Shop drawings approved", owner: "PM", due: "2025-10-01", status: "On Track" },
      { id: "D8", name: "Material delivery confirmation", owner: "PM", due: "2025-10-15", status: "On Track" },
      { id: "D9", name: "Architect completion letter", owner: "Legal", due: "2025-11-05", status: "On Track" }
    ]
  },
  {
    id: "CP-04",
    name: "MEP Rough-In",
    contractor: "Instalec SA",
    drawdownDate: "2025-10-20",
    belfiusCondition: "Building permit amendment confirmed",
    conditionMet: true,
    overallStatus: "On Track",
    progress: 35,
    deliverables: [
      { id: "D10", name: "Permit amendment letter", owner: "Legal", due: "2025-09-20", status: "Complete" },
      { id: "D11", name: "Coordination drawings", owner: "Engineering", due: "2025-09-25", status: "On Track" },
      { id: "D12", name: "Subcontractor warranties", owner: "Finance", due: "2025-10-10", status: "On Track" }
    ]
  },
  {
    id: "CP-05",
    name: "Fit-Out Phase A",
    contractor: "Interiorex NV",
    drawdownDate: "2026-01-10",
    belfiusCondition: "Signed handover protocol from GC",
    conditionMet: false,
    overallStatus: "On Track",
    progress: 5,
    deliverables: [
      { id: "D13", name: "Interior design sign-off", owner: "PM", due: "2025-11-30", status: "On Track" },
      { id: "D14", name: "GC handover protocol", owner: "Legal", due: "2025-12-15", status: "On Track" }
    ]
  }
];

const statusColor: Record<Status, string> = {
  "On Track": "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
  "At Risk": "bg-amber-500/15 text-amber-600 border-amber-500/30",
  "Blocked": "bg-destructive/15 text-destructive border-destructive/30",
  "Complete": "bg-primary/15 text-primary border-primary/30"
};

const StatusIcon = ({ s }: { s: Status }) => {
  if (s === "Complete") return <CheckCircle2 className="w-4 h-4 text-primary" />;
  if (s === "Blocked") return <AlertTriangle className="w-4 h-4 text-destructive" />;
  if (s === "At Risk") return <FileWarning className="w-4 h-4 text-amber-500" />;
  return <Clock className="w-4 h-4 text-emerald-500" />;
};

export default function CpTracker() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selected, setSelected] = useState<CP | null>(null);

  const filtered = useMemo(() => {
    return CPS.filter(cp => {
      const matchSearch = cp.name.toLowerCase().includes(search.toLowerCase()) ||
        cp.contractor.toLowerCase().includes(search.toLowerCase()) ||
        cp.id.toLowerCase().includes(search.toLowerCase());
      if (activeTab === "at-risk") return matchSearch && (cp.overallStatus === "At Risk" || cp.overallStatus === "Blocked");
      if (activeTab === "blocked") return matchSearch && cp.overallStatus === "Blocked";
      return matchSearch;
    });
  }, [search, activeTab]);

  const kpiBlocked = CPS.filter(c => c.overallStatus === "Blocked").length;
  const kpiAtRisk = CPS.filter(c => c.overallStatus === "At Risk").length;
  const kpiConditionsMissing = CPS.filter(c => !c.conditionMet).length;
  const kpiNextDrawdown = CPS.filter(c => c.overallStatus !== "Complete")
    .sort((a, b) => a.drawdownDate.localeCompare(b.drawdownDate))[0]?.drawdownDate ?? "—";

  return (
    <div className="p-6 space-y-6 bg-background min-h-screen">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2"><Building2 className="w-6 h-6 text-primary" /> CP Milestone & Drawdown Tracker</h1>
        <p className="text-muted-foreground mt-1">Single source of truth for Construction Package milestones, Belfius conditions, and contractor deliverables.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Blocked CPs</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-destructive">{kpiBlocked}</p><p className="text-xs text-muted-foreground mt-1">Require immediate action</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">At Risk CPs</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-amber-500">{kpiAtRisk}</p><p className="text-xs text-muted-foreground mt-1">Deadline pressure flagged</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Belfius Conditions Open</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-foreground">{kpiConditionsMissing}</p><p className="text-xs text-muted-foreground mt-1">Financing conditions unmet</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1"><CalendarClock className="w-3 h-3" /> Next Drawdown</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-primary">{kpiNextDrawdown}</p><p className="text-xs text-muted-foreground mt-1">Earliest pending date</p></CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search CP, contractor…" value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">All ({CPS.length})</TabsTrigger>
            <TabsTrigger value="at-risk">At Risk / Blocked</TabsTrigger>
            <TabsTrigger value="blocked">Blocked Only</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card className="bg-card border-border">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wide">
                  <th className="text-left px-4 py-3">CP</th>
                  <th className="text-left px-4 py-3">Contractor</th>
                  <th className="text-left px-4 py-3">Drawdown</th>
                  <th className="text-left px-4 py-3">Progress</th>
                  <th className="text-left px-4 py-3">Belfius Condition</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-10 text-muted-foreground">No construction packages match your filter.</td></tr>
                )}
                {filtered.map(cp => (
                  <tr key={cp.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-foreground">{cp.id}</div>
                      <div className="text-muted-foreground text-xs">{cp.name}</div>
                    </td>
                    <td className="px-4 py-3 text-foreground">{cp.contractor}</td>
                    <td className="px-4 py-3 text-foreground">{cp.drawdownDate}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${cp.progress}%` }} />
                        </div>
                        <span className="text-xs text-muted-foreground">{cp.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {cp.conditionMet ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />}
                        <span className="text-xs text-muted-foreground line-clamp-1 max-w-[180px]">{cp.belfiusCondition}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={`text-xs font-medium ${statusColor[cp.overallStatus]}`}>{cp.overallStatus}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="ghost" onClick={() => setSelected(cp)}><Eye className="w-4 h-4 mr-1" />Details</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl bg-background border-border">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-foreground">
                  <Building2 className="w-5 h-5 text-primary" />
                  {selected.id} — {selected.name}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-muted/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground">Contractor</p>
                    <p className="font-medium text-foreground">{selected.contractor}</p>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground">Bank Drawdown Date</p>
                    <p className="font-medium text-foreground">{selected.drawdownDate}</p>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-3 col-span-2">
                    <p className="text-xs text-muted-foreground mb-1">Belfius Financing Condition</p>
                    <div className="flex items-center gap-2">
                      {selected.conditionMet ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertTriangle className="w-4 h-4 text-destructive" />}
                      <p className="text-sm text-foreground">{selected.belfiusCondition}</p>
                      <Badge variant="outline" className={selected.conditionMet ? statusColor["Complete"] : statusColor["Blocked"]}>{selected.conditionMet ? "Met" : "Not Met"}</Badge>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground mb-2">Contractor Deliverables</p>
                  <div className="space-y-2">
                    {selected.deliverables.map(d => (
                      <div key={d.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 bg-card">
                        <div className="flex items-center gap-2">
                          <StatusIcon s={d.status} />
                          <div>
                            <p className="text-sm text-foreground font-medium">{d.name}</p>
                            <p className="text-xs text-muted-foreground">Owner: {d.owner} · Due: {d.due}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className={`text-xs ${statusColor[d.status]}`}>{d.status}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
