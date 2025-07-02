import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Building2, Users, Crown, Shield, Mail, Plus, 
  Check, X, Clock, Settings, CreditCard, UserPlus 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Account {
  id: number;
  name: string;
  slug: string;
  subscriptionTier: "free" | "pro" | "enterprise";
  subscriptionStatus: string;
  maxUsers: number;
  maxRooms: number;
  maxPlants: number;
  billingEmail: string;
  isActive: boolean;
  createdAt: string;
}

interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

interface Invitation {
  id: number;
  email: string;
  role: string;
  createdAt: string;
  expiresAt: string;
  acceptedAt?: string;
}

const SUBSCRIPTION_FEATURES = {
  free: {
    name: "Free",
    price: "$0",
    features: ["1 Admin", "2 Rooms", "100 Plants", "Basic Analytics"],
    color: "bg-gray-100 text-gray-800",
  },
  pro: {
    name: "Pro",
    price: "$49",
    features: ["5 Users", "10 Rooms", "1,000 Plants", "AI Assistant", "Advanced Analytics"],
    color: "bg-blue-100 text-blue-800",
  },
  enterprise: {
    name: "Enterprise", 
    price: "$199",
    features: ["Unlimited Users", "Unlimited Rooms", "99,999 Plants", "API Access", "White-label"],
    color: "bg-purple-100 text-purple-800",
  },
};

const USER_ROLES = [
  { value: "account_admin", label: "Account Admin", icon: Crown },
  { value: "grower", label: "Grower", icon: Users },
  { value: "qa", label: "Quality Assurance", icon: Shield },
  { value: "trimmer", label: "Trimmer", icon: Settings },
  { value: "viewer", label: "Viewer", icon: Users },
];

export default function AccountSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  
  // Mock account ID - in real app this would come from auth context
  const accountId = 1;

  // Fetch account data
  const { data: account, isLoading: accountLoading } = useQuery<Account>({
    queryKey: [`/api/accounts/${accountId}`],
  });

  // Fetch users in account
  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: [`/api/accounts/${accountId}/users`],
  });

  // Fetch pending invitations
  const { data: invitations = [] } = useQuery<Invitation[]>({
    queryKey: [`/api/accounts/${accountId}/invitations`],
  });

  // Update subscription mutation
  const updateSubscription = useMutation({
    mutationFn: async (tier: "free" | "pro" | "enterprise") => {
      const response = await fetch(`/api/accounts/${accountId}/subscription`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      });
      if (!response.ok) throw new Error("Failed to update subscription");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/accounts/${accountId}`] });
      toast({ title: "Subscription updated successfully!" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to update subscription", description: error.message, variant: "destructive" });
    },
  });

  // Send invitation mutation
  const sendInvitation = useMutation({
    mutationFn: async (data: { email: string; role: string }) => {
      const response = await fetch(`/api/accounts/${accountId}/invitations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, invitedBy: 1 }), // Mock inviter ID
      });
      if (!response.ok) throw new Error("Failed to send invitation");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/accounts/${accountId}/invitations`] });
      setIsInviteDialogOpen(false);
      toast({ title: "Invitation sent successfully!" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to send invitation", description: error.message, variant: "destructive" });
    },
  });

  const handleInviteSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    sendInvitation.mutate({
      email: formData.get("email") as string,
      role: formData.get("role") as string,
    });
  };

  if (accountLoading) return <div>Loading account settings...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Building2 className="h-8 w-8 text-green-600" />
            Account Settings
          </h1>
          <p className="text-gray-600">
            Manage your account, team members, and subscription settings
          </p>
        </div>

        <Tabs defaultValue="account" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="account">Account Info</TabsTrigger>
            <TabsTrigger value="users">Team Members</TabsTrigger>
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>

          {/* Account Information Tab */}
          <TabsContent value="account" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Information</CardTitle>
                <CardDescription>
                  Basic account details and settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="accountName">Account Name</Label>
                    <Input id="accountName" defaultValue={account?.name} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accountSlug">Account Slug</Label>
                    <Input id="accountSlug" defaultValue={account?.slug} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="billingEmail">Billing Email</Label>
                    <Input id="billingEmail" type="email" defaultValue={account?.billingEmail} />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Status</Label>
                    <div className="flex items-center gap-2">
                      <Badge variant={account?.isActive ? "default" : "destructive"}>
                        {account?.isActive ? "Active" : "Suspended"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="text-2xl font-bold text-green-700">{users.length}</div>
                    <div className="text-sm text-green-600">Active Users</div>
                    <div className="text-xs text-gray-500">of {account?.maxUsers} allowed</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="text-2xl font-bold text-blue-700">{account?.maxRooms}</div>
                    <div className="text-sm text-blue-600">Rooms Allowed</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="text-2xl font-bold text-purple-700">{account?.maxPlants}</div>
                    <div className="text-sm text-purple-600">Plants Allowed</div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button>Save Changes</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Team Members Tab */}
          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Team Members</CardTitle>
                  <CardDescription>
                    Manage users and their permissions
                  </CardDescription>
                </div>
                <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Invite Member
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <form onSubmit={handleInviteSubmit}>
                      <DialogHeader>
                        <DialogTitle>Invite Team Member</DialogTitle>
                        <DialogDescription>
                          Send an invitation to join your account
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="email">Email Address</Label>
                          <Input id="email" name="email" type="email" required />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="role">Role</Label>
                          <Select name="role" required>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                            <SelectContent>
                              {USER_ROLES.map((role) => (
                                <SelectItem key={role.value} value={role.value}>
                                  <div className="flex items-center gap-2">
                                    <role.icon className="h-4 w-4" />
                                    {role.label}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={sendInvitation.isPending}>
                          {sendInvitation.isPending ? "Sending..." : "Send Invitation"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {user.firstName?.[0] || user.username[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium">{user.firstName ? `${user.firstName} ${user.lastName}` : user.username}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">{user.role.replace("_", " ")}</Badge>
                        <div className="flex items-center gap-1">
                          <div className={`h-2 w-2 rounded-full ${user.isActive ? "bg-green-500" : "bg-gray-400"}`} />
                          <span className="text-sm text-gray-500">{user.isActive ? "Active" : "Inactive"}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {invitations.length > 0 && (
                  <>
                    <Separator className="my-6" />
                    <div>
                      <h3 className="font-medium text-gray-900 mb-4">Pending Invitations</h3>
                      <div className="space-y-3">
                        {invitations.map((invitation) => (
                          <div key={invitation.id} className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <div className="flex items-center gap-3">
                              <Mail className="h-5 w-5 text-yellow-600" />
                              <div>
                                <div className="font-medium">{invitation.email}</div>
                                <div className="text-sm text-gray-500">Invited as {invitation.role.replace("_", " ")}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-yellow-600" />
                              <span className="text-sm text-yellow-600">Pending</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Subscription Tab */}
          <TabsContent value="subscription" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(SUBSCRIPTION_FEATURES).map(([tier, details]) => (
                <Card key={tier} className={`${account?.subscriptionTier === tier ? "ring-2 ring-green-500" : ""}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{details.name}</CardTitle>
                      {account?.subscriptionTier === tier && (
                        <Badge variant="default">Current</Badge>
                      )}
                    </div>
                    <div className="text-3xl font-bold">{details.price}<span className="text-lg text-gray-500">/mo</span></div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-2">
                      {details.features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button 
                      className="w-full" 
                      variant={account?.subscriptionTier === tier ? "outline" : "default"}
                      disabled={account?.subscriptionTier === tier || updateSubscription.isPending}
                      onClick={() => updateSubscription.mutate(tier as "free" | "pro" | "enterprise")}
                    >
                      {account?.subscriptionTier === tier ? "Current Plan" : `Upgrade to ${details.name}`}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Billing Tab */}
          <TabsContent value="billing" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Billing Information
                </CardTitle>
                <CardDescription>
                  Manage your billing details and payment methods
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Alert>
                  <AlertDescription>
                    Billing integration with Stripe would be implemented here for production use.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}