import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Patient } from "@/data/dummyData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { MessageCircle, Send } from "lucide-react";

export default function WhatsAppPage() {
  const { toast } = useToast();
  const { data: patients = [], isLoading } = useQuery({ queryKey: ["patients"], queryFn: api.getPatients });

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("");
  const [selectAll, setSelectAll] = useState(false);

  const toggleAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      setSelected(new Set(patients.map((p: Patient) => p.id)));
    } else {
      setSelected(new Set());
    }
  };

  const toggleOne = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
    setSelectAll(next.size === patients.length && patients.length > 0);
  };

  const handleSend = () => {
    if (selected.size === 0) {
      toast({ title: "No patients selected", variant: "destructive" });
      return;
    }
    if (!message.trim()) {
      toast({ title: "Message is empty", variant: "destructive" });
      return;
    }

    const selectedPatients = patients.filter((p: Patient) => selected.has(p.id));
    selectedPatients.forEach((p: Patient) => {
      // Modify regex/prefix based on your country code requirements
      const phone = p.phone.replace(/^0/, "91"); 
      const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank");
    });

    toast({ title: "WhatsApp Opened", description: `Opening ${selectedPatients.length} conversation(s).` });
  };

  if (isLoading) {
    return <p className="text-muted-foreground pt-8">Loading patient list...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Send Message to Patients</h1>
        <p className="page-subheader">Send WhatsApp messages to selected patients</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2"><MessageCircle className="h-4 w-4" /> Select Patients</CardTitle>
              <div className="flex items-center gap-2">
                <Checkbox id="selectAll" checked={selectAll} onCheckedChange={(c) => toggleAll(!!c)} disabled={patients.length === 0} />
                <Label htmlFor="selectAll" className="text-sm cursor-pointer">Select All</Label>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {patients.length === 0 ? (
               <p className="text-sm text-muted-foreground text-center py-4">No patients available.</p>
            ) : (
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {patients.map((p: Patient) => (
                  <label
                    key={p.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${selected.has(p.id) ? "bg-primary/5 border-primary/30" : "hover:bg-secondary"}`}
                  >
                    <Checkbox checked={selected.has(p.id)} onCheckedChange={() => toggleOne(p.id)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.phone}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Compose Message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Message</Label>
              <Textarea
                className="mt-1.5 min-h-[200px]"
                placeholder="Type your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{selected.size} patient(s) selected</p>
              <Button onClick={handleSend} className="gap-2" disabled={selected.size === 0}>
                <Send className="h-4 w-4" /> Send via WhatsApp
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}