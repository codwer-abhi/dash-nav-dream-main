import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SalesRegister = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Sales Register</h1>
      <Card>
        <CardHeader>
          <CardTitle>View Sales Register</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Comprehensive sales register with all transactions.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default SalesRegister;
