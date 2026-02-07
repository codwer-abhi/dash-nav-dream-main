import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DailyFunctionSheet = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Daily Function Sheet</h1>
      <Card>
        <CardHeader>
          <CardTitle>Function Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">View and manage daily function schedules.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default DailyFunctionSheet;
