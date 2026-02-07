import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PerformaInvoice = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Performa Invoice</h1>
      <Card>
        <CardHeader>
          <CardTitle>Generate Performa Invoice</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Create and manage performa invoices for customers.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PerformaInvoice;
