import { requireAuth } from "@/lib/auth-utils";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";

type GamePageProps = {
  params: Promise<{ gameId: string }>;
};

const GamePage = async ({ params }: GamePageProps) => {
  const { gameId } = await params;
  const session = await requireAuth();

  const game = await db.game.findUnique({
    where: { id: gameId },
  });

  if (!game) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 to-purple-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard/child">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Games
            </Button>
          </Link>
        </div>

        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-4xl text-center">{game.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="w-full h-64 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-lg flex items-center justify-center text-8xl">
              🎮
            </div>

            <div className="text-center">
              <p className="text-lg text-gray-700 mb-4">{game.description}</p>
              <div className="flex gap-2 justify-center flex-wrap mb-6">
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                  {game.category}
                </span>
                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                  Ages {game.minAge}-{game.maxAge}
                </span>
                {game.isMultiplayer && (
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                    Multiplayer ({game.minPlayers}-{game.maxPlayers} players)
                  </span>
                )}
              </div>
            </div>

            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-8 text-center">
              <p className="text-2xl font-bold text-yellow-800 mb-4">
                🚧 Game Coming Soon! 🚧
              </p>
              <p className="text-yellow-700 mb-4">
                This game is being developed and will be available soon.
              </p>
              <p className="text-sm text-yellow-600">
                Game developers can add their game implementation here by creating
                a custom game component in the <code className="bg-yellow-100 px-2 py-1 rounded">games/{gameId}</code> directory.
              </p>
            </div>

            <div className="text-center text-sm text-muted-foreground">
              <p className="mb-2">
                <strong>For Developers:</strong> Each game should implement:
              </p>
              <ul className="text-left max-w-md mx-auto space-y-1">
                <li>✓ Game logic and UI components</li>
                <li>✓ Progress tracking and scoring</li>
                <li>✓ Achievement triggers</li>
                <li>✓ Trophy awards on milestones</li>
                <li>✓ Multiplayer support (if applicable)</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default GamePage;
