import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CashierReport = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Cashier Report</h1>
      <Card>
        <CardHeader>
          <CardTitle>Daily Cashier Report</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">View detailed cashier reports and transactions.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default CashierReport;
