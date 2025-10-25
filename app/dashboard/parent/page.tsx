import { requireRole } from "@/lib/auth-utils";
import { UserRole } from "@prisma/client";
import { db } from "@/lib/db";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Users, Trophy, TrendingUp, Plus } from "lucide-react";
import { signOut } from "@/auth";

const ParentDashboardPage = async () => {
  const session = await requireRole([UserRole.PARENT, UserRole.ADMIN]);

  const childProfiles = await db.childProfile.findMany({
    where: { parentId: session.user.id },
    include: {
      achievements: { take: 5, orderBy: { unlockedAt: "desc" } },
      trophies: { take: 5, orderBy: { earnedAt: "desc" } },
      gameHistory: { take: 5, orderBy: { startedAt: "desc" } },
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-primary mb-2">
              Parent Dashboard
            </h1>
            <p className="text-gray-600">
              Welcome back, {session.user.name}!
            </p>
          </div>
          <form
            action={async () => {
              "use server";
              await signOut();
            }}
          >
            <Button variant="outline" type="submit">
              Sign Out
            </Button>
          </form>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                Children
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{childProfiles.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                Total Trophies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {childProfiles.reduce((sum, child) => sum + child.trophies.length, 0)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                Total Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {childProfiles.reduce((sum, child) => sum + child.achievements.length, 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Children Profiles</CardTitle>
                <CardDescription>Manage your children&apos;s accounts and view their progress</CardDescription>
              </div>
              <Link href="/dashboard/parent/add-child">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Child
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {childProfiles.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">No children profiles yet</p>
                <p className="mb-4">Add your first child to get started!</p>
                <Link href="/dashboard/parent/add-child">
                  <Button>Add Child Profile</Button>
                </Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {childProfiles.map((child) => (
                  <Link key={child.id} href={`/dashboard/parent/child/${child.id}`}>
                    <Card className="game-card">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl">
                            {child.avatar || child.name.charAt(0)}
                          </div>
                          {child.name}
                        </CardTitle>
                        <CardDescription>
                          {child.age && `Age: ${child.age}`}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Trophies:</span>
                            <span className="font-semibold">{child.trophies.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Achievements:</span>
                            <span className="font-semibold">{child.achievements.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Games Played:</span>
                            <span className="font-semibold">{child.gameHistory.length}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ParentDashboardPage;
