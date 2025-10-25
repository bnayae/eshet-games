import { requireAuth } from "@/lib/auth-utils";
import { db } from "@/lib/db";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Trophy, Star, Gamepad2 } from "lucide-react";
import { signOut } from "@/auth";

const ChildDashboardPage = async () => {
  const session = await requireAuth();

  const childProfile = await db.childProfile.findFirst({
    where: { userId: session.user.id },
    include: {
      achievements: { take: 10, orderBy: { unlockedAt: "desc" } },
      trophies: { take: 10, orderBy: { earnedAt: "desc" } },
      gameHistory: { take: 5, orderBy: { startedAt: "desc" }, include: { game: true } },
      preferences: true,
    },
  });

  const availableGames = await db.game.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-100 via-purple-100 to-blue-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-5xl font-bold text-primary mb-2">
              Hi, {childProfile?.name || session.user.name}! 👋
            </h1>
            <p className="text-xl text-gray-700">
              Ready to play and learn?
            </p>
          </div>
          <form
            action={async () => {
              "use server";
              await signOut();
            }}
          >
            <Button variant="outline" type="submit">
              Exit
            </Button>
          </form>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-yellow-100 to-yellow-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-600" />
                My Trophies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-yellow-700">
                {childProfile?.trophies.length || 0}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-100 to-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-6 h-6 text-purple-600" />
                Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-purple-700">
                {childProfile?.achievements.length || 0}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-100 to-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gamepad2 className="w-6 h-6 text-blue-600" />
                Games Played
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-blue-700">
                {childProfile?.gameHistory.length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-3xl">Choose a Game</CardTitle>
            <CardDescription className="text-lg">Pick a game to start playing!</CardDescription>
          </CardHeader>
          <CardContent>
            {availableGames.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Gamepad2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">No games available yet!</p>
                <p className="text-sm">Check back soon for new games.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {availableGames.map((game) => (
                  <Link key={game.id} href={`/games/${game.id}`}>
                    <Card className="game-card h-full">
                      <CardHeader>
                        <div className="w-full h-32 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-lg mb-3 flex items-center justify-center text-5xl">
                          🎮
                        </div>
                        <CardTitle className="text-xl">{game.name}</CardTitle>
                        <CardDescription className="line-clamp-2">
                          {game.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex gap-2 flex-wrap">
                          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                            {game.category}
                          </span>
                          {game.isMultiplayer && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                              Multiplayer
                            </span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {childProfile && childProfile.trophies.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Recent Trophies 🏆</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {childProfile.trophies.slice(0, 5).map((trophy) => (
                  <Card key={trophy.id} className="trophy-glow">
                    <CardHeader className="text-center">
                      <div className="text-4xl mb-2">{trophy.icon || "🏆"}</div>
                      <CardTitle className="text-sm">{trophy.name}</CardTitle>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ChildDashboardPage;
