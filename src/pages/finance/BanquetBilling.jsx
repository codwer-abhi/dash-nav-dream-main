import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const BanquetBilling = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Banquet Billing</h1>
      <Card>
        <CardHeader>
          <CardTitle>Manage Banquet Billing</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Create and manage banquet billing for events and functions.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default BanquetBilling;
