import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const InquiryFollowUp = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Inquiry Follow Up</h1>
      <Card>
        <CardHeader>
          <CardTitle>Track Inquiries</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Follow up on customer inquiries and track their status.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default InquiryFollowUp;
