import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Trophy, Gamepad2, Users, Star } from "lucide-react";

const HomePage = async () => {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 to-purple-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-primary mb-4">
            Eshet Games
          </h1>
          <p className="text-2xl text-gray-700 mb-8">
            Educational Games for Children
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/auth/signin">
              <Button size="lg" className="text-lg px-8 py-6">
                Get Started
              </Button>
            </Link>
            <Link href="/about">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                Learn More
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          <Card className="game-card">
            <CardHeader>
              <Gamepad2 className="w-12 h-12 text-primary mb-2" />
              <CardTitle>Fun Games</CardTitle>
              <CardDescription>
                Engaging educational games designed for children
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="game-card">
            <CardHeader>
              <Trophy className="w-12 h-12 text-yellow-500 mb-2" />
              <CardTitle>Achievements</CardTitle>
              <CardDescription>
                Earn trophies and track progress as you learn
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="game-card">
            <CardHeader>
              <Users className="w-12 h-12 text-green-500 mb-2" />
              <CardTitle>Multiplayer</CardTitle>
              <CardDescription>
                Play together with friends and family
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="game-card">
            <CardHeader>
              <Star className="w-12 h-12 text-purple-500 mb-2" />
              <CardTitle>Learning</CardTitle>
              <CardDescription>
                Track skills and learning progress over time
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="mt-16 text-center">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="text-3xl">Features</CardTitle>
            </CardHeader>
            <CardContent className="text-left space-y-4">
              <div className="flex gap-3">
                <div className="text-primary text-2xl">✓</div>
                <div>
                  <strong>Multi-User Support:</strong> Separate profiles for parents and children
                </div>
              </div>
              <div className="flex gap-3">
                <div className="text-primary text-2xl">✓</div>
                <div>
                  <strong>Progress Tracking:</strong> Monitor achievements, trophies, and learning milestones
                </div>
              </div>
              <div className="flex gap-3">
                <div className="text-primary text-2xl">✓</div>
                <div>
                  <strong>Distributed Storage:</strong> Your data is safely stored and accessible anywhere
                </div>
              </div>
              <div className="flex gap-3">
                <div className="text-primary text-2xl">✓</div>
                <div>
                  <strong>Real-Time Multiplayer:</strong> Play games together in real-time
                </div>
              </div>
              <div className="flex gap-3">
                <div className="text-primary text-2xl">✓</div>
                <div>
                  <strong>Safe & Secure:</strong> Built with privacy and security in mind
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
